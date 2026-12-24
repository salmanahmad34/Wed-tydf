import { cache } from 'react';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { DataService } from '@/lib/data-service';
import { GuestWithRsvp, Invitation } from '@/types/database';

/**
 * Server-side cached invitation lookup shared between layout.tsx (generateMetadata)
 * and page.tsx so each guest link open performs only ONE database round-trip.
 */
export const getServerInvitationBySlug = cache(async (slug: string): Promise<Invitation | null> => {
  const cleanSlug = (slug || '').trim();
  if (!cleanSlug) return null;

  const supabaseAdmin = getSupabaseAdmin();
  if (supabaseAdmin) {
    try {
      const { data, error } = await supabaseAdmin
        .from('ev_cards')
        .select(
          'id, slug, theme_id, title, event_date, venue_details, design_config, is_published, is_paid, created_at, expires_at, updated_at'
        )
        .eq('slug', cleanSlug)
        .eq('is_paid', true)
        .eq('is_published', true)
        .maybeSingle();

      if (!error && data) {
        return data as Invitation;
      }
    } catch {
      // Fall through to DataService demo/anon fallback
    }
  }

  return DataService.getInvitationBySlug(cleanSlug);
});

/**
 * Server-side scoped guest lookup filtered by BOTH unique_token AND invitation_id.
 * Also records link_opened_at asynchronously without blocking SSR HTML delivery.
 */
export async function getServerGuestByToken(
  token: string | null | undefined,
  invitationId: string
): Promise<GuestWithRsvp | null> {
  const cleanToken = (token || '').trim();
  if (!cleanToken || !invitationId) return null;

  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) return null;

  try {
    const { data, error } = await supabaseAdmin
      .from('ev_card_guests')
      .select(
        'id, invitation_id, guest_name, unique_token, max_allowed_guests, group_tag, link_opened_at, created_at, ev_card_rsvps(id, guest_id, invitation_id, status, headcount, meal_choice, dietary_notes, message, custom_answers, submitted_at, updated_at)'
      )
      .eq('unique_token', cleanToken)
      .eq('invitation_id', invitationId)
      .maybeSingle();

    if (error || !data) return null;

    const g = data as Record<string, unknown> & {
      ev_card_rsvps?: Record<string, unknown>[] | Record<string, unknown> | null;
    };
    const rawRsvp = Array.isArray(g.ev_card_rsvps) ? g.ev_card_rsvps[0] : g.ev_card_rsvps;

    // Non-blocking read receipt update
    if (!g.link_opened_at && typeof g.id === 'string') {
      const openedAt = new Date().toISOString();
      void supabaseAdmin
        .from('ev_card_guests')
        .update({ link_opened_at: openedAt })
        .eq('id', g.id)
        .is('link_opened_at', null);
    }

    return {
      id: String(g.id),
      invitation_id: String(g.invitation_id),
      guest_name: String(g.guest_name || 'Honored Guest & Family'),
      unique_token: String(g.unique_token),
      max_allowed_guests: typeof g.max_allowed_guests === 'number' ? g.max_allowed_guests : 2,
      group_tag: typeof g.group_tag === 'string' ? g.group_tag : undefined,
      link_opened_at: typeof g.link_opened_at === 'string' ? g.link_opened_at : null,
      created_at: typeof g.created_at === 'string' ? g.created_at : undefined,
      rsvp: (rawRsvp as GuestWithRsvp['rsvp']) || null,
    };
  } catch {
    return null;
  }
}
