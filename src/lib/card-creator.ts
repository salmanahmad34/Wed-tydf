import crypto from 'crypto';
import { SupabaseClient } from '@supabase/supabase-js';
import { Invitation } from '@/types/database';
import { safeExternalUrl, safeAudioUrl, sanitizeText } from '@/lib/security';

const CARD_VALIDITY_DAYS = 30;
export const MAX_CARD_PAYLOAD_BYTES = 10 * 1024 * 1024; // 10 MB server-side cap

export interface CardCreatePayload {
  slug?: string;
  theme_id?: string;
  title?: string;
  event_date?: string;
  venue_details?: Record<string, unknown>;
  design_config?: Record<string, unknown>;
}

/**
 * Sanitizes untrusted host card_payload URLs and strings before DB insertion.
 */
function sanitizeCardPayloadForDb(payload: CardCreatePayload): {
  venueDetails: Record<string, unknown>;
  designConfig: Record<string, unknown>;
} {
  const rawVenue = (payload.venue_details && typeof payload.venue_details === 'object'
    ? { ...payload.venue_details }
    : {}) as Record<string, unknown>;

  if (typeof rawVenue.maps_url === 'string') {
    rawVenue.maps_url = safeExternalUrl(rawVenue.maps_url) || '';
  }

  const rawDesign = (payload.design_config && typeof payload.design_config === 'object'
    ? { ...payload.design_config }
    : {}) as Record<string, unknown>;

  if (typeof rawDesign.accommodation_url === 'string') {
    rawDesign.accommodation_url = safeExternalUrl(rawDesign.accommodation_url) || '';
  }
  if (typeof rawDesign.custom_music_url === 'string') {
    rawDesign.custom_music_url = safeAudioUrl(rawDesign.custom_music_url) || '';
  }
  if (Array.isArray(rawDesign.birthday_photos)) {
    rawDesign.birthday_photos = rawDesign.birthday_photos
      .filter((p): p is string => typeof p === 'string')
      .map((p) => p.trim())
      .filter(
        (p) =>
          /^data:image\/(jpeg|jpg|png|webp);base64,[a-z0-9+/=]+$/i.test(p) ||
          Boolean(safeExternalUrl(p))
      )
      .slice(0, 6);
  }

  return {
    venueDetails: rawVenue,
    designConfig: rawDesign,
  };
}

/**
 * Server-only helper that inserts a brand-new PAID invitation card into public.ev_cards.
 * Should ONLY be called after Razorpay payment verification or a validated 100% free coupon.
 */
export async function createPaidCardInDb(
  supabaseAdmin: SupabaseClient,
  payload: CardCreatePayload,
  ownerUserId?: string | null
): Promise<Invitation> {
  const serializedSize = Buffer.byteLength(JSON.stringify(payload || {}), 'utf8');
  if (serializedSize > MAX_CARD_PAYLOAD_BYTES) {
    throw new Error('Card payload exceeds maximum allowed size (10 MB).');
  }

  const { venueDetails, designConfig } = sanitizeCardPayloadForDb(payload);
  const typedDesign = designConfig as {
    couple_names?: { partner1?: string; partner2?: string };
    birthday_boy_name?: string;
    birthday_age_label?: string;
  };
  const resolvedThemeId = sanitizeText(payload.theme_id, 64) || 'royal-emerald';
  const isBirthday = resolvedThemeId.startsWith('birthday-');
  const p1 = sanitizeText(typedDesign?.couple_names?.partner1, 80) || 'Bride';
  const p2 = sanitizeText(typedDesign?.couple_names?.partner2, 80) || 'Groom';
  const birthdayBoy = sanitizeText(typedDesign?.birthday_boy_name, 80) || p1 || 'Little Prince';
  const ageLabel = sanitizeText(typedDesign?.birthday_age_label, 40) || '1st Birthday';

  const baseSlug =
    (payload.slug || (isBirthday ? `${birthdayBoy}-1st-birthday` : `${p1}-${p2}`))
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || (isBirthday ? 'birthday-card' : 'wedding-card');

  const suffix = crypto.randomBytes(3).toString('hex');
  const uniqueSlug = `${baseSlug.slice(0, 48)}-${suffix}`;

  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const expiresAtIso = new Date(
    nowMs + CARD_VALIDITY_DAYS * 24 * 60 * 60 * 1000
  ).toISOString();

  const cardId = crypto.randomUUID();
  const eventDate =
    payload.event_date && !Number.isNaN(Date.parse(payload.event_date))
      ? new Date(payload.event_date).toISOString()
      : new Date(nowMs + 30 * 24 * 60 * 60 * 1000).toISOString();

  const insertRow = {
    id: cardId,
    user_id: ownerUserId || null,
    slug: uniqueSlug,
    theme_id: resolvedThemeId,
    title:
      sanitizeText(payload.title, 160) ||
      (isBirthday ? `${birthdayBoy}'s ${ageLabel}` : `Wedding of ${p1} & ${p2}`),
    event_date: eventDate,
    venue_details: venueDetails,
    design_config: designConfig,
    is_published: true,
    is_paid: true,
    created_at: nowIso,
    expires_at: expiresAtIso,
    updated_at: nowIso,
  };

  const { data: createdCard, error: insertError } = await supabaseAdmin
    .from('ev_cards')
    .insert(insertRow)
    .select('*')
    .single();

  if (insertError || !createdCard) {
    throw new Error(
      `Failed to insert paid card into ev_cards: ${insertError?.message || 'unknown error'}`
    );
  }

  return createdCard as Invitation;
}
