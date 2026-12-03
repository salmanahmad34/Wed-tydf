---
name: eternal-vowz-guardrails
description: Official privacy, security, crawler governance, design system, card functionality, Islamic modesty imagery, and pre-commit verification guardrails for Eternal Vowz.
---

# Eternal Vowz Engineering, Card Design, Modesty & Privacy Guardrails

> **Target Platform:** Eternal Vowz (`https://eternal-vowz.onrender.com`)  
> **Founder / Lead Developer:** Salman Ahmad  
> **Master Reference:** See also `.agents/skills/eternal-vowz-master/SKILL.md` for full architectural specifications.

---

## Part 1: Privacy & Crawler Governance Guardrails

### 1.1 Customer Wedding Invitation Privacy (`/invite/[slug]`)
- **Strict Noindex:** Every invitation page (`/invite/[slug]`) belongs to private families. It MUST always have `robots: { index: false, follow: false, nocache: true, noarchive: true, googleBot: { index: false, follow: false, noimageindex: true } }`.
- **No Canonical Tags on Dynamic Invitations:** Never place a canonical tag pointing search engines to a private customer wedding URL.
- **Disallowed in robots.ts:** The path `/invite/` MUST be explicitly disallowed in `src/app/robots.ts` for all crawlers (`*` and AI bots), along with `/dashboard`, `/editor/`, `/api/`, and `/auth/`.
- **Excluded from Sitemaps and AI Documentation:** No customer `/invite/[slug]` URL may ever be listed in `sitemap.xml`, `sitemap.ts`, `public/llms.txt`, or `public/llms-full.txt`.

### 1.2 Web Crawler & AI Engine Policy
- **Blocked Crawlers:** Aggressive scrapers like `Bytespider`, `ByteDance`, and `CCBot` MUST be explicitly blocked in `robots.ts` with `disallow: ['/']`.
- **Permitted AI Engines:** `GPTBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`, `Amazonbot`, and `Applebot-Extended` are permitted ONLY on public marketing and informational pages (`/`, `/about`, `/guide`, `/demo`, `/contact`, `/refund`, `/shipping`, `/terms`, `/privacy`, `/llms.txt`, `/llms-full.txt`, `/login`).

---

## Part 2: Repository Security, API Hardening & `.gitignore` Guardrails

1. **Secrets & Credentials:** Never track `.env`, `.env*.local`, `.env.production` (only `.env.example`), private keys/certs (`*.key`, `*.pem`, `*.crt`, `*.cert`, `*.pfx`, `*.p12`, `*.keystore`, `id_rsa*`, `id_ed25519*`).
2. **Database & Customer Data:** Never track `*.dump`, `*.sqlite`, `*.sqlite3`, `*.db`, `*.csv`, `*.xlsx`, or `*.sql` (strict exception only for `!supabase/schema.sql`, `!supabase/auth_rls_hardening.sql`), `/exports/`, `/customer-data/`, `/guest-exports/`.
3. **API & Payment Security:**
   - Always sanitize user URLs/redirects/text via `safeExternalUrl`, `safeAudioUrl`, `sanitizeNextPath`, `sanitizeText` (`src/lib/security.ts`).
   - Always authenticate protected host endpoints via `getAuthenticatedUser(req)` (`src/lib/server-auth.ts`) and enforce `checkRateLimit`.
   - Never trust client-supplied prices or `is_paid` state; verify Razorpay payments server-side via HMAC-SHA256 `crypto.timingSafeEqual` in `/api/razorpay/verify-payment` and `/api/razorpay/webhook`.
   - Preserve HTTP security headers in `next.config.mjs`.

---

## Part 3: Locked Website Design, Card Tools & Islamic Modesty Guardrails

### 3.1 Website Design & Brand Lock
- Keep the Warm Ivory (`#FAF7F2`), Champagne Gold (`#C9A84C`), Deep Espresso (`#291418`), and Cormorant Garamond / Playfair Display / Great Vibes / Inter system untouched.
- Never add a Dashboard link to `WeddingFooter`, never add "About This Suite" blocks to landing cards, and never add ring emojis to tab titles.

### 3.2 Card Functionality & Scroll Lock
- Maintain the 9 signature suites (`pearl-veil`, `blush-floral`, `tuscan-sunset`, `royal-emerald`, `midnight-minimalist`, `kashmir-lotus`, `shahi-crimson`, `jodhpur-sapphire`, `nawabi-zardozi`) and their reveal engines (`CinemaVideoReveal`, `OriginalEmbossedLifafa`, `RoyalPalaceGatesReveal`, `FrostedBlurReveal`, `ShahiFarmaanReveal`).
- **Strict Viewport & Overscroll Lock:** Live cards and preview phone bezels MUST stay locked at `100dvh` / `h-full` with `overflow-hidden overscroll-none` when closed and zero white space below the card when opened or scrolled. Confetti `<canvas id="card-confetti-canvas">` stays outside the scroll container.
- **Interactive Card Rules:** `'weds'` between names; clean gold-foil 3-box scratch countdown hiding hero date until all 3 boxes are scratched; smart conditional auto-hide sections; custom music only (`MUSIC_TRACKS = []`); zero share buttons inside the card; customizable RSVP form builder; 30-day automatic expiry gate.

### 3.3 Mandatory Islamic Modesty & Professional Imagery Standard
- **100% Faceless:** Blank smooth faces on bride and groom (zero eyes, eyebrows, nose, mouth).
- **100% Loose "Dhila-Dhala" Modest Bridal Wear:** Oversized, wide, tent-like floor-length bridal jilbab/cape-khimar draping straight from head/shoulders past hips over a completely loose straight floor-length abaya covering feet. ZERO waist cinching, ZERO fitted bodice, ZERO bust/chest/hip contour, ZERO tight sleeves, ZERO exposed hair/neck/feet.
- Inspect every new or updated asset visually with `read_file` before saving/committing.

---

## Part 4: Mandatory Pre-Commit & Pre-Push Checklist

Before EVERY Git commit and push, run:

- [ ] **Checklist Item 1 — Untracked Secrets Audit:**
  ```powershell
  python -c "import subprocess; files = subprocess.check_output(['git', 'ls-files'], text=True).splitlines(); print([f for f in files if any(k in f for k in ['.env', '.key', '.pem', '.dump', '.sqlite']) if f != '.env.example'])"
  ```
  *Requirement:* Must return `[]` (empty list).

- [ ] **Checklist Item 2 — Customer Invite Privacy Verification:**
  ```powershell
  Select-String -Path "src/app/sitemap.ts", "public/llms.txt", "public/llms-full.txt" -Pattern "/invite/"
  ```
  *Requirement:* Must return zero matches.

- [ ] **Checklist Item 3 — Robots Crawler Rules Verification:**
  - `Bytespider` must have `disallow: ['/']`.
  - `/invite/` must be in `disallow` for all user agents.

- [ ] **Checklist Item 4 — Clean Production Build:**
  ```powershell
  npm run build
  ```
  *Requirement:* Must complete fully with exit code 0. If it fails, report "verify nahi hua".

---

## Part 5: Data & Narrative Integrity Guardrail

- **Zero Fabricated Content:** Never invent, hallucinate, or assume any pricing, customer testimonials, review ratings, user counts, discounts, or founder background stories.
- **Mandatory Clarification:** If any fact or copy is unknown, ask Salman Ahmad directly rather than making assumptions.
- **Current Canonical Facts:**
  - **Price:** Flat ₹99 INR (one-time fee per card).
  - **Hosting / Validity:** Card 30 Days tak active rahega with live RSVP tracking.
  - **Signature Suites:** 9 designs (Pearl Botanical Veil, Shahi Palace Gates, Tuscan Sunset Rose, Royal Mughal Arch, Celestial Starlight, Kashmir Chinar Lotus, Shahi Crimson & Zari, Jodhpur Sapphire Darbar, Nawabi Ivory & Zardozi).
  - **Founder:** Salman Ahmad (B.Tech student from Azamgarh, Uttar Pradesh).
  - **Support Contact:** `mrsalman7307@gmail.com`.
