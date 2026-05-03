# Estate Pro

> AI-native real estate studio for US agents — photos in, finished portfolio out (digital, PDF, email, social, QR).
> Built end-to-end on Next.js 14, Anthropic Claude, Clerk, Stripe, Supabase, Resend, Cloudinary.

---

## What's in the box

| Capability | Where it lives | Notes |
|---|---|---|
| 6-agent AI pipeline | `src/lib/claude.ts` + `src/app/api/report/route.ts` | Director · Analyst · Vision · Writer · Designer · Publisher. Graceful fallback when keys are missing. |
| Vision AI (Pro) | `analyzeImages()` | Up to 4 base64 images → claude-sonnet-4 vision → JSON of style/condition/highlight/rooms. |
| Editorial copy | `generateCopy()` | Headline, pull quote, description, 6 features, CTA, tagline, 5 captions. |
| Zillow lookup (Pro) | `src/app/api/lookup/route.ts` | Zillow56 via RapidAPI + URL scraper fallback (Cheerio + JSON-LD). |
| Real PDF | `src/app/api/generate-pdf/route.ts` | `puppeteer-core` + `@sparticuz/chromium` → A4, Cloudinary CDN. |
| Email delivery | `src/app/api/send-email/route.ts` | Resend SDK + branded HTML template. |
| Stripe billing | `src/app/api/stripe/(*)` | Checkout + webhook (`checkout.session.completed`, `invoice.payment_succeeded`, `customer.subscription.{updated,deleted}`). |
| News hub | `src/app/api/news/route.ts` | 6 RSS feeds, parallel + deduped, optional AI daily briefing. |
| QR codes | `src/app/api/qr/[token]/route.ts` | PNG, gold-on-cream, 512px, 1-day cache. |
| Public share pages | `src/app/listing/[token]/page.tsx` | CUID share token, view counter, print-friendly cream layout. |
| Plan gating | `src/lib/plan-guard.ts` + `src/lib/types.ts` | Server-side `PLAN_LIMITS`, monthly quota, feature flags. 403 + `upgrade:true` triggers the upsell. |

---

## Quick start

```bash
# 1. Install
npm install

# 2. Configure
cp .env.example .env.local
# fill in DATABASE_URL (Supabase), ANTHROPIC_API_KEY, Clerk keys at minimum

# 3. Database
npx prisma db push

# 4. Run
npm run dev          # http://localhost:3000
```

The app **boots without any external keys** beyond Clerk + a Postgres `DATABASE_URL` —
generation, PDF, lookup, and email simply tell you which env var is missing when invoked.

---

## Required env vars

| Tier | Variables | Purpose |
|---|---|---|
| **Required** | `DATABASE_URL`, `DIRECT_URL` | Supabase Postgres (pooled + direct) |
| **Required** | `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | Auth |
| **Required** | `NEXT_PUBLIC_APP_URL` | Share links, email CTAs |
| AI features | `ANTHROPIC_API_KEY` | Claude — vision, copy, briefing |
| Pro lookup | `RAPIDAPI_KEY` | Zillow56 endpoint |
| PDF + images | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | CDN + PDF hosting |
| Email | `RESEND_API_KEY`, `RESEND_FROM_EMAIL` | Branded transactional email |
| Billing | `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_{STARTER,PRO,AGENCY}` | Subscriptions |

See `.env.example`.

---

## Architecture

```
client (React) ──► Clerk middleware ──► Next.js route handler
                                          │
                                          ├─► PLAN_LIMITS check (Prisma)
                                          ├─► Anthropic / Resend / Stripe / Zillow
                                          └─► Supabase Postgres (Prisma) + Cloudinary
```

Tech: Next.js 14.2 (App Router) · TypeScript 5 · Prisma 5 · Tailwind 3 · Clerk v5 · Stripe Subscriptions · Anthropic SDK 0.30 · Resend · Puppeteer (Sparticuz Chromium on Vercel) · Cloudinary v2.

---

## Plan matrix

| Feature | Free | Starter $29 | Pro $79 | Agency $199 |
|---|---|---|---|---|
| Portfolios / month | 3 | 10 | ∞ | ∞ |
| Output formats | 2 | 2 | 4 | 4 |
| Templates | 3 | 6 | 15+ | 15+ |
| Vision AI | — | — | ✓ | ✓ |
| Zillow lookup | — | — | ✓ | ✓ |
| Real PDF export | — | ✓ | ✓ | ✓ |
| Social export | — | — | ✓ | ✓ |
| Email delivery | ✓ | ✓ | ✓ | ✓ |
| QR + share + history | ✓ | ✓ | ✓ | ✓ |
| News hub | ✓ | ✓ | ✓ | ✓ |
| Team seats | 1 | 1 | 1 | 10 |

Limits live in `src/lib/types.ts:PLAN_LIMITS` and are enforced server-side
in `src/lib/plan-guard.ts:enforceFeature()` / `enforceMonthlyQuota()`.

---

## Deployment (Vercel)

```bash
npm i -g vercel
vercel login
vercel link
# Add envs from .env.example via dashboard or:
vercel env add ANTHROPIC_API_KEY
# ...etc
npx prisma db push   # one time, against your prod DATABASE_URL
vercel --prod
```

After first prod deploy, configure the Stripe webhook:
- URL: `https://<your-domain>/api/stripe/webhook`
- Events: `checkout.session.completed`, `invoice.payment_succeeded`, `customer.subscription.updated`, `customer.subscription.deleted`
- Copy the signing secret into `STRIPE_WEBHOOK_SECRET`.

Stripe local testing:
```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

PDF on Vercel: works on Hobby + Pro thanks to `@sparticuz/chromium` (≈40MB).
Need bigger? Switch to Browserless.io and replace `htmlToPdf()` with a fetch.

---

## File map

```
src/
├── app/
│   ├── page.tsx                    # marketing landing
│   ├── sign-in / sign-up           # Clerk
│   ├── listing/[token]/page.tsx    # public share page
│   ├── dashboard/                  # authed app shell
│   │   ├── page.tsx                # PortfolioStudio
│   │   ├── history/, news/, settings/
│   └── api/
│       ├── report/                 # AI generation
│       ├── lookup/                 # Zillow + URL scraper
│       ├── news/                   # RSS + AI briefing
│       ├── generate-pdf/           # Puppeteer
│       ├── send-email/             # Resend
│       ├── qr/[token]/             # QR PNG
│       ├── stripe/                 # checkout + webhook
│       ├── portfolios/             # CRUD
│       └── user/                   # bootstrap
├── components/
│   ├── marketing/                  # Hero, Features, Pricing, …
│   ├── studio/                     # PortfolioStudio, PortfolioPreview
│   └── dashboard/                  # Shell, NewsHub, UpgradePanel
├── lib/
│   ├── prisma.ts, claude.ts, stripe.ts, cloudinary.ts
│   ├── types.ts                    # PLAN_LIMITS, STRIPE_PRICE_IDS
│   ├── plan-guard.ts               # auth + quota gates
│   └── utils.ts
├── middleware.ts                   # Clerk public-route matcher
└── prisma/schema.prisma
```

---

## Roadmap (from spec)

- **Q2** — Capacitor mobile app, white-label agencies, multi-language output, listing CRM
- **Q3** — Live charts (Chart.js + Zillow data), AI pricing recs, broker dashboard, Zapier
- **Q4** — Open API, agent template marketplace, Remotion video portfolios, voice-over

---

Built with Claude · Anthropic.
