import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { validateCouponServer } from '@/lib/coupon-helper';
import { getAuthenticatedUser } from '@/lib/server-auth';
import { checkRateLimit, getClientIp } from '@/lib/security';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_BODY_BYTES = 8 * 1024;

export async function POST(req: NextRequest) {
  try {
    const contentLength = Number(req.headers.get('content-length') || '0');
    if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
      return NextResponse.json(
        { valid: false, error: 'Request payload too large.' },
        { status: 413 }
      );
    }

    const clientIp = getClientIp(req);
    const rateCheck = checkRateLimit(clientIp, 'validate-coupon', 10, 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { valid: false, error: 'Too many coupon attempts. Please wait a minute before trying again.' },
        { status: 429, headers: { 'Retry-After': String(Math.ceil(rateCheck.resetInMs / 1000)) } }
      );
    }

    const authUser = await getAuthenticatedUser(req);
    if (!authUser) {
      return NextResponse.json(
        { valid: false, error: 'Please sign in to apply a coupon code.' },
        { status: 401 }
      );
    }

    const rawText = await req.text();
    if (Buffer.byteLength(rawText, 'utf8') > MAX_BODY_BYTES) {
      return NextResponse.json(
        { valid: false, error: 'Request payload too large.' },
        { status: 413 }
      );
    }

    let body: Record<string, unknown> | null = null;
    try {
      body = JSON.parse(rawText) as Record<string, unknown>;
    } catch {
      body = null;
    }

    const code = typeof body?.code === 'string' ? body.code.trim() : '';
    const themeId =
      typeof body?.theme_id === 'string'
        ? body.theme_id.trim()
        : typeof body?.themeId === 'string'
        ? body.themeId.trim()
        : undefined;
    if (!code) {
      return NextResponse.json(
        { valid: false, error: 'Invalid or expired coupon code.' },
        { status: 400 }
      );
    }

    const supabaseAdmin = getSupabaseAdmin();
    if (!supabaseAdmin) {
      return NextResponse.json(
        { valid: false, error: 'Database is not configured on the server.' },
        { status: 503 }
      );
    }

    const result = await validateCouponServer(supabaseAdmin, code, themeId);
    if (!result.valid) {
      return NextResponse.json(
        { ...result, error: 'Invalid or expired coupon code.' },
        { status: 400 }
      );
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error('[Razorpay validate-coupon] Unexpected error:', err);
    return NextResponse.json(
      { valid: false, error: 'Failed to validate coupon code.' },
      { status: 500 }
    );
  }
}
