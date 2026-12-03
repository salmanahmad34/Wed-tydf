-- ============================================================================
-- Eternal Vowz (E&V) — User & Monthly Card Creation Analytics
-- Shows ALL registered users (auth.users), total cards, paid cards, active cards,
-- and exact month-by-month breakdown (kis month me kitni baar card banaya).
--
-- SECURITY: Locked down to postgres / service_role ONLY (no anon/authenticated access)
-- so user emails and activity counts are visible only in Supabase Dashboard.
-- Safe to re-run (idempotent).
-- ============================================================================

-- 1. Live Per-User Summary View (Always up-to-date, includes 0-card users)
CREATE OR REPLACE VIEW public.ev_user_card_summary AS
WITH monthly_counts AS (
  SELECT
    c.user_id,
    TO_CHAR(DATE_TRUNC('month', c.created_at AT TIME ZONE 'Asia/Kolkata'), 'YYYY-MM') AS month_ym,
    TO_CHAR(DATE_TRUNC('month', c.created_at AT TIME ZONE 'Asia/Kolkata'), 'Mon YYYY') AS month_label,
    COUNT(*)::INTEGER AS cards_created,
    COUNT(*) FILTER (WHERE c.is_paid = true)::INTEGER AS paid_cards,
    COUNT(*) FILTER (WHERE c.is_paid = false)::INTEGER AS draft_cards
  FROM public.ev_cards c
  WHERE c.user_id IS NOT NULL
  GROUP BY c.user_id, DATE_TRUNC('month', c.created_at AT TIME ZONE 'Asia/Kolkata')
),
user_monthly_agg AS (
  SELECT
    m.user_id,
    STRING_AGG(m.month_label || ' (' || m.cards_created || ')', ', ' ORDER BY m.month_ym) AS months_summary,
    JSONB_AGG(
      JSONB_BUILD_OBJECT(
        'month', m.month_ym,
        'label', m.month_label,
        'cards_created', m.cards_created,
        'paid_cards', m.paid_cards,
        'draft_cards', m.draft_cards
      )
      ORDER BY m.month_ym
    ) AS monthly_breakdown
  FROM monthly_counts m
  GROUP BY m.user_id
)
SELECT
  u.id AS user_id,
  u.email,
  COALESCE(u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'name', '') AS full_name,
  u.created_at AS user_joined_at,
  u.last_sign_in_at,
  COUNT(c.id)::INTEGER AS total_cards_created,
  COUNT(c.id) FILTER (WHERE c.is_paid = true)::INTEGER AS paid_cards_count,
  COUNT(c.id) FILTER (
    WHERE c.is_paid = true AND c.is_published = true AND c.expires_at > NOW()
  )::INTEGER AS active_cards_count,
  COALESCE(uma.months_summary, 'No cards yet') AS months_summary,
  COALESCE(uma.monthly_breakdown, '[]'::jsonb) AS monthly_breakdown,
  MAX(c.created_at) AS last_card_created_at
FROM auth.users u
LEFT JOIN public.ev_cards c ON c.user_id = u.id
LEFT JOIN user_monthly_agg uma ON uma.user_id = u.id
GROUP BY u.id, u.email, u.raw_user_meta_data, u.created_at, u.last_sign_in_at, uma.months_summary, uma.monthly_breakdown
ORDER BY total_cards_created DESC, u.created_at DESC;

-- 2. Live Per-User × Per-Month Detail View (Filter/sort by specific month)
CREATE OR REPLACE VIEW public.ev_user_monthly_card_rows AS
SELECT
  u.id AS user_id,
  u.email,
  COALESCE(u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'name', '') AS full_name,
  TO_CHAR(DATE_TRUNC('month', c.created_at AT TIME ZONE 'Asia/Kolkata'), 'YYYY-MM') AS month_ym,
  TO_CHAR(DATE_TRUNC('month', c.created_at AT TIME ZONE 'Asia/Kolkata'), 'Mon YYYY') AS month_label,
  COUNT(c.id)::INTEGER AS cards_created,
  COUNT(c.id) FILTER (WHERE c.is_paid = true)::INTEGER AS paid_cards,
  COUNT(c.id) FILTER (WHERE c.is_paid = false)::INTEGER AS draft_cards,
  MAX(c.created_at) AS last_card_in_month_at
FROM auth.users u
JOIN public.ev_cards c ON c.user_id = u.id
GROUP BY
  u.id,
  u.email,
  u.raw_user_meta_data,
  DATE_TRUNC('month', c.created_at AT TIME ZONE 'Asia/Kolkata')
ORDER BY month_ym DESC, cards_created DESC;

-- 3. Physical Table (Visible directly under "Tables" in Supabase Table Editor)
CREATE TABLE IF NOT EXISTS public.ev_user_card_analytics (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  user_joined_at TIMESTAMPTZ,
  last_sign_in_at TIMESTAMPTZ,
  total_cards_created INTEGER NOT NULL DEFAULT 0,
  paid_cards_count INTEGER NOT NULL DEFAULT 0,
  active_cards_count INTEGER NOT NULL DEFAULT 0,
  months_summary TEXT NOT NULL DEFAULT 'No cards yet',
  monthly_breakdown JSONB NOT NULL DEFAULT '[]'::jsonb,
  last_card_created_at TIMESTAMPTZ,
  refreshed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Lock down physical table with RLS (admin/service_role only)
ALTER TABLE public.ev_user_card_analytics ENABLE ROW LEVEL SECURITY;

-- 4. Refresh Function + Trigger to keep physical table synced automatically
CREATE OR REPLACE FUNCTION public.ev_sync_user_card_analytics()
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.ev_user_card_analytics (
    user_id, email, full_name, user_joined_at, last_sign_in_at,
    total_cards_created, paid_cards_count, active_cards_count,
    months_summary, monthly_breakdown, last_card_created_at, refreshed_at
  )
  SELECT
    user_id, email, full_name, user_joined_at, last_sign_in_at,
    total_cards_created, paid_cards_count, active_cards_count,
    months_summary, monthly_breakdown, last_card_created_at, NOW()
  FROM public.ev_user_card_summary
  ON CONFLICT (user_id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = EXCLUDED.full_name,
    user_joined_at = EXCLUDED.user_joined_at,
    last_sign_in_at = EXCLUDED.last_sign_in_at,
    total_cards_created = EXCLUDED.total_cards_created,
    paid_cards_count = EXCLUDED.paid_cards_count,
    active_cards_count = EXCLUDED.active_cards_count,
    months_summary = EXCLUDED.months_summary,
    monthly_breakdown = EXCLUDED.monthly_breakdown,
    last_card_created_at = EXCLUDED.last_card_created_at,
    refreshed_at = NOW();
END;
$$;

CREATE OR REPLACE FUNCTION public.ev_trg_refresh_analytics_from_cards()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.ev_sync_user_card_analytics();
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_ev_cards_sync_analytics ON public.ev_cards;
CREATE TRIGGER trg_ev_cards_sync_analytics
  AFTER INSERT OR UPDATE OR DELETE ON public.ev_cards
  FOR EACH STATEMENT
  EXECUTE FUNCTION public.ev_trg_refresh_analytics_from_cards();

DROP TRIGGER IF EXISTS trg_auth_users_sync_analytics ON auth.users;
CREATE TRIGGER trg_auth_users_sync_analytics
  AFTER INSERT OR UPDATE OF email, raw_user_meta_data, last_sign_in_at ON auth.users
  FOR EACH STATEMENT
  EXECUTE FUNCTION public.ev_trg_refresh_analytics_from_cards();

-- Initial backfill right now
SELECT public.ev_sync_user_card_analytics();

-- 5. Strict Privilege Lockdown (NEVER expose auth.users emails to anon/authenticated)
REVOKE ALL ON public.ev_user_card_summary FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.ev_user_monthly_card_rows FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.ev_user_card_analytics FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.ev_sync_user_card_analytics() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.ev_trg_refresh_analytics_from_cards() FROM PUBLIC, anon, authenticated;

GRANT SELECT ON public.ev_user_card_summary TO service_role, postgres;
GRANT SELECT ON public.ev_user_monthly_card_rows TO service_role, postgres;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ev_user_card_analytics TO service_role, postgres;
GRANT EXECUTE ON FUNCTION public.ev_sync_user_card_analytics() TO service_role, postgres;
