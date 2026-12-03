# AI Wiggle: a prompt-template store

Sell animated website templates as AI prompts. Visitors browse live previews, and paying members unlock
each template's prompt to paste into Claude Code, Cursor or v0.

Stack: Next.js 16 · Tailwind 4 · Framer Motion · Supabase (accounts) · Stripe (payments) · Vercel (hosting).

## Run it locally

```bash
npm install
npm run dev        # http://localhost:3000
```

It runs without any keys. The free template's prompt is open to everyone, and sign-up and checkout show a
"not set up yet" message until you add keys.

## Where things live

| What | File |
|---|---|
| Brand name, prices, plan rules, weekly limit | `src/lib/config.ts` |
| Template list (name, tier, tags) | `src/lib/templates.ts` |
| Live preview of each template | `src/demos/*.tsx` |
| The prompt you sell for each template | `src/content/prompts/*.ts` (server-only, never sent to browsers unless unlocked) |
| Who can unlock what | `src/lib/access.ts` |
| Payments | `src/app/api/checkout`, `src/app/api/stripe/webhook` |
| Database tables | `supabase/schema.sql` |

### Adding a new template

1. Build the demo as `src/demos/YourName.tsx` (a client component) and register it in `src/demos/index.ts`.
2. Add its metadata to `src/lib/templates.ts` and pick a tier: `free`, `core` (any paid plan) or `pro` (Yearly/Lifetime).
3. Write the prompt in `src/content/prompts/yourname.ts` and register it in `src/content/prompts/index.ts`.
   Give exact colors, fonts, timings and the key motion code. Then **test it**: paste it into Claude Code / Cursor / v0
   in a fresh project and compare the result with your demo. Fix the prompt until it matches.

## Go live: one-time setup

### 1. Supabase (accounts + database)
1. Create a project at supabase.com.
2. SQL Editor → paste `supabase/schema.sql` → Run.
3. Authentication → URL Configuration: set Site URL to your domain and add `https://yourdomain.com/auth/callback`
   (and `http://localhost:3000/auth/callback`) to Redirect URLs.
4. Copy the URL, anon key and service-role key into `.env.local` (see `.env.example`).

### 2. Stripe (payments)
1. Create a product "AI Wiggle access" with three prices: $29 monthly recurring, $99 yearly recurring and
   $199 one-time. Paste the three `price_...` IDs into `.env.local`.
2. Add your secret key (`sk_test_...` while testing).
3. Webhook: for local testing, run `stripe listen --forward-to localhost:3000/api/stripe/webhook` and
   copy the `whsec_...` it prints. In production, add an endpoint at `https://yourdomain.com/api/stripe/webhook` listening to
   `checkout.session.completed`, `customer.subscription.updated` and `customer.subscription.deleted`.
4. Settings → Billing → Customer portal: turn it on (it powers "Manage billing").
5. Test with card `4242 4242 4242 4242`, any future date, any CVC.

### 3. Deploy on Vercel
Push this folder to GitHub, import it in Vercel, add every variable from `.env.example` (with your real domain in
`NEXT_PUBLIC_SITE_URL`), and deploy. Then update the Stripe webhook URL and the Supabase redirect URLs to the live domain.

## Before you launch
- [ ] Change the brand name and support email in `src/lib/config.ts`.
- [ ] Write your refund policy in `src/app/(site)/terms/page.tsx` and have the terms reviewed.
- [ ] Switch Stripe to live keys and live price IDs.
- [ ] Only set `compareAt` (crossed-out price) if you really charged that price before. Fake "was" prices are illegal in many countries.
