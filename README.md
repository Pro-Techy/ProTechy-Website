# ProTechy Website

ProTechy’s website is built with Astro and React. It includes the public course catalogue, Career DNA, Career Quest, Google accounts, saved reports, course checkout and a learner account portal.

## Development

```sh
npm ci
npm run dev
npm run build
npm run preview
```

Course names and NGN fees are maintained in `src/data/programmes.ts`. Server checkout recalculates an order from that catalogue; it never trusts a price sent by the browser.

## Supabase and Google accounts

1. Create a Supabase project and run `supabase/career-dna.sql` in its SQL Editor. This creates the restricted Career DNA and course-order tables and the report submission function.
2. Enable Google in Supabase **Authentication → Sign In / Providers → Google**. Put the callback URL displayed by Supabase (normally `https://<project-ref>.supabase.co/auth/v1/callback`) in the Google OAuth client’s authorised redirect URIs, and add the Google client ID and secret to Supabase.
3. In Supabase **Authentication → URL Configuration**, set the Site URL to the site’s exact HTTPS origin and allow `https://<site-origin>/api/career-account?action=callback`.
4. Add these server-side variables in Vercel. Do not commit keys or expose secret keys in browser code.

| Variable | Purpose |
| --- | --- |
| `CAREER_DNA_SITE_ORIGIN` | Exact HTTPS site origin, with no path (for example `https://www.protechy.com.ng`) |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_PUBLISHABLE_KEY` | Current Supabase publishable key; legacy `SUPABASE_ANON_KEY` is also supported |
| `SUPABASE_SECRET_KEY` | Current Supabase secret key; legacy `SUPABASE_SERVICE_ROLE_KEY` is also supported. Server only. |
| `CAREER_DNA_ADMIN_EMAILS` | Comma-separated verified Google emails allowed to view Career DNA responses |

Use values from one Supabase project. After changing variables, redeploy the matching Vercel environment. `/api/career-account?action=session` reports whether the account backend is configured.

## Paystack checkout

Configure a Paystack account and add these Vercel variables:

| Variable | Purpose |
| --- | --- |
| `PAYSTACK_SECRET_KEY` | Server-only Paystack secret key. Use a test key for testing first. |
| `PAYSTACK_WEBHOOK_SECRET` | Optional current webhook signing secret (`whsec_…`) from Paystack Developers → API configuration. The handler also accepts the legacy `x-paystack-signature` signed with `PAYSTACK_SECRET_KEY`. |
| `PAYSTACK_LIVE_ENABLED` | Set to `true` only after ProTechy has confirmed catalogue content, prices and enrolment operations. Without it, live-key checkout is paused. |

Set the Paystack webhook URL to `https://<site-origin>/api/paystack?action=webhook` and subscribe it to `charge.success`. The server initializes transactions, verifies the reference, NGN currency and exact amount, and records paid orders only after confirmation. A successful checkout appears under **My purchased courses** in the signed-in account. Never put the Paystack secret key in a browser or source file.

## Career DNA and optional features

Career DNA covers 59 roles in 13 areas. Saved adult reports require Google sign-in and explicit consent. School learner results remain in the browser. The account portal contains a learner profile, saved reports and verified course purchases.

Optional report email requires `RESEND_API_KEY` and `CAREER_DNA_FROM_EMAIL`. Optional AI analysis requires `OPENAI_API_KEY` and `CAREER_DNA_AI_ENABLED=true`; apply provider usage limits and Vercel rate limiting before enabling it. AI analysis is based on consented answers and does not make employment or aptitude guarantees.

The site sells enrolment records; course lesson delivery and learning-management content are not provided by this repository. ProTechy should ensure each paid course has an operational delivery process before enabling live Paystack payments.
