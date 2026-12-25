import type { Metadata } from 'next';
import { getServerInvitationBySlug } from '@/lib/server-invite';
import { resolveCardOgImage } from '@/lib/og-image';
import { SITE_CONFIG } from '@/config/site';

interface LayoutProps {
  children: React.ReactNode;
  params: { slug: string };
}

const THEME_PREVIEW_MAP: Record<string, { name: string; heroImg: string }> = {
  'pearl-veil': {
    name: 'Pearl Botanical Veil',
    heroImg: 'https://yaqzxbwkocgthkocisgd.supabase.co/storage/v1/object/public/ev-assets/pearl-veil/hero-palace-corridor.jpg',
  },
  'blush-floral': {
    name: 'Shahi Palace Gates',
    heroImg: 'https://yaqzxbwkocgthkocisgd.supabase.co/storage/v1/object/public/ev-assets/shahi-gold/hero-mountain-pavilion.jpg',
  },
  'tuscan-sunset': {
    name: 'Tuscan Sunset Rose',
    heroImg: 'https://yaqzxbwkocgthkocisgd.supabase.co/storage/v1/object/public/ev-assets/tuscan-haveli/hero-haveli-courtyard.jpg',
  },
  'royal-emerald': {
    name: 'Royal Mughal Arch',
    heroImg: 'https://yaqzxbwkocgthkocisgd.supabase.co/storage/v1/object/public/ev-assets/mughal-silk/hero-mughal-courtyard.jpg',
  },
  'midnight-minimalist': {
    name: 'Celestial Starlight',
    heroImg: 'https://yaqzxbwkocgthkocisgd.supabase.co/storage/v1/object/public/ev-assets/celestial-box/hero-celestial-stage.jpg',
  },
  'kashmir-lotus': {
    name: 'Kashmir Chinar Lotus',
    heroImg: 'https://yaqzxbwkocgthkocisgd.supabase.co/storage/v1/object/public/ev-assets/kashmir-lotus/hero-kashmir-lotus.jpg',
  },
  'shahi-crimson': {
    name: 'Shahi Crimson & Zari',
    heroImg: 'https://yaqzxbwkocgthkocisgd.supabase.co/storage/v1/object/public/ev-assets/shahi-crimson/hero-shahi-crimson.jpg',
  },
  'jodhpur-sapphire': {
    name: 'Jodhpur Sapphire Darbar',
    heroImg: 'https://yaqzxbwkocgthkocisgd.supabase.co/storage/v1/object/public/ev-assets/jodhpur-sapphire/hero-jodhpur-sapphire.jpg',
  },
  'nawabi-zardozi': {
    name: 'Nawabi Ivory & Zardozi',
    heroImg: 'https://yaqzxbwkocgthkocisgd.supabase.co/storage/v1/object/public/ev-assets/nawabi-zardozi/hero-nawabi-zardozi.jpg',
  },
  'palace-sunset': {
    name: 'Royal Palace Sunset',
    heroImg: 'https://yaqzxbwkocgthkocisgd.supabase.co/storage/v1/object/public/ev-assets/thumbs/palace-sunset.webp',
  },
  'marble-palace': {
    name: 'Royal Marble Palace',
    heroImg: 'https://yaqzxbwkocgthkocisgd.supabase.co/storage/v1/object/public/ev-assets/thumbs/marble-palace.webp',
  },
  'ivory-arch': {
    name: 'Ivory Rose Arch',
    heroImg: 'https://yaqzxbwkocgthkocisgd.supabase.co/storage/v1/object/public/ev-assets/thumbs/ivory-arch.webp',
  },
  'blush-hills': {
    name: 'Blush Mountain Dawn',
    heroImg: 'https://yaqzxbwkocgthkocisgd.supabase.co/storage/v1/object/public/ev-assets/thumbs/blush-hills.webp',
  },
};

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const slug = params?.slug || 'wedding';
  const baseUrl = SITE_CONFIG.url;

  const inv = await getServerInvitationBySlug(slug);

  if (!inv) {
    return {
      title: 'Royal Wedding Invitation | Eternal Vowz',
      description: 'You are cordially invited to celebrate this sacred union. Tap to open your 3D digital invitation.',
      robots: {
        index: false,
        follow: false,
        nocache: true,
        noarchive: true,
        googleBot: {
          index: false,
          follow: false,
          noimageindex: true,
        },
      },
      alternates: {
        canonical: null,
      },
      openGraph: {
        title: 'Royal Wedding Invitation | Eternal Vowz',
        description: 'You are cordially invited to celebrate this sacred union. Tap to open your 3D digital invitation.',
        images: [
          {
            url: `${baseUrl}/assets/og-wedding-couple.jpg`,
            width: 1200,
            height: 630,
            type: 'image/jpeg',
            alt: 'Royal Wedding Invitation • Eternal Vowz',
          },
        ],
      },
      twitter: {
        card: 'summary_large_image',
        title: 'Royal Wedding Invitation | Eternal Vowz',
        description: 'You are cordially invited to celebrate this sacred union. Tap to open your 3D digital invitation.',
        images: [`${baseUrl}/assets/og-wedding-couple.jpg`],
      },
    };
  }

  const couple = inv.design_config?.couple_names;
  const partner1 = couple?.partner1?.trim() || 'Bride';
  const partner2 = couple?.partner2?.trim() || 'Groom';
  const coupleText = `${partner1} weds ${partner2}`;

  // Attractive title with royal names (no date in share preview)
  const title = `Royal Wedding Invitation • ${coupleText} | Eternal Vowz`;

  const description = `With the blessings of our families, you are warmly invited to celebrate the blessed union of ${coupleText}. Tap to unseal your bespoke invitation.`;

  // Resolve real HTTP(S) share preview image (supports custom uploaded images via /api/card-preview/[slug])
  const ogImg = resolveCardOgImage(inv, baseUrl);
  const pageUrl = `${baseUrl}/invite/${slug}`;

  return {
    title,
    description,
    robots: {
      index: false,
      follow: false,
      nocache: true,
      noarchive: true,
      googleBot: {
        index: false,
        follow: false,
        noimageindex: true,
      },
    },
    alternates: {
      canonical: null,
    },
    openGraph: {
      title,
      description,
      url: pageUrl,
      siteName: 'Eternal Vowz (E&V)',
      images: [
        {
          url: ogImg.url,
          width: ogImg.width,
          height: ogImg.height,
          type: ogImg.type,
          alt: `Royal Wedding Invitation • ${coupleText}`,
        },
      ],
      type: 'website',
      locale: 'en_US',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImg.url],
    },
  };
}

export default function InviteSlugLayout({ children }: LayoutProps) {
  return <>{children}</>;
}
