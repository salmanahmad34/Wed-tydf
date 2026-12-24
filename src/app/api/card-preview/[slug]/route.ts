import { NextRequest, NextResponse } from 'next/server';
import { getServerInvitationBySlug } from '@/lib/server-invite';
import { safeImageUrl, checkRateLimit, getClientIp } from '@/lib/security';
import { SITE_CONFIG } from '@/config/site';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_DECODED_BYTES = 5 * 1024 * 1024; // 5 MB safety limit
const DATA_IMAGE_REGEX = /^data:(image\/(?:jpeg|jpg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/i;

const PRIVATE_IMAGE_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex, nofollow, noimageindex, noarchive',
};

export async function GET(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  const clientIp = getClientIp(req);
  const rate = checkRateLimit(clientIp, 'card-preview-og', 120, 60 * 1000);
  if (!rate.allowed) {
    return new NextResponse('Too Many Requests', { status: 429 });
  }

  const slug = (params?.slug || '').trim();
  if (!slug || slug.length > 100 || !/^[a-z0-9-]+$/i.test(slug)) {
    return new NextResponse('Invalid slug', { status: 400, headers: PRIVATE_IMAGE_HEADERS });
  }

  const inv = await getServerInvitationBySlug(slug);
  if (!inv) {
    return new NextResponse('Not found', { status: 404, headers: PRIVATE_IMAGE_HEADERS });
  }

  // Respect 30-day automatic expiry gate
  if (inv.expires_at && new Date(inv.expires_at).getTime() < Date.now()) {
    return new NextResponse('Expired', { status: 404, headers: PRIVATE_IMAGE_HEADERS });
  }

  const baseUrl = SITE_CONFIG.url.replace(/\/+$/, '');
  const fallbackUrl = `${baseUrl}/assets/og-wedding-couple.jpg`;
  const safeBanner = safeImageUrl(inv.design_config?.banner_image_url);

  if (!safeBanner) {
    return NextResponse.redirect(fallbackUrl, 302);
  }

  const match = safeBanner.match(DATA_IMAGE_REGEX);
  if (match) {
    const rawMime = match[1].toLowerCase();
    const mime = rawMime === 'image/jpg' ? 'image/jpeg' : rawMime;
    const buffer = Buffer.from(match[2], 'base64');

    if (!buffer.length || buffer.length > MAX_DECODED_BYTES) {
      return NextResponse.redirect(fallbackUrl, 302);
    }

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        ...PRIVATE_IMAGE_HEADERS,
        'Content-Type': mime,
        'Content-Length': String(buffer.length),
        'Cache-Control': 'public, max-age=3600, s-maxage=3600',
      },
    });
  }

  if (safeBanner.startsWith('https://') || safeBanner.startsWith('http://')) {
    return NextResponse.redirect(safeBanner, 302);
  }

  if (safeBanner.startsWith('/')) {
    return NextResponse.redirect(`${baseUrl}${safeBanner}`, 302);
  }

  return NextResponse.redirect(fallbackUrl, 302);
}
