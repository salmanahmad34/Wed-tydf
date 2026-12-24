import { Invitation } from '@/types/database';
import { safeImageUrl } from '@/lib/security';

export interface ResolvedOgImage {
  url: string;
  type: string;
  width: number;
  height: number;
}

const DEFAULT_OG_PATH = '/assets/og-wedding-couple.jpg';

/**
 * Resolves a real HTTP(S) og:image URL for WhatsApp / Instagram / Meta / X share previews.
 * Never returns raw data:image/* URLs because social crawlers require fetchable HTTP URLs.
 */
export function resolveCardOgImage(inv: Invitation, baseUrl: string): ResolvedOgImage {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const fallback: ResolvedOgImage = {
    url: `${cleanBase}${DEFAULT_OG_PATH}`,
    type: 'image/jpeg',
    width: 1200,
    height: 630,
  };

  const safeBanner = safeImageUrl(inv.design_config?.banner_image_url);
  if (!safeBanner) return fallback;

  const dataMatch = safeBanner.match(/^data:(image\/(?:jpeg|jpg|png|webp|gif));base64,/i);
  if (dataMatch) {
    const rawMime = dataMatch[1].toLowerCase();
    const mime = rawMime === 'image/jpg' ? 'image/jpeg' : rawMime;
    const versionSeed = inv.updated_at || inv.created_at || '';
    const versionNum = versionSeed ? Date.parse(versionSeed) : NaN;
    const vParam = Number.isFinite(versionNum) ? `?v=${Math.floor(versionNum / 1000)}` : '';
    return {
      url: `${cleanBase}/api/card-preview/${encodeURIComponent(inv.slug)}${vParam}`,
      type: mime,
      width: 1200,
      height: 630,
    };
  }

  if (safeBanner.startsWith('https://') || safeBanner.startsWith('http://')) {
    return {
      url: safeBanner,
      type: safeBanner.toLowerCase().endsWith('.png')
        ? 'image/png'
        : safeBanner.toLowerCase().endsWith('.webp')
        ? 'image/webp'
        : 'image/jpeg',
      width: 1200,
      height: 630,
    };
  }

  if (safeBanner.startsWith('/')) {
    return {
      url: `${cleanBase}${safeBanner}`,
      type: safeBanner.toLowerCase().endsWith('.png')
        ? 'image/png'
        : safeBanner.toLowerCase().endsWith('.webp')
        ? 'image/webp'
        : 'image/jpeg',
      width: 1200,
      height: 630,
    };
  }

  return fallback;
}
