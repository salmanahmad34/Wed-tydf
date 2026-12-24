---
name: eternal-vowz-master
description: >-
  Complete canonical specification, design system, card functionality invariants,
  Islamic modesty imagery standard, payment/security architecture, and privacy/crawler
  guardrails for Eternal Vowz (E&V). Read and obey this skill before modifying any page,
  card theme, reveal animation, studio builder, API route, or visual asset in this repository.
---

# Eternal Vowz (E&V) — Master Architecture, Design, Card & Security Guardrails

> **Platform:** Eternal Vowz (`https://eternalvowz.dpdns.org`)
> **Founder & Lead Developer:** Salman Ahmad (B.Tech Student, Azamgarh, Uttar Pradesh, India)
> **Official Support & Reply-To Email:** `hello@eternalvowz.dpdns.org`
> **SMTP Sending Env Vars (Values kept ONLY in `.env.local` / Render — NEVER in `.md`/git):** `SMTP_EMAIL`, `SMTP_APP_PASSWORD`, `SMTP_FROM_NAME`
> **Rule:** Never alter the locked design system, card functionality, viewport scroll locks, payment/security checks, privacy rules, or Islamic modesty image standards without explicit written approval from the user.

---

## 1. Canonical Brand & Factual Integrity

- **Zero Fabricated Content:** Never invent, hallucinate, or assume customer testimonials, star ratings, user counts, fake discounts, or unverified claims.
- **Canonical Facts (`src/config/site.ts`):**
  - **Pricing:** Flat **₹99 INR** one-time fee per wedding card.
  - **Validity:** Card stays active for **30 Days** from creation/activation, then expires automatically (`expires_at`).
  - **Signature Suites:** **13** curated themes (9 original + `palace-sunset`, `marble-palace`, `ivory-arch`, `blush-hills`).
  - **Paper vs Digital Benchmark:** Real family wedding benchmark of 300 cards × ₹23/card (tier-2 city rate) = ₹6,900 vs ₹99 digital (~98% savings / ₹6,801 saved).
  - **Contact:** `hello@eternalvowz.dpdns.org` (Post-purchase Priority WhatsApp Support unlocks inside Host Dashboard).
  - **Automated Post-Payment Email:** `src/lib/email-helper.ts` sends a Thank-You receipt + auto-generated unique single-use **10% OFF** reward coupon (`ev_coupons`, 30-day validity) via Gmail SMTP (`SMTP_EMAIL`, `SMTP_APP_PASSWORD`, `SMTP_FROM_NAME`) with `replyTo: 'hello@eternalvowz.dpdns.org'`.
  - **Customizable Card Media:** Hosts can customize Share Link Preview (`banner_image_url`, served via `/api/card-preview/[slug]` as real HTTPS image bytes for WhatsApp/Instagram), Dress Code Couple Image (`custom_dresscode_image_url`), and Blessed Union Couple Portrait (`custom_portrait_image_url`) while preserving default modest illustrations.

---

## 2. Locked Design System & Website UI

- **Color Palette:**
  - Warm Ivory Background: `#FAF7F2` (cards: `#FFFFFF` / `#F6EEDB`, sand sections: `#F2ECE1`)
  - Champagne Gold Primary Accent: `#C9A84C` (hover `#B8963B`, borders `#E2D7BD`)
  - Deep Espresso Ink: `#291418`
  - Muted Bronze Secondary Text: `#8B7355` / `#5A4636`
- **Typography (`src/app/globals.css`, `src/app/layout.tsx`):**
  - `font-serif`: Cormorant Garamond (`Playfair Display`, Georgia)
  - `font-display`: Playfair Display
  - `font-great-vibes`: Great Vibes (script headings & `weds` separator)
  - `font-sans`: Inter
- **Navigation & Footer (`src/components/layout/WeddingSiteChrome.tsx`):**
  - Top sticky navbar includes `EternalLogoBadge`, navigation links, and Log In / Get Started / My Dashboard.
  - Footer MUST NOT include a "Dashboard" link (`c32b4d2`). Keep only Explore links (`/about`, `/guide`, `/#designs`, `/#how-it-works`, `/#comparison`, `/login`) and Legal & Support (`/privacy`, `/terms`, `/refund`, `/shipping`, `/contact`).
- **Landing Page (`src/app/page.tsx`):**
  - Editorial hero with rotating phrase animation + single interactive smartphone mockup (`isPreview={true}`).
  - Dual counter-scrolling champagne marquee ribbons.
  - 8-card 9:16 portrait collection grid with category filter pills (`#designs`), clean cards with `View Live Sample` & `Create @ ₹99` (do NOT re-add "About This Suite" text blocks).
  - 4-step How It Works, Smart Optional Builder panel, 3 Trust Cards, Paper vs Digital comparison table, 3-column pastel FAQ grid + modal, and Champagne-Gold CTA banner.

---

## 3. All 9 Curated Suites & Opening Reveal Architecture

| Theme ID | Suite Name | Sample Slug | Opening Reveal | Asset Folder |
| :--- | :--- | :--- | :--- | :--- |
| `pearl-veil` | Pearl Botanical Veil | `layla-omar-veil` | 3D Cinema MP4 (`intro-camera.mp4`) / Frosted Veil | `public/assets/pearl-veil/` |
| `blush-floral` | Shahi Palace Gates | `amira-rayyan-palace` | 3D Cinema MP4 (`intro-gold.mp4`) / 3D Palace Gates | `public/assets/shahi-gold/` |
| `tuscan-sunset` | Tuscan Sunset Rose | `sophia-alexander` | 3D Cinema MP4 (`intro-haveli.mp4`) / Lifafa | `public/assets/tuscan-haveli/` |
| `royal-emerald` | Royal Mughal Arch | `zoya-ayaan-nikah` | 3D Cinema MP4 (`intro-silk.mp4`) / Lifafa | `public/assets/mughal-silk/` |
| `midnight-minimalist` | Celestial Starlight | `fatima-hamza-starlight` | 3D Cinema MP4 (`intro-box.mp4`) / Lifafa | `public/assets/celestial-box/` |
| `kashmir-lotus` | Kashmir Chinar Lotus | `mir-weds-falak` | Frosted-Blur Veil (`FrostedBlurReveal`) | `public/assets/kashmir-lotus/` |
| `shahi-crimson` | Shahi Crimson & Zari | `kabir-weds-roshni` | 3D Embossed Lifafa (`OriginalEmbossedLifafa`) | `public/assets/shahi-crimson/` |
| `jodhpur-sapphire` | Jodhpur Sapphire Darbar | `zayn-weds-anaya` | 3D Embossed Lifafa (`OriginalEmbossedLifafa`) | `public/assets/jodhpur-sapphire/` |
| `nawabi-zardozi` | Nawabi Ivory & Zardozi | `rayaan-weds-meher` | 24K Gold Blueprint Formation (`ShahiFarmaanReveal`) | `public/assets/nawabi-zardozi/` |

- Supported invitation routes: `/invite/[slug]`, `/[slug]` (direct couple URLs), and `/demo`.
- Couple separator is always `'weds'` (never `&` or `and`). Browser tab titles must remain clean without ring emojis (`663af14`).

---

## 4. Locked Card Functionality & Scroll/Viewport Invariants

Every future edit MUST preserve these behaviors in `src/components/envelope/EnvelopeExperience.tsx` and its child components:

1. **Zero White-Space & Zero Outer-Page Scroll Lock:**
   - Live invitation pages (`/invite/[slug]`, `/[slug]`, `/demo`) MUST lock outer `html`/`body` overflow (`overflow: hidden; overscroll-behavior: none`) and use a `fixed inset-0 h-[100dvh] overflow-hidden overscroll-none` outer shell.
   - All 5 opening reveal components (`CinemaVideoReveal`, `OriginalEmbossedLifafa`, `RoyalPalaceGatesReveal`, `FrostedBlurReveal`, `ShahiFarmaanReveal`) MUST use `h-full` when `isPreview` and `h-[100dvh]` when live (never `max-h-[860px]` or `min-h-[640px]` caps that leak white space).
   - `[data-invitation-phone-frame="true"]` MUST remain `overflow-hidden overscroll-none` while `stage !== 'opened'` and switch to `overflow-y-auto overflow-x-hidden overscroll-none` only when `stage === 'opened'`.
   - Preview wrappers (`src/app/page.tsx`, `src/app/dashboard/page.tsx`, `src/app/editor/[id]/page.tsx`) MUST keep `overflow-hidden overscroll-none` on the phone screen bezel so the bezel never scrolls past the card bottom.
   - Confetti `<canvas id="card-confetti-canvas">` MUST stay outside the scrolling container (`position: fixed` live / `position: absolute` in preview) so fireworks never expand scroll height.
   - Continuous scroll body must use `overflow-x-clip overflow-y-clip` (preserving `position: sticky` dark-palace backdrops) and explicit fallback `backgroundColor` (`#f4e2c1` for parchment, `#0F0914` for Kashmir Lotus, `#1A110B` for Pearl Veil).
2. **3-Box Interactive Scratch Countdown (`ScratchCountdownBoxes.tsx`):**
   - Clean metallic gold scratch foil with **zero text and zero logo** on top; only a subtle first-touch animated hand hint that disappears on interaction.
   - Wedding date on the hero stays hidden until all 3 boxes (Days, Hours, Minutes) are scratched (`isDateRevealed`), then persists in `localStorage` on live cards and plays party-popper audio + confined confetti.
3. **Smart Conditional Modules:**
   - Blank or toggled-off optional sections (`show_timeline`, `show_dress_code`, `show_gifts`, `show_menu`, `show_story`, `show_couple_portrait`, `show_accommodation`, `show_faq`, `show_rsvp`) hide automatically with zero gaps.
4. **Custom Music Only (`src/lib/audio.ts`, `src/lib/themes.ts`):**
   - `MUSIC_TRACKS = []`. Zero built-in/preset music tracks. Cards remain silent unless the host uploads an MP3/M4A or provides a valid custom audio URL (`safeAudioUrl`).
5. **Zero Card Share Buttons:**
   - Never place WhatsApp or share buttons inside the invitation card (`47aa1f9`). Sharing happens exclusively inside the Host Dashboard.
6. **Customizable Guest RSVP (`src/components/invitation/RsvpSection.tsx`, `src/app/api/rsvp/route.ts`):**
   - Respects host `rsvp_config` (`ask_phone`, `ask_email`, `ask_headcount`, `max_guests`, `ask_meal`, `meal_options`, `ask_events`, `ask_message`, `custom_fields`), renders VIP Entry Pass on confirmation, and syncs live to Dashboard + CSV export.
7. **30-Day Automatic Expiry Gate:**
   - Live cards older than `expires_at` (default `created_at + 30 days`) show the clean expiry screen and link to `/dashboard`.

---

## 5. Host Dashboard, Studio Editor & Razorpay Payment Security

- **Builder & Studio (`src/app/dashboard/page.tsx`, `src/app/editor/[id]/page.tsx`):**
  - Laptop phone preview dynamically scales (`laptopPhoneScale` / `phoneScale`) to fit comfortably without page clipping.
  - Drafts auto-save to `localStorage` (`ev_builder_draft_card`) and can be saved unpublished via `Save Draft`.
- **Payment & Publishing Integrity (`src/components/RazorpayCheckoutModal.tsx`, `src/app/api/razorpay/*`):**
  - New cards MUST NOT be created as live/paid before payment succeeds or a 100% free server-validated coupon unlocks them.
  - Server-side price & coupon validation (`src/lib/coupon-helper.ts`, `/api/razorpay/validate-coupon`, `/api/razorpay/create-order`). Never trust client-supplied prices or `is_paid` flags.
  - Cryptographic HMAC-SHA256 `crypto.timingSafeEqual` verification in both `/api/razorpay/verify-payment` and `/api/razorpay/webhook` (reading raw body verbatim for webhooks), plus `/api/razorpay/check-order` server polling fallback.
  - Rate limiting via `checkRateLimit` and authentication via Supabase JWT `getAuthenticatedUser(req)` (`src/lib/server-auth.ts`).

---

## 6. Mandatory Islamic Modesty & Professional Imagery Standard

Every couple illustration in `public/assets/` MUST strictly comply with these rules:

1. **100% Faceless:** Smooth blank skin-tone faces on both bride and groom — zero eyes, eyebrows, nose, mouth, or facial lines.
2. **100% Ultra-Loose Modest Bridal Attire ("Dhila-Dhala Kapra"):**
   - Bride wears an **oversized, wide, tent-like floor-length bridal jilbab / cape-khimar** draping generously straight from head and shoulders past the hips/knees over a completely loose, straight-falling wide floor-length abaya covering her feet/ankles.
   - **Strictly Forbidden:** ANY waist cinching, belt, waist seam, fitted bodice, chest/bust contour, hourglass silhouette, tight sleeves, exposed hair/neck/wrists/feet, or suggestive/3-quarter body-hugging poses.
3. **Professional Editorial Quality:**
   - Hand-painted luxury South Asian wedding watercolor style on clean warm ivory-white paper (`#FAF8F5` / `#FFFFFF`) so `mix-blend-multiply` blends seamlessly into parchment backgrounds.
   - Zero AI watermarks, zero embedded text, zero artifacts.
4. **Mandatory Visual Verification:**
   - Whenever any couple or hero image is added or replaced, inspect it with `read_file` to verify modesty, facelessness, and visual quality before committing.

---

## 7. Security, Privacy & Crawler Governance Guardrails

- **Customer Card Privacy (`/invite/[slug]`):**
  - Must ALWAYS output `robots: { index: false, follow: false, nocache: true, noarchive: true, googleBot: { index: false, follow: false, noimageindex: true } }` and `alternates: { canonical: null }`.
  - `/invite/`, `/dashboard`, `/editor/`, `/api/`, `/auth/` MUST remain disallowed in `src/app/robots.ts`.
  - Zero `/invite/` URLs may appear in `src/app/sitemap.ts`, `public/llms.txt`, or `public/llms-full.txt`.
- **Crawler Rules (`src/app/robots.ts`):**
  - `Bytespider`, `ByteDance`, and `CCBot` MUST have `disallow: ['/']`.
  - `GPTBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`, `Amazonbot`, `Applebot-Extended`, `cohere-ai` allowed ONLY on public informational routes.
- **OWASP & HTTP Hardening:**
  - Use `safeExternalUrl`, `safeAudioUrl`, `sanitizeNextPath`, `sanitizeText` (`src/lib/security.ts`) on all user-supplied URLs, redirects, and text.
  - Preserve all security headers in `next.config.mjs` (`X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-XSS-Protection`, `Permissions-Policy`, `Strict-Transport-Security`, `poweredByHeader: false`).
- **Repository Hygiene (`.gitignore`):**
  - Never track `.env`, `.env*.local`, `.env.production`, `*.key`, `*.pem`, `*.crt`, `*.cert`, `*.pfx`, `*.p12`, `*.keystore`, `id_rsa*`, `id_ed25519*`, `*.dump`, `*.sqlite*`, `*.db`, `*.csv`, `*.xlsx`, `*.sql` (except `!supabase/schema.sql` and `!supabase/auth_rls_hardening.sql`), `/scratch/`, `/tmp/`, `/temp/`, `*.log`.

---

## 8. Mandatory Pre-Commit Verification Checklist

Before EVERY Git commit or push:
1. **Untracked Secrets Audit:**
   ```powershell
   python -c "import subprocess; files = subprocess.check_output(['git', 'ls-files'], text=True).splitlines(); print([f for f in files if any(k in f for k in ['.env', '.key', '.pem', '.dump', '.sqlite']) if f != '.env.example'])"
   ```
   Must return `[]`.
2. **Customer Invite Privacy Check:**
   ```powershell
   Select-String -Path "src/app/sitemap.ts", "public/llms.txt", "public/llms-full.txt" -Pattern "/invite/"
   ```
   Must return 0 matches.
3. **Robots Rules Check:** Confirm `Bytespider` has `disallow: ['/']` and `/invite/` is disallowed in `src/app/robots.ts`.
4. **Clean Production Build:** Run `npm run build` and confirm exit code `0`.
