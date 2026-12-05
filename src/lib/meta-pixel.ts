export const META_PIXEL_ID =
  process.env.NEXT_PUBLIC_META_PIXEL_ID || '1907168677361078';

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    _fbq?: unknown;
  }
}

const PUBLIC_MARKETING_PATHS = new Set([
  '/',
  '/about',
  '/guide',
  '/demo',
  '/contact',
  '/login',
  '/privacy',
  '/refund',
  '/shipping',
  '/terms',
]);

export function isPublicMarketingPath(pathname: string): boolean {
  return PUBLIC_MARKETING_PATHS.has(pathname);
}

/**
 * Meta Pixel runs on public marketing routes + host checkout routes (/dashboard, /editor)
 * so PageView, InitiateCheckout, and ₹99 Purchase conversions attribute cleanly,
 * while STRICTLY excluding private guest cards (/invite/[slug], /[slug]) and OAuth (/auth/*).
 */
export function isMetaPixelAllowedPath(pathname: string): boolean {
  if (PUBLIC_MARKETING_PATHS.has(pathname)) return true;
  if (pathname === '/dashboard' || pathname.startsWith('/editor/')) return true;
  return false;
}

export function trackMetaPageView(): void {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') return;
  window.fbq('track', 'PageView');
}

export function trackMetaInitiateCheckout(amountInr: number, orderId?: string): void {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') return;
  const params = {
    value: Number(amountInr.toFixed(2)),
    currency: 'INR',
    content_name: 'Eternal Vowz 3D Digital Wedding Card',
    content_category: 'Digital Wedding Invitation',
    num_items: 1,
  };
  if (orderId) {
    window.fbq('track', 'InitiateCheckout', params, { eventID: `ic_${orderId}` });
  } else {
    window.fbq('track', 'InitiateCheckout', params);
  }
}

export function trackMetaPurchase(amountInr: number, orderId?: string): void {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') return;
  if (!(amountInr > 0)) return;
  const params = {
    value: Number(amountInr.toFixed(2)),
    currency: 'INR',
    content_name: 'Eternal Vowz 3D Digital Wedding Card',
    content_type: 'product',
    num_items: 1,
  };
  if (orderId) {
    window.fbq('track', 'Purchase', params, { eventID: orderId });
  } else {
    window.fbq('track', 'Purchase', params);
  }
}
