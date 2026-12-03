-- ============================================================================
-- Eternal Vowz: Hardened Row Level Security, Billing Field Protection & Atomic RPCs
-- Idempotent script — safe to run/re-run in Supabase Dashboard -> SQL Editor.
-- ============================================================================

-- 1. Schema Hardening Columns & Constraints
ALTER TABLE public.ev_cards
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_ev_cards_user_id ON public.ev_cards (user_id);

ALTER TABLE public.ev_orders
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_ev_orders_user_id ON public.ev_orders (user_id);

ALTER TABLE public.ev_card_rsvps
  DROP CONSTRAINT IF EXISTS ev_card_rsvps_headcount_check;
ALTER TABLE public.ev_card_rsvps
  ADD CONSTRAINT ev_card_rsvps_headcount_check CHECK (headcount >= 0 AND headcount <= 20);

ALTER TABLE public.ev_coupons
  DROP CONSTRAINT IF EXISTS ev_coupons_max_uses_check;
ALTER TABLE public.ev_coupons
  ADD CONSTRAINT ev_coupons_max_uses_check CHECK (max_uses IS NULL OR used_count <= max_uses);

ALTER TABLE public.ev_orders
  ALTER COLUMN amount SET DEFAULT 9900;

-- 2. Enable RLS on all tables
ALTER TABLE public.ev_cards       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ev_card_guests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ev_card_rsvps  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ev_orders      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ev_coupons     ENABLE ROW LEVEL SECURITY;

-- 3. Drop all legacy & prior policies (idempotent cleanup)
DROP POLICY IF EXISTS "Public all access ev_cards"       ON public.ev_cards;
DROP POLICY IF EXISTS "Public all access ev_card_guests" ON public.ev_card_guests;
DROP POLICY IF EXISTS "Public all access ev_card_rsvps"  ON public.ev_card_rsvps;
DROP POLICY IF EXISTS "Public read ev_orders"            ON public.ev_orders;
DROP POLICY IF EXISTS "Public read active ev_coupons"    ON public.ev_coupons;

DROP POLICY IF EXISTS "ev_cards public read"             ON public.ev_cards;
DROP POLICY IF EXISTS "ev_cards owner insert"            ON public.ev_cards;
DROP POLICY IF EXISTS "ev_cards owner update"            ON public.ev_cards;
DROP POLICY IF EXISTS "ev_cards owner delete"            ON public.ev_cards;

DROP POLICY IF EXISTS "ev_card_guests public read"       ON public.ev_card_guests;
DROP POLICY IF EXISTS "ev_card_guests owner write"       ON public.ev_card_guests;
DROP POLICY IF EXISTS "ev_card_guests owner all"         ON public.ev_card_guests;

DROP POLICY IF EXISTS "ev_card_rsvps public read"        ON public.ev_card_rsvps;
DROP POLICY IF EXISTS "ev_card_rsvps guest insert"       ON public.ev_card_rsvps;
DROP POLICY IF EXISTS "ev_card_rsvps guest update"       ON public.ev_card_rsvps;
DROP POLICY IF EXISTS "ev_card_rsvps owner all"          ON public.ev_card_rsvps;

-- 4. CARDS: Public can read ONLY active, paid, published, non-expired cards;
--           Authenticated hosts can read & manage their own cards (including drafts).
CREATE POLICY "ev_cards public read" ON public.ev_cards
  FOR SELECT
  USING (
    (is_published = true AND is_paid = true AND expires_at > NOW())
    OR (auth.uid() IS NOT NULL AND user_id = auth.uid())
  );

CREATE POLICY "ev_cards owner insert" ON public.ev_cards
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "ev_cards owner update" ON public.ev_cards
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "ev_cards owner delete" ON public.ev_cards
  FOR DELETE TO authenticated
  USING (user_id = auth.uid());

-- 5. GUESTS: Strictly owner-scoped. Public guest token lookups use /api/rsvp.
CREATE POLICY "ev_card_guests owner all" ON public.ev_card_guests
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.ev_cards c
      WHERE c.id = invitation_id AND c.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.ev_cards c
      WHERE c.id = invitation_id AND c.user_id = auth.uid()
    )
  );

-- 6. RSVPS: Strictly owner-scoped. Public RSVP submissions go through POST /api/rsvp.
CREATE POLICY "ev_card_rsvps owner all" ON public.ev_card_rsvps
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.ev_card_guests g
      JOIN public.ev_cards c ON c.id = g.invitation_id
      WHERE g.id = guest_id AND c.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.ev_card_guests g
      JOIN public.ev_cards c ON c.id = g.invitation_id
      WHERE g.id = guest_id AND c.user_id = auth.uid()
    )
  );

-- 7. ORDERS & COUPONS: Server-only (service_role bypasses RLS). Zero client policies.

-- 8. Privilege-Escalation Guard Trigger on ev_cards:
--    Prevent non-service-role clients (anon / authenticated) from setting or mutating
--    is_paid, is_published, expires_at, created_at, or reassigning user_id via PostgREST.
CREATE OR REPLACE FUNCTION public.ev_protect_card_billing_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  jwt_role TEXT := COALESCE(NULLIF(current_setting('request.jwt.claim.role', true), ''), auth.role());
BEGIN
  -- Allow trusted backend service_role and superuser/postgres migrations
  IF jwt_role = 'service_role' OR current_user IN ('postgres', 'supabase_admin') THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.is_paid := false;
    NEW.is_published := false;
    NEW.created_at := NOW();
    NEW.expires_at := NOW() + INTERVAL '30 days';
    NEW.user_id := auth.uid();
  ELSIF TG_OP = 'UPDATE' THEN
    NEW.is_paid := OLD.is_paid;
    NEW.is_published := OLD.is_published;
    NEW.created_at := OLD.created_at;
    NEW.expires_at := OLD.expires_at;
    NEW.user_id := OLD.user_id;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_ev_cards_protect_billing ON public.ev_cards;
CREATE TRIGGER trg_ev_cards_protect_billing
  BEFORE INSERT OR UPDATE ON public.ev_cards
  FOR EACH ROW
  EXECUTE FUNCTION public.ev_protect_card_billing_fields();

-- 9. Atomic Coupon Usage Increment RPC (server-only via service_role)
CREATE OR REPLACE FUNCTION public.ev_increment_coupon_usage(p_code TEXT)
RETURNS TABLE (id UUID, used_count INTEGER, max_uses INTEGER)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  UPDATE public.ev_coupons c
  SET used_count = c.used_count + 1
  WHERE c.code = UPPER(TRIM(p_code))
    AND c.is_active = true
    AND (c.expires_at IS NULL OR c.expires_at > NOW())
    AND (c.max_uses IS NULL OR c.used_count < c.max_uses)
  RETURNING c.id, c.used_count, c.max_uses;
END;
$$;

REVOKE ALL ON FUNCTION public.ev_increment_coupon_usage(TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ev_increment_coupon_usage(TEXT) TO service_role;

-- 10. Restrict SECURITY DEFINER expiry cron function to service_role only
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname = 'ev_expire_old_cards'
  ) THEN
    REVOKE EXECUTE ON FUNCTION public.ev_expire_old_cards() FROM PUBLIC, anon, authenticated;
    GRANT EXECUTE ON FUNCTION public.ev_expire_old_cards() TO service_role;
  END IF;
END;
$$;
