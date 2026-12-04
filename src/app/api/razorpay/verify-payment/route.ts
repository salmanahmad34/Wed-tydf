import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { incrementCouponUsage } from '@/lib/coupon-helper';
import {
  CardCreatePayload,
  createPaidCardInDb,
  MAX_CARD_PAYLOAD_BYTES,
} from '@/lib/card-creator';
import { getAuthenticatedUser } from '@/lib/server-auth';
import { checkRateLimit, getClientIp } from '@/lib/security';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const CARD_VALIDITY_DAYS = 30;

function verifyCheckoutSignature(
  orderId: string,
  paymentId: string,
  signature: string,
  keySecret: string
): boolean {
  if (!orderId || !paymentId || !signature || !keySecret) return false;
  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const actualBuf = Buffer.from(signature.trim(), 'utf8');
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export async function POST(req: NextRequest) {
  try {
    const contentLength = Number(req.headers.get('content-length') || '0');
    if (Number.isFinite(contentLength) && contentLength > MAX_CARD_PAYLOAD_BYTES) {
      return NextResponse.json({ error: 'Request payload too large' }, { status: 413 });
    }

    const clientIp = getClientIp(req);
    const rateCheck = checkRateLimit(clientIp, 'razorpay-verify-payment', 20, 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: 'Too many verification attempts. Please wait a minute.' },
        { status: 429, headers: { 'Retry-After': String(Math.ceil(rateCheck.resetInMs / 1000)) } }
      );
    }

    const authUser = await getAuthenticatedUser(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const rawText = await req.text();
    if (Buffer.byteLength(rawText, 'utf8') > MAX_CARD_PAYLOAD_BYTES) {
      return NextResponse.json({ error: 'Request payload too large' }, { status: 413 });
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

    const razorpayOrderId =
      typeof body.razorpay_order_id === 'string' ? body.razorpay_order_id.trim() : '';
    const razorpayPaymentId =
      typeof body.razorpay_payment_id === 'string' ? body.razorpay_payment_id.trim() : '';
    const razorpaySignature =
      typeof body.razorpay_signature === 'string' ? body.razorpay_signature.trim() : '';
    const cardPayload =
      body.card_payload && typeof body.card_payload === 'object'
        ? (body.card_payload as CardCreatePayload)
        : null;

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return NextResponse.json(
        { error: 'Missing razorpay_order_id, razorpay_payment_id, or razorpay_signature' },
        { status: 400 }
      );
    }

    const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
    if (!keySecret || keySecret.includes('your_')) {
      return NextResponse.json(
        { error: 'RAZORPAY_KEY_SECRET is not configured on the server' },
        { status: 503 }
      );
    }

    if (
      !verifyCheckoutSignature(
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature,
        keySecret
      )
    ) {
      return NextResponse.json(
        { error: 'Invalid Razorpay payment signature' },
        { status: 401 }
      );
    }

    const supabaseAdmin = getSupabaseAdmin();
    if (!supabaseAdmin) {
      return NextResponse.json(
        { error: 'Supabase admin credentials not configured' },
        { status: 503 }
      );
    }

    // 1. Require existing order record and verify caller ownership
    const { data: existingOrder, error: orderError } = await supabaseAdmin
      .from('ev_orders')
      .select('id, user_id, card_id, coupon_code, amount, status')
      .eq('razorpay_order_id', razorpayOrderId)
      .maybeSingle();

    if (orderError) {
      console.error('[Razorpay verify-payment] Failed to query ev_orders:', orderError.message);
      return NextResponse.json({ error: 'Failed to verify order record' }, { status: 500 });
    }
    if (!existingOrder) {
      return NextResponse.json({ error: 'Order record not found' }, { status: 404 });
    }
    if (existingOrder.user_id && existingOrder.user_id !== authUser.id) {
      return NextResponse.json({ error: 'Forbidden: order belongs to another user' }, { status: 403 });
    }
    if (!existingOrder.user_id && !existingOrder.card_id) {
      return NextResponse.json({ error: 'Forbidden: unowned order record' }, { status: 403 });
    }

    if (existingOrder.card_id) {
      const { data: linkedCard } = await supabaseAdmin
        .from('ev_cards')
        .select('id, user_id')
        .eq('id', existingOrder.card_id)
        .maybeSingle();
      if (!linkedCard || linkedCard.user_id !== authUser.id) {
        return NextResponse.json({ error: 'Forbidden: card belongs to another user' }, { status: 403 });
      }
    }

    if (existingOrder.status === 'refunded') {
      return NextResponse.json({ error: 'Order has been refunded' }, { status: 409 });
    }

    // 2. Idempotent fast-path if already settled (do NOT re-extend expires_at)
    if (existingOrder.status === 'paid') {
      let existingCard = null;
      let resolvedCardId = existingOrder.card_id || null;

      // Handle webhook-first settlement in create_new mode where card_id is still null
      if (!resolvedCardId && cardPayload) {
        const candidateCard = await createPaidCardInDb(supabaseAdmin, cardPayload, authUser.id);
        const { data: linkedOrder } = await supabaseAdmin
          .from('ev_orders')
          .update({ card_id: candidateCard.id })
          .eq('id', existingOrder.id)
          .is('card_id', null)
          .select('id, card_id')
          .maybeSingle();

        if (linkedOrder) {
          existingCard = candidateCard;
          resolvedCardId = candidateCard.id;
        } else {
          // Another worker already linked a card; remove duplicate and return winning card
          await supabaseAdmin.from('ev_cards').delete().eq('id', candidateCard.id);
          const { data: refreshedOrder } = await supabaseAdmin
            .from('ev_orders')
            .select('card_id')
            .eq('id', existingOrder.id)
            .maybeSingle();
          resolvedCardId = refreshedOrder?.card_id || null;
        }
      }

      if (!existingCard && resolvedCardId) {
        const { data: cardRow } = await supabaseAdmin
          .from('ev_cards')
          .select('*')
          .eq('id', resolvedCardId)
          .eq('user_id', authUser.id)
          .maybeSingle();
        existingCard = cardRow || null;
      }

      return NextResponse.json({
        success: true,
        verified: true,
        already_settled: true,
        razorpay_order_id: razorpayOrderId,
        razorpay_payment_id: razorpayPaymentId,
        card_id: resolvedCardId,
        card: existingCard,
        status: 'paid',
      });
    }

    // 3. Atomically claim pending/failed -> paid transition so concurrent polls/webhooks cannot race
    const { data: claimedOrder, error: claimError } = await supabaseAdmin
      .from('ev_orders')
      .update({
        status: 'paid',
        razorpay_payment_id: razorpayPaymentId,
      })
      .eq('id', existingOrder.id)
      .in('status', ['pending', 'failed'])
      .select('id, card_id, coupon_code, amount, status')
      .maybeSingle();

    if (claimError) {
      console.error('[Razorpay verify-payment] Failed claiming ev_orders:', claimError.message);
      return NextResponse.json(
        { error: 'Failed to update order status in database' },
        { status: 500 }
      );
    }

    if (!claimedOrder) {
      // Another concurrent worker already transitioned this order
      const { data: latestOrder } = await supabaseAdmin
        .from('ev_orders')
        .select('id, card_id, status')
        .eq('id', existingOrder.id)
        .maybeSingle();

      if (latestOrder?.status === 'refunded') {
        return NextResponse.json({ error: 'Order has been refunded' }, { status: 409 });
      }

      let existingCard = null;
      if (latestOrder?.card_id) {
        const { data: cardRow } = await supabaseAdmin
          .from('ev_cards')
          .select('*')
          .eq('id', latestOrder.card_id)
          .eq('user_id', authUser.id)
          .maybeSingle();
        existingCard = cardRow || null;
      }
      return NextResponse.json({
        success: true,
        verified: true,
        already_settled: true,
        razorpay_order_id: razorpayOrderId,
        razorpay_payment_id: razorpayPaymentId,
        card_id: latestOrder?.card_id || null,
        card: existingCard,
        status: latestOrder?.status || 'paid',
      });
    }

    let targetCardId = claimedOrder.card_id || null;
    let createdCard = null;

    if (!targetCardId && cardPayload) {
      createdCard = await createPaidCardInDb(supabaseAdmin, cardPayload, authUser.id);
      targetCardId = createdCard.id;
      await supabaseAdmin
        .from('ev_orders')
        .update({ card_id: targetCardId })
        .eq('id', claimedOrder.id);
    } else if (targetCardId) {
      const freshExpiresAt = new Date(
        Date.now() + CARD_VALIDITY_DAYS * 24 * 60 * 60 * 1000
      ).toISOString();

      const { data: activatedCard, error: cardUpdateError } = await supabaseAdmin
        .from('ev_cards')
        .update({
          is_paid: true,
          is_published: true,
          expires_at: freshExpiresAt,
        })
        .eq('id', targetCardId)
        .eq('user_id', authUser.id)
        .select('*')
        .maybeSingle();

      if (cardUpdateError) {
        console.error('[Razorpay verify-payment] Failed activating ev_cards:', cardUpdateError.message);
      } else {
        createdCard = activatedCard || null;
      }
    }

    if (claimedOrder.coupon_code) {
      await incrementCouponUsage(supabaseAdmin, claimedOrder.coupon_code);
    }

    return NextResponse.json({
      success: true,
      verified: true,
      razorpay_order_id: razorpayOrderId,
      razorpay_payment_id: razorpayPaymentId,
      card_id: targetCardId,
      card: createdCard,
      status: 'paid',
    });
  } catch (err) {
    console.error('[Razorpay verify-payment] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Unexpected error verifying payment' },
      { status: 500 }
    );
  }
}
