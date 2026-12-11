import type { SupabaseClient } from '@supabase/supabase-js';

export const BASE_CARD_PRICE_INR = 99;
export const BASE_CARD_PRICE_PAISE = 9900;

export const THEME_PRICES_INR: Record<string, number> = {
  'blush-hills': 150,
};

export function getCardBasePriceInr(themeId?: string | null): number {
  if (themeId && THEME_PRICES_INR[themeId]) {
    return THEME_PRICES_INR[themeId];
  }
  return BASE_CARD_PRICE_INR;
}

export function getCardBasePricePaise(themeId?: string | null): number {
  return getCardBasePriceInr(themeId) * 100;
}

export const BUILT_IN_COUPONS: Record<
  string,
  {
    code: string;
    discount_type: 'percent' | 'flat';
    discount_value: number;
    max_uses?: number;
    is_active: boolean;
  }
> = {
  RUPEE1: {
    code: 'RUPEE1',
    discount_type: 'flat',
    discount_value: 98, // ₹99 - ₹98 = ₹1
    is_active: true,
  },
  SPECIAL1: {
    code: 'SPECIAL1',
    discount_type: 'flat',
    discount_value: 98, // ₹99 - ₹98 = ₹1
    is_active: true,
  },
};

export interface CouponValidationResult {
  valid: boolean;
  error?: string;
  code?: string;
  discount_type?: 'percent' | 'flat';
  discount_value?: number;
  original_paise: number;
  discount_paise: number;
  final_paise: number;
  original_inr: number;
  discount_inr: number;
  final_inr: number;
  is_free: boolean;
}

export async function validateCouponServer(
  supabaseAdmin: SupabaseClient,
  rawCode: string,
  userId?: string | null,
  themeId?: string | null
): Promise<CouponValidationResult> {
  const baseInr = getCardBasePriceInr(themeId);
  const basePaise = baseInr * 100;
  const code = rawCode.trim().toUpperCase();
  const baseFail: CouponValidationResult = {
    valid: false,
    original_paise: basePaise,
    discount_paise: 0,
    final_paise: basePaise,
    original_inr: baseInr,
    discount_inr: 0,
    final_inr: baseInr,
    is_free: false,
  };

  if (!code || code.length > 32) {
    return { ...baseFail, error: 'Invalid or expired coupon code.' };
  }

  const { data: coupon, error } = await supabaseAdmin
    .from('ev_coupons')
    .select('*')
    .eq('code', code)
    .maybeSingle();

  if (error) {
    console.error('[Coupon] Failed to query ev_coupons:', error.message);
    return { ...baseFail, error: 'Unable to validate coupon right now.' };
  }

  const allowBuiltInFallback =
    process.env.NODE_ENV !== 'production' ||
    process.env.ENABLE_BUILTIN_COUPONS === 'true';

  let couponData = coupon;
  if (!couponData && allowBuiltInFallback && BUILT_IN_COUPONS[code]) {
    couponData = {
      id: `builtin_${code.toLowerCase()}`,
      code: BUILT_IN_COUPONS[code].code,
      discount_type: BUILT_IN_COUPONS[code].discount_type,
      discount_value: BUILT_IN_COUPONS[code].discount_value,
      max_uses: BUILT_IN_COUPONS[code].max_uses,
      used_count: 0,
      is_active: BUILT_IN_COUPONS[code].is_active,
      expires_at: null,
      created_at: new Date().toISOString(),
    };
  }

  // Normalized error response across not-found / inactive / expired / maxed-out states
  if (
    !couponData ||
    !couponData.is_active ||
    (couponData.expires_at && new Date(couponData.expires_at).getTime() < Date.now()) ||
    (typeof couponData.max_uses === 'number' &&
      couponData.max_uses > 0 &&
      (couponData.used_count || 0) >= couponData.max_uses)
  ) {
    return { ...baseFail, error: 'Invalid or expired coupon code.' };
  }

  // Enforce 1 use per user: reject if this user already has a paid order with this coupon
  if (userId) {
    const { data: priorRedemption, error: priorErr } = await supabaseAdmin
      .from('ev_orders')
      .select('id')
      .eq('user_id', userId)
      .eq('coupon_code', couponData.code)
      .eq('status', 'paid')
      .limit(1)
      .maybeSingle();

    if (priorErr) {
      console.error('[Coupon] Failed checking per-user coupon redemption:', priorErr.message);
      return { ...baseFail, error: 'Unable to validate coupon right now.' };
    }

    if (priorRedemption) {
      return { ...baseFail, error: 'You have already used this coupon code.' };
    }
  }

  let discountPaise = 0;
  if (couponData.discount_type === 'percent') {
    const pct = Math.min(100, Math.max(1, Number(couponData.discount_value) || 0));
    const discountInr = Math.round((baseInr * pct) / 100);
    discountPaise = Math.min(basePaise, discountInr * 100);
  } else {
    const flatInr = Math.max(1, Number(couponData.discount_value) || 0);
    discountPaise = Math.min(basePaise, flatInr * 100);
  }

  let finalPaise = Math.max(0, basePaise - discountPaise);
  if (finalPaise > 0 && finalPaise < 100) {
    finalPaise = 100;
    discountPaise = basePaise - finalPaise;
  }

  return {
    valid: true,
    code: couponData.code,
    discount_type: couponData.discount_type,
    discount_value: couponData.discount_value,
    original_paise: basePaise,
    discount_paise: discountPaise,
    final_paise: finalPaise,
    original_inr: baseInr,
    discount_inr: Math.round(discountPaise / 100),
    final_inr: Math.round(finalPaise / 100),
    is_free: finalPaise === 0,
  };
}

/**
 * Atomically increments ev_coupons.used_count via Postgres RPC ev_increment_coupon_usage
 * (enforcing is_active, expiry, and used_count < max_uses in a single SQL UPDATE).
 * Returns true if a DB coupon row was incremented or if no DB row exists (dev built-in fallback),
 * and false if a DB coupon row exists but has reached max_uses or is inactive/expired.
 */
export async function incrementCouponUsage(
  supabaseAdmin: SupabaseClient,
  code: string | null | undefined
): Promise<boolean> {
  if (!code) return true;
  const cleanCode = code.trim().toUpperCase();

  const { data: rpcData, error: rpcError } = await supabaseAdmin.rpc(
    'ev_increment_coupon_usage',
    { p_code: cleanCode }
  );

  if (!rpcError) {
    if (Array.isArray(rpcData) && rpcData.length > 0) {
      return true;
    }
    // Check whether the coupon exists in DB (exhausted/inactive) vs built-in fallback
    const { data: existing } = await supabaseAdmin
      .from('ev_coupons')
      .select('id')
      .eq('code', cleanCode)
      .maybeSingle();
    return !existing;
  }

  // Fallback if SQL RPC has not been applied yet: conditional optimistic update
  const { data: coupon } = await supabaseAdmin
    .from('ev_coupons')
    .select('id, used_count, max_uses, is_active')
    .eq('code', cleanCode)
    .maybeSingle();

  if (!coupon) return true;
  if (!coupon.is_active) return false;
  if (
    typeof coupon.max_uses === 'number' &&
    coupon.max_uses > 0 &&
    (coupon.used_count || 0) >= coupon.max_uses
  ) {
    return false;
  }

  const currentCount = coupon.used_count || 0;
  const { data: updated } = await supabaseAdmin
    .from('ev_coupons')
    .update({ used_count: currentCount + 1 })
    .eq('id', coupon.id)
    .eq('used_count', currentCount)
    .select('id')
    .maybeSingle();

  return Boolean(updated);
}
