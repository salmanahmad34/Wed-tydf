import { NextRequest, NextResponse } from 'next/server';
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

interface RazorpayPaymentItem {
  id: string;
  status: string;
  order_id?: string;
  amount?: number;
  error_code?: string | null;
  error_description?: string | null;
  error_reason?: string | null;
}

/**
 * Server-to-server fallback verification directly against Razorpay Orders & Payments API.
 * Strictly requires an existing owned ev_orders record, captured payment status, and atomic settlement.
 */
export async function POST(req: NextRequest) {
  try {
    const contentLength = Number(req.headers.get('content-length') || '0');
    if (Number.isFinite(contentLength) && contentLength > MAX_CARD_PAYLOAD_BYTES) {
      return NextResponse.json({ error: 'Request payload too large' }, { status: 413 });
    }

    const clientIp = getClientIp(req);
    // 40 req/min accommodates the 3s polling interval (~20/min) while blocking abuse bursts
    const rateCheck = checkRateLimit(clientIp, 'razorpay-check-order', 40, 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: 'Too many status checks. Please wait a moment.' },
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
    const cardPayload =
      body.card_payload && typeof body.card_payload === 'object'
        ? (body.card_payload as CardCreatePayload)
        : null;

    if (!razorpayOrderId || !razorpayOrderId.startsWith('order_')) {
      return NextResponse.json(
        { error: 'Valid razorpay_order_id is required' },
        { status: 400 }
      );
    }

    const supabaseAdmin = getSupabaseAdmin();
    if (!supabaseAdmin) {
      return NextResponse.json(
        { error: 'Supabase admin credentials not configured' },
        { status: 503 }
      );
    }

    // 1. Verify order exists and belongs to authUser BEFORE calling external Razorpay API
    const { data: existingOrder, error: orderError } = await supabaseAdmin
      .from('ev_orders')
      .select('id, user_id, card_id, coupon_code, amount, status, razorpay_payment_id')
      .eq('razorpay_order_id', razorpayOrderId)
      .maybeSingle();

    if (orderError) {
      console.error('[Razorpay check-order] Failed querying ev_orders:', orderError.message);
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

    // Idempotent fast-path if already settled (do NOT re-extend expires_at or call Razorpay)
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
        paid: true,
        already_settled: true,
        razorpay_order_id: razorpayOrderId,
        razorpay_payment_id: existingOrder.razorpay_payment_id || null,
        card_id: resolvedCardId,
        card: existingCard,
      });
    }

    const keyId = (
      process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_live_U3UbEnGvyBQBqs'
    ).trim();
    const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
    if (!keyId || !keySecret || keyId.includes('your_') || keySecret.includes('your_')) {
      return NextResponse.json(
        { error: 'Razorpay credentials not configured on server' },
        { status: 503 }
      );
    }

    const basicAuth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const rzpHeaders = { Authorization: `Basic ${basicAuth}` };

    // 2. Fetch authoritative order & payments directly from Razorpay API
    const [orderRes, paymentsRes] = await Promise.all([
      fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(razorpayOrderId)}`, {
        headers: rzpHeaders,
      }),
      fetch(
        `https://api.razorpay.com/v1/orders/${encodeURIComponent(razorpayOrderId)}/payments`,
        { headers: rzpHeaders }
      ),
    ]);

    if (!orderRes.ok) {
      return NextResponse.json(
        { error: 'Could not verify order with Razorpay' },
        { status: 502 }
      );
    }

    const rzpOrder = (await orderRes.json()) as {
      id: string;
      status: string;
      amount_paid?: number;
    };
    const rzpPaymentsData = paymentsRes.ok
      ? ((await paymentsRes.json()) as { items?: RazorpayPaymentItem[] })
      : { items: [] };

    const items = rzpPaymentsData.items || [];
    // Strictly require 'captured' payment (never treat uncaptured 'authorized' as paid)
    const capturedPayment = items.find((p) => p.status === 'captured');
    const amountSatisfied =
      existingOrder.amount <= 0 ||
      (typeof rzpOrder.amount_paid === 'number' && rzpOrder.amount_paid >= existingOrder.amount) ||
      (typeof capturedPayment?.amount === 'number' && capturedPayment.amount >= existingOrder.amount);

    const isPaid =
      (rzpOrder.status === 'paid' || Boolean(capturedPayment)) && amountSatisfied;

    if (!isPaid) {
      const failedPayment = items.find((p) => p.status === 'failed');
      return NextResponse.json({
        success: true,
        paid: false,
        failed: Boolean(failedPayment),
        error_description:
          failedPayment?.error_description ||
          failedPayment?.error_reason ||
          null,
      });
    }

    // 3. Atomically claim pending/failed -> paid transition
    const claimPayload: Record<string, unknown> = { status: 'paid' };
    if (capturedPayment?.id) {
      claimPayload.razorpay_payment_id = capturedPayment.id;
    }

    const { data: claimedOrder, error: claimError } = await supabaseAdmin
      .from('ev_orders')
      .update(claimPayload)
      .eq('id', existingOrder.id)
      .in('status', ['pending', 'failed'])
      .select('id, card_id, coupon_code, status')
      .maybeSingle();

    if (claimError) {
      console.error('[Razorpay check-order] Failed claiming ev_orders:', claimError.message);
      return NextResponse.json(
        { error: 'Failed to update order status in database' },
        { status: 500 }
      );
    }

    if (!claimedOrder) {
      const { data: latestOrder } = await supabaseAdmin
        .from('ev_orders')
        .select('id, card_id, status, razorpay_payment_id')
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
        paid: true,
        already_settled: true,
        razorpay_order_id: razorpayOrderId,
        razorpay_payment_id: latestOrder?.razorpay_payment_id || capturedPayment?.id || null,
        card_id: latestOrder?.card_id || null,
        card: existingCard,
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

      const { data: activatedCard } = await supabaseAdmin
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

      createdCard = activatedCard || null;
    }

    if (claimedOrder.coupon_code) {
      await incrementCouponUsage(supabaseAdmin, claimedOrder.coupon_code);
    }

    return NextResponse.json({
      success: true,
      paid: true,
      razorpay_order_id: razorpayOrderId,
      razorpay_payment_id: capturedPayment?.id || null,
      card_id: targetCardId,
      card: createdCard,
    });
  } catch (err) {
    console.error('[Razorpay check-order] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Unexpected error checking Razorpay order status' },
      { status: 500 }
    );
  }
}
