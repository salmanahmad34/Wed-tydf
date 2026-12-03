import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { getAuthenticatedUser } from '@/lib/server-auth';
import { checkRateLimit, getClientIp, sanitizeText } from '@/lib/security';
import { RsvpStatus } from '@/types/database';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MAX_RSVP_BODY_BYTES = 64 * 1024;

// Verified founder account UIDs (requires BOTH verified email_confirmed_at AND matching UID or admin role)
const LINKED_FOUNDER_UIDS = [
  '8927c8f8-7dab-4b1c-b8cc-35585b0e5ab8',
  '9ac2fdda-a24f-436c-88dd-e1fb46ffc78b',
  '9d62706b-368b-4ff2-b9d3-f9c49760e752',
];

export async function GET(req: NextRequest) {
  try {
    const tokenParam = req.nextUrl.searchParams.get('token')?.trim() || '';
    const invitationIdParam = req.nextUrl.searchParams.get('invitation_id')?.trim() || '';
    const markOpened = req.nextUrl.searchParams.get('mark_opened') === '1';

    const supabaseAdmin = getSupabaseAdmin();
    if (!supabaseAdmin) {
      return NextResponse.json(
        { error: 'Database service unavailable.' },
        { status: 503 }
      );
    }

    // Mode 1: Scoped public guest lookup by BOTH unique_token AND invitation_id
    if (tokenParam) {
      const clientIp = getClientIp(req);
      const rateCheck = checkRateLimit(clientIp, 'public-guest-lookup', 40, 60 * 1000);
      if (!rateCheck.allowed) {
        return NextResponse.json(
          { error: 'Too many requests.' },
          { status: 429, headers: { 'Retry-After': String(Math.ceil(rateCheck.resetInMs / 1000)) } }
        );
      }

      if (tokenParam.length > 128 || !invitationIdParam || !UUID_REGEX.test(invitationIdParam)) {
        return NextResponse.json({ success: true, guest: null });
      }

      const { data: card } = await supabaseAdmin
        .from('ev_cards')
        .select('id, is_published, is_paid, expires_at')
        .eq('id', invitationIdParam)
        .maybeSingle();

      if (
        !card ||
        card.is_published === false ||
        (card.expires_at && new Date(card.expires_at).getTime() < Date.now())
      ) {
        return NextResponse.json({ success: true, guest: null });
      }

      const { data: guestRow, error: guestErr } = await supabaseAdmin
        .from('ev_card_guests')
        .select('*, ev_card_rsvps(*)')
        .eq('unique_token', tokenParam)
        .eq('invitation_id', invitationIdParam)
        .maybeSingle();

      if (guestErr || !guestRow) {
        return NextResponse.json({ success: true, guest: null });
      }

      if (markOpened && !guestRow.link_opened_at) {
        const openedAt = new Date().toISOString();
        await supabaseAdmin
          .from('ev_card_guests')
          .update({ link_opened_at: openedAt })
          .eq('id', guestRow.id)
          .eq('invitation_id', invitationIdParam)
          .is('link_opened_at', null);
        guestRow.link_opened_at = openedAt;
      }

      const g = guestRow as Record<string, unknown> & {
        ev_card_rsvps?: Record<string, unknown>[] | Record<string, unknown>;
      };
      const rawRsvp = Array.isArray(g.ev_card_rsvps) ? g.ev_card_rsvps[0] : g.ev_card_rsvps;
      const clean = { ...g };
      delete clean.ev_card_rsvps;

      return NextResponse.json({
        success: true,
        guest: {
          ...clean,
          rsvp: rawRsvp || null,
        },
      });
    }

    // Mode 2: Authenticated host dashboard guest & RSVP listing
    const clientIp = getClientIp(req);
    const rateCheck = checkRateLimit(clientIp, 'host-rsvp-read', 60, 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: 'Too many requests.' },
        { status: 429, headers: { 'Retry-After': String(Math.ceil(rateCheck.resetInMs / 1000)) } }
      );
    }

    const authUser = await getAuthenticatedUser(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const linkedUids = [authUser.id];
    const isAdminRole = authUser.app_metadata?.role === 'admin';
    const isVerifiedFounder =
      Boolean(authUser.email_confirmed_at) && LINKED_FOUNDER_UIDS.includes(authUser.id);

    if (isAdminRole || isVerifiedFounder) {
      for (const uid of LINKED_FOUNDER_UIDS) {
        if (!linkedUids.includes(uid)) linkedUids.push(uid);
      }
    }

    const { data: cards, error: cardsErr } = await supabaseAdmin
      .from('ev_cards')
      .select('id')
      .in('user_id', linkedUids);

    if (cardsErr) {
      console.error('[RSVP GET] Error querying cards:', cardsErr.message);
      return NextResponse.json({ error: 'Failed to load cards.' }, { status: 500 });
    }

    const cardIds = (cards || []).map((c: { id: string }) => c.id);
    if (cardIds.length === 0) {
      return NextResponse.json({ success: true, guests: [] });
    }

    const { data: guests, error: guestsErr } = await supabaseAdmin
      .from('ev_card_guests')
      .select('*, ev_card_rsvps(*)')
      .in('invitation_id', cardIds)
      .order('created_at', { ascending: false });

    if (guestsErr) {
      console.error('[RSVP GET] Error loading guests:', guestsErr.message);
      return NextResponse.json({ error: 'Failed to load RSVPs.' }, { status: 500 });
    }

    const formatted = (guests || []).map(
      (g: Record<string, unknown> & { ev_card_rsvps?: Record<string, unknown>[] | Record<string, unknown> }) => {
        const rawRsvp = Array.isArray(g.ev_card_rsvps) ? g.ev_card_rsvps[0] : g.ev_card_rsvps;
        const clean = { ...g };
        delete clean.ev_card_rsvps;
        return {
          ...clean,
          rsvp: rawRsvp || null,
        };
      }
    );

    return NextResponse.json({ success: true, guests: formatted });
  } catch (err) {
    console.error('[RSVP GET] Unexpected error:', err);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const contentLength = Number(req.headers.get('content-length') || '0');
    if (Number.isFinite(contentLength) && contentLength > MAX_RSVP_BODY_BYTES) {
      return NextResponse.json({ error: 'Request payload too large.' }, { status: 413 });
    }

    const clientIp = getClientIp(req);
    const rateCheck = checkRateLimit(clientIp, 'public-rsvp-submit', 30, 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: 'Too many RSVP requests. Please wait a minute.' },
        { status: 429, headers: { 'Retry-After': String(Math.ceil(rateCheck.resetInMs / 1000)) } }
      );
    }

    const rawText = await req.text();
    if (Buffer.byteLength(rawText, 'utf8') > MAX_RSVP_BODY_BYTES) {
      return NextResponse.json({ error: 'Request payload too large.' }, { status: 413 });
    }

    let body: Record<string, unknown> | null = null;
    try {
      body = JSON.parse(rawText) as Record<string, unknown>;
    } catch {
      body = null;
    }
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
    }

    const invitationId = typeof body.invitation_id === 'string' ? body.invitation_id.trim() : '';
    const guestId = typeof body.guest_id === 'string' ? body.guest_id.trim() : '';
    const uniqueTokenInput = typeof body.unique_token === 'string' ? body.unique_token.trim() : '';
    const hasGuestName = typeof body.guest_name === 'string' && body.guest_name.trim().length > 0;
    const guestName = sanitizeText(body.guest_name, 100) || 'Honored Guest';
    const phone = sanitizeText(body.phone, 30);
    const email = sanitizeText(body.email, 120);
    const message = sanitizeText(body.message, 800);
    const mealChoice = sanitizeText(body.meal_choice, 120);

    const status: RsvpStatus =
      body.status === 'attending' || body.status === 'declined'
        ? body.status
        : 'pending';

    let headcount =
      status === 'attending'
        ? Math.max(1, Math.min(20, Math.floor(Number(body.headcount) || 1)))
        : 0;

    // Non-UUID invitation IDs (e.g. unsaved drafts or unseeded showcase demos) succeed gracefully in preview
    if (invitationId && !UUID_REGEX.test(invitationId)) {
      return NextResponse.json({
        success: true,
        demo: true,
        guest_id: guestId || `demo-guest-${Date.now()}`,
        status,
        headcount,
        message,
      });
    }

    if (!invitationId) {
      return NextResponse.json(
        { error: 'Invitation ID is required to submit an RSVP.' },
        { status: 400 }
      );
    }

    const supabaseAdmin = getSupabaseAdmin();
    if (!supabaseAdmin) {
      return NextResponse.json(
        { error: 'Database service is temporarily unavailable.' },
        { status: 503 }
      );
    }

    // 1. Always verify target card exists, is published, has RSVP enabled, and is within 30-day expiry
    const { data: cardExists, error: cardErr } = await supabaseAdmin
      .from('ev_cards')
      .select('id, created_at, expires_at, is_published, design_config')
      .eq('id', invitationId)
      .maybeSingle();

    if (cardErr) {
      console.error('[RSVP API] Error querying card:', cardErr.message);
      return NextResponse.json({ error: 'Failed to verify invitation.' }, { status: 500 });
    }

    if (!cardExists) {
      if (!guestId) {
        return NextResponse.json({
          success: true,
          demo: true,
          guest_id: `demo-guest-${Date.now()}`,
          status,
          headcount,
          message,
        });
      }
      return NextResponse.json({ error: 'Invitation not found.' }, { status: 404 });
    }

    const createdMs = cardExists.created_at
      ? new Date(cardExists.created_at).getTime()
      : Date.now();
    const expiresMs = cardExists.expires_at
      ? new Date(cardExists.expires_at).getTime()
      : createdMs + 30 * 24 * 60 * 60 * 1000;

    if (expiresMs < Date.now() || cardExists.is_published === false) {
      return NextResponse.json(
        {
          error:
            'This wedding invitation has expired after 30 days and is no longer accepting RSVPs.',
        },
        { status: 410 }
      );
    }

    const rsvpConfig = (cardExists.design_config as { rsvp_config?: { show_rsvp?: boolean; max_guests?: number } })?.rsvp_config;
    if (rsvpConfig?.show_rsvp === false) {
      return NextResponse.json(
        { error: 'RSVPs are disabled for this invitation.' },
        { status: 403 }
      );
    }

    // 2. If guest_id is provided, strictly bind it to invitation_id AND unique_token
    let targetGuestId = '';
    let resolvedGuestToken = uniqueTokenInput;
    let existingMaxGuests: number | null = null;

    if (guestId) {
      if (!UUID_REGEX.test(guestId)) {
        return NextResponse.json({ error: 'Invalid guest identifier.' }, { status: 400 });
      }
      if (!uniqueTokenInput) {
        return NextResponse.json(
          { error: 'Guest verification token is required to update an RSVP.' },
          { status: 403 }
        );
      }

      const { data: existingGuest } = await supabaseAdmin
        .from('ev_card_guests')
        .select('id, invitation_id, unique_token, max_allowed_guests')
        .eq('id', guestId)
        .maybeSingle();

      if (!existingGuest) {
        return NextResponse.json({ error: 'Guest record not found.' }, { status: 404 });
      }
      if (existingGuest.invitation_id !== invitationId) {
        return NextResponse.json(
          { error: 'Guest does not belong to this invitation.' },
          { status: 403 }
        );
      }
      if (existingGuest.unique_token !== uniqueTokenInput) {
        return NextResponse.json(
          { error: 'Invalid guest verification token.' },
          { status: 403 }
        );
      }

      targetGuestId = existingGuest.id;
      resolvedGuestToken = existingGuest.unique_token;
      existingMaxGuests = existingGuest.max_allowed_guests;
    }

    // Enforce per-guest / per-card headcount limits server-side
    const configuredMax = Math.min(
      20,
      Math.max(
        1,
        Number(existingMaxGuests || rsvpConfig?.max_guests || 20)
      )
    );
    if (status === 'attending') {
      headcount = Math.min(headcount, configuredMax);
    }

    // 3. Create new guest or update verified existing guest
    if (!targetGuestId) {
      const newId = crypto.randomUUID();
      const uniqueToken = crypto.randomBytes(16).toString('hex');
      const nowIso = new Date().toISOString();

      const { data: newGuest, error: guestInsertError } = await supabaseAdmin
        .from('ev_card_guests')
        .insert({
          id: newId,
          invitation_id: invitationId,
          guest_name: guestName,
          phone: phone || null,
          email: email || null,
          unique_token: uniqueToken,
          max_allowed_guests: configuredMax,
          group_tag: 'RSVP Form',
          link_opened_at: nowIso,
          created_at: nowIso,
        })
        .select('id, unique_token')
        .single();

      if (guestInsertError || !newGuest) {
        console.error('[RSVP API] Error creating guest:', guestInsertError?.message);
        return NextResponse.json(
          { error: 'Failed to record guest information.' },
          { status: 500 }
        );
      }

      targetGuestId = newGuest.id;
      resolvedGuestToken = newGuest.unique_token;
    } else {
      const guestUpdate: Record<string, unknown> = {};
      if (hasGuestName) guestUpdate.guest_name = guestName;
      if (phone) guestUpdate.phone = phone;
      if (email) guestUpdate.email = email;

      if (Object.keys(guestUpdate).length > 0) {
        const { error: guestUpdateError } = await supabaseAdmin
          .from('ev_card_guests')
          .update(guestUpdate)
          .eq('id', targetGuestId)
          .eq('invitation_id', invitationId);

        if (guestUpdateError) {
          console.error('[RSVP API] Error updating guest:', guestUpdateError.message);
          return NextResponse.json(
            { error: 'Failed to update guest details.' },
            { status: 500 }
          );
        }
      }
    }

    // 4. Upsert the RSVP record into ev_card_rsvps
    const nowIso = new Date().toISOString();
    const rsvpPayload = {
      guest_id: targetGuestId,
      status,
      headcount,
      meal_choice: mealChoice || null,
      message: message || null,
      updated_at: nowIso,
    };

    const { error: rsvpError } = await supabaseAdmin
      .from('ev_card_rsvps')
      .upsert(rsvpPayload, { onConflict: 'guest_id' });

    if (rsvpError) {
      console.error('[RSVP API] Error saving RSVP:', rsvpError.message);
      return NextResponse.json(
        { error: 'Failed to save RSVP response.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      guest_id: targetGuestId,
      unique_token: resolvedGuestToken,
      status,
      headcount,
      meal_choice: mealChoice || null,
      message,
    });
  } catch (err) {
    console.error('[RSVP API] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Internal server error processing RSVP.' },
      { status: 500 }
    );
  }
}
