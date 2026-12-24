# Eternal Vowz (E&V) — Mandatory Workspace Rules

Before modifying any UI, card theme, reveal component, studio builder, API route, payment flow, or image asset in `d:\invite`, you **MUST** read and follow:

- [`.agents/skills/eternal-vowz-master/SKILL.md`](./.agents/skills/eternal-vowz-master/SKILL.md)
- [`eternal-vowz-guardrails/SKILL.md`](./eternal-vowz-guardrails/SKILL.md)

## Non-Negotiable Rules (Always Active)

1. **Never Alter Core Design, Tools, or Card Functionality Without Explicit User Request:**
   - Preserve the Warm Ivory (`#FAF7F2`), Champagne Gold (`#C9A84C`), Deep Espresso (`#291418`) editorial design system and all 13 signature suites (`pearl-veil`, `blush-floral`, `tuscan-sunset`, `royal-emerald`, `midnight-minimalist`, `kashmir-lotus`, `shahi-crimson`, `jodhpur-sapphire`, `nawabi-zardozi`, `palace-sunset`, `marble-palace`, `ivory-arch`, `blush-hills`).
   - Preserve the `100dvh` / `h-full` + `overflow-hidden overscroll-none` viewport lock so closed or opened cards NEVER show white gaps or unwanted outer page scroll.
   - Preserve `'weds'` couple separator, clean 3-box scratch-off countdown (zero text/logo on foil, date hidden until scratched), smart auto-hide optional sections, custom-music-only rule (`MUSIC_TRACKS = []`), zero share buttons inside cards, customizable RSVP form builder, and 30-day automatic expiry gate.
   - Never add a Dashboard link to `WeddingFooter`, never add ring emojis to tab titles, and never invent fake testimonials, ratings, or discounts (Flat ₹99/card, 30 days validity, Founder Salman Ahmad, official domain `https://eternalvowz.dpdns.org`, official email `hello@eternalvowz.dpdns.org`).
   - Post-payment Thank-You emails send via Gmail SMTP using env vars `SMTP_EMAIL`, `SMTP_APP_PASSWORD`, and `SMTP_FROM_NAME` (stored ONLY in `.env.local` and Render Dashboard — **never** write real passwords or secrets into `.md` or tracked files).

2. **Mandatory Islamic Modesty & Professional Imagery Standard:**
   - Every bride & groom illustration MUST be **100% faceless** (blank smooth faces, zero eyes/nose/mouth) and use **ultra-loose "dhila-dhala" Islamic attire**: oversized wide flowing floor-length bridal jilbab / cape-khimar draping straight from head and shoulders past hips/knees over a loose straight abaya covering feet.
   - **Strictly Forbidden:** Any waist cinching, belt, fitted bodice, chest/bust/hip contour, tight sleeves, or exposed hair/neck/feet.
   - Visually verify every generated or modified image with `read_file` before committing.

3. **Security, Payment & Privacy Integrity:**
   - Never weaken `src/lib/security.ts`, `src/lib/server-auth.ts`, `next.config.mjs` headers, Razorpay server-side price/coupon checks, HMAC-SHA256 signature verification, or Supabase JWT auth.
   - Keep `/invite/[slug]` strictly `noindex, nofollow, nocache, noarchive, noimageindex`, without canonical tags, disallowed in `src/app/robots.ts`, and excluded from `sitemap.ts`, `public/llms.txt`, and `public/llms-full.txt`. Keep `Bytespider`, `ByteDance`, and `CCBot` blocked (`disallow: ['/']`).
   - Run the Pre-Commit Verification Checklist (`git ls-files` secret audit, `/invite/` privacy grep, `robots.ts` check, and `npm run build`) before committing or pushing.
