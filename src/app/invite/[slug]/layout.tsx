import type { Metadata } from 'next';
import { DataService } from '@/lib/data-service';
import { SITE_CONFIG } from '@/config/site';

interface LayoutProps {
  children: React.ReactNode;
  params: { slug: string };
}

const THEME_PREVIEW_MAP: Record<string, { name: string; heroImg: string }> = {
  'pearl-veil': {
    name: 'Pearl Botanical Veil',
    heroImg: '/assets/pearl-veil/hero-palace-corridor.jpg',
  },
  'blush-floral': {
    name: 'Shahi Palace Gates',
    heroImg: '/assets/shahi-gold/hero-mountain-pavilion.jpg',
  },
  'tuscan-sunset': {
    name: 'Tuscan Sunset Rose',
    heroImg: '/assets/tuscan-haveli/hero-haveli-courtyard.jpg',
  },
  'royal-emerald': {
    name: 'Royal Mughal Arch',
    heroImg: '/assets/mughal-silk/hero-mughal-courtyard.jpg',
  },
  'midnight-minimalist': {
    name: 'Celestial Starlight',
    heroImg: '/assets/celestial-box/hero-celestial-stage.jpg',
  },
  'kashmir-lotus': {
    name: 'Kashmir Chinar Lotus',
    heroImg: '/assets/kashmir-lotus/hero-kashmir-lotus.jpg',
  },
  'shahi-crimson': {
    name: 'Shahi Crimson & Zari',
    heroImg: '/assets/shahi-crimson/hero-shahi-crimson.jpg',
  },
  'jodhpur-sapphire': {
    name: 'Jodhpur Sapphire Darbar',
    heroImg: '/assets/jodhpur-sapphire/hero-jodhpur-sapphire.jpg',
  },
  'nawabi-zardozi': {
    name: 'Nawabi Ivory & Zardozi',
    heroImg: '/assets/nawabi-zardozi/hero-nawabi-zardozi.jpg',
  },
};

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const slug = params?.slug || 'wedding';
  const baseUrl = SITE_CONFIG.url;

  const inv = await DataService.getInvitationBySlug(slug);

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

  const isBirthday = (inv.theme_id || '').startsWith('birthday-');
  const couple = inv.design_config?.couple_names;
  const partner1 = couple?.partner1?.trim() || 'Bride';
  const partner2 = couple?.partner2?.trim() || 'Groom';
  const coupleText = `${partner1} weds ${partner2}`;
  const boyName = inv.design_config?.birthday_boy_name?.trim() || partner1 || 'Little Prince';
  const ageLabel = inv.design_config?.birthday_age_label?.trim() || '1st Birthday';

  // Attractive title (no date in share preview)
  const title = isBirthday
    ? `${boyName}'s ${ageLabel} Invitation | Eternal Vowz`
    : `Royal Wedding Invitation • ${coupleText} | Eternal Vowz`;

  const description = isBirthday
    ? `You are warmly invited to celebrate the ${ageLabel} of our little prince ${boyName}! Tap to open the animated birthday invitation.`
    : `With the blessings of our families, you are warmly invited to celebrate the blessed union of ${coupleText}. Tap to unseal your bespoke invitation.`;

  // Use dedicated lightweight 1200x630 modest animated couple illustration for Wedding, or Little Prince backdrop for Birthday
  const rawImage =
    inv.design_config?.banner_image_url ||
    (isBirthday
      ? '/assets/birthday-little-prince/hero-sky-prince.jpg'
      : '/assets/og-wedding-couple.jpg');

  const absoluteImageUrl = rawImage.startsWith('http')
    ? rawImage
    : `${baseUrl}${rawImage.startsWith('/') ? '' : '/'}${rawImage}`;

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
          url: absoluteImageUrl,
          width: 1200,
          height: 630,
          type: 'image/jpeg',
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
      images: [absoluteImageUrl],
    },
  };
}

export default function InviteSlugLayout({ children }: LayoutProps) {
  return <>{children}</>;
}
