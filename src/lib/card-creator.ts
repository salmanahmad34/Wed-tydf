import crypto from 'crypto';
import { SupabaseClient } from '@supabase/supabase-js';
import { Invitation } from '@/types/database';
import { safeExternalUrl, safeAudioUrl, safeImageUrl, sanitizeText } from '@/lib/security';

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
  if (typeof rawDesign.banner_image_url === 'string') {
    rawDesign.banner_image_url = safeImageUrl(rawDesign.banner_image_url) || '';
  }
  if (typeof rawDesign.custom_dresscode_image_url === 'string') {
    rawDesign.custom_dresscode_image_url =
      safeImageUrl(rawDesign.custom_dresscode_image_url) || '';
  }
  if (typeof rawDesign.custom_portrait_image_url === 'string') {
    rawDesign.custom_portrait_image_url =
      safeImageUrl(rawDesign.custom_portrait_image_url) || '';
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
  };
  const p1 = sanitizeText(typedDesign?.couple_names?.partner1, 80) || 'Bride';
  const p2 = sanitizeText(typedDesign?.couple_names?.partner2, 80) || 'Groom';

  const baseSlug =
    (payload.slug || `${p1}-${p2}`)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'wedding-card';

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
    theme_id: sanitizeText(payload.theme_id, 64) || 'royal-emerald',
    title: sanitizeText(payload.title, 160) || `Wedding of ${p1} & ${p2}`,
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
