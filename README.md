# Astro Starter Kit: Minimal

```sh
npm create astro@latest -- --template minimal
```

> 🧑‍🚀 **Seasoned astronaut?** Delete this file. Have fun!

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
/
├── public/
├── src/
│   └── pages/
│       └── index.astro
└── package.json
```

Astro looks for `.astro` or `.md` files in the `src/pages/` directory. Each page is exposed as a route based on its file name.

There's nothing special about `src/components/`, but that's where we like to put any Astro/React/Vue/Svelte/Preact components.

Any static assets, like images, can be placed in the `public/` directory.

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).

## Modernised website preview

The website uses Astro static pages with React islands for the cart, demo mentor chat and Career Quest. The purple-and-gold design and sample catalogue are adapted from the ProTechy design demo.

```sh
npm ci
node --test tests/*.test.mjs
npm run build
npm run preview
```

The six divisions are available under `/programmes`. Edit the sample catalogue in `src/data/programmes.ts` and the career challenges in `src/data/quests.ts`.

**Before a production launch:** Confirm every price, duration, programme description, event and testimonial. The current nickname-based profile and cart are local to the browser and not authenticated; they are for demonstration only. Mentor replies, negotiation bids, checkout and instalment options are simulated. Consult quote links open the user's mail application. Connect a secure backend and approved payment provider before accepting real enrolments or payments, and review the privacy notice for the real data flows.

### Adaptive Career DNA and optional AI analysis

Career DNA uses a catalogue of 59 roles in 13 career fields, five learner stages, experience-sensitive question wording, and role-specific branches. It never asks for a learner's name or personal contact details. The browser calculates interest-based results and tailored project suggestions without any AI service or login.

The optional AI career coach is a server-only Vercel Function at `/api/career-dna`. It validates the selected answers and recomputes recommendations before sending a bounded, structured request to OpenAI. The model explains the learner's choices and creates a starter plan; it does not diagnose aptitude, estimate employability, or invent course offerings. The adult profile and explicit consent are required. The local assessment remains available to all learners, including minors.

#### Enable live AI on Vercel

1. Deploy the **source project** (not just `dist/`) to a separate Vercel project or preview branch. The included `vercel.json` uses a static Astro build plus the root `api/` function.
2. In Vercel's project settings, add a server-only `OPENAI_API_KEY` using a dedicated API project/key at https://platform.openai.com/api-keys. Never paste it in frontend code or commit it.
3. Set a suitable OpenAI API usage budget and usage alerts. Configure a Vercel Firewall rate-limit rule for POST requests to `/api/career-dna` before enabling public access; the instance-local throttle is not a distributed rate limiter.
4. Set `CAREER_DNA_AI_ENABLED=true` in the appropriate environment, then redeploy. Optionally override `CAREER_DNA_AI_MODEL` (default `gpt-5-mini`) with a supported Responses API model that supports Structured Outputs and the configured low reasoning effort.
5. Complete the adult assessment, consent to AI processing and request an AI analysis. Check the function logs and usage dashboard. The AI endpoint is disabled by default.

The AI function sends only controlled answer labels, profile categories and approved careers (not account identifiers). The provider call requests `store:false`; review provider data retention and the production privacy notice before public launch. The demo server verifies the submitted profile category but does not independently verify a person's age.

A static deployment ZIP can be uploaded to Vercel Drop for a quick UI preview. Its local results work without a key; the AI option needs the server function and environment variables above.

Tests: `node --test tests/*.test.mjs`. The API test uses a mocked provider response; no live API requests or costs are generated. A real provider call and actual Vercel deployment must be verified after configuring the API key.

### Save Career DNA responses, Google accounts and automatic emails

The site now supports real Google sign-in through Supabase Auth (server-side PKCE), separate from the existing demo-only shopping cart. Learners can complete the assessment anonymously. Adult learners can sign in at the result screen or at `/account`, explicitly consent to saving their assessment, and request an email to their Google-verified address. A completed adult assessment is kept in tab session storage during the sign-in round trip and cleared when returning. No Google account access token is exposed to client JavaScript; this version uses a short-lived HTTP-only session cookie and asks the user to sign in again on expiry instead of refreshing sessions. School learner assessments remain local; age is self-declared.

The saved report includes all selected answers (question and answer labels), career recommendations and a learning roadmap. Optional consented AI analysis is generated server-side and included in the saved report and email when available. If AI is unavailable the answer-based report remains useful. If an email fails, the database record remains accessible. Email status "accepted" means the provider accepted the request, **not** that it reached the recipient's inbox. Identical assessments by the same account are deduplicated; the original save and email choice is retained. A new submission after deleting a record is subject to the daily quota. This version deliberately does not automatically retry email failures; inspect the provider logs if a report remains pending or failed.

#### First-time configuration

1. Create a [Supabase project](https://supabase.com/dashboard), then run `supabase/career-dna.sql` exactly once from its SQL Editor. It creates two access-restricted tables and the server-only submission RPC. RLS is enabled and direct anonymous/authenticated access is removed. Never expose the service-role key.
2. In [Google Cloud Console](https://console.cloud.google.com/) configure Google's OAuth consent screen (app identity, support email, required test users if applicable) and create a **Web application** OAuth client. Follow the official [Supabase Google provider guide](https://supabase.com/docs/guides/auth/social-sign-in/auth-google). Add the callback shown by Supabase, normally `https://<your-project-ref>.supabase.co/auth/v1/callback`, as a Google authorized redirect URI. Copy the Google client ID and secret into **Supabase Authentication → Sign In / Providers → Google** and enable it.
3. In Supabase Authentication → URL Configuration, set the Site URL to the exact HTTPS Vercel deployment origin (e.g. `https://your-protechy-project.vercel.app`) or your final custom domain and allow exactly `https://YOUR-SITE/api/career-account?action=callback` as a redirect URL. Use a separate configuration for a stable preview domain; this app rejects unexpected origins. Google testing-mode accounts must be allowed by Google's consent screen.
4. Create a [Resend](https://resend.com) project, verify the domain you want ProTechy email sent from (add the DNS records Resend supplies), and create a sending API key. You need a verified sender to email arbitrary real recipients.
5. In Vercel → project → Settings → Environment Variables, add the following variables for the appropriate environment. Do not commit them or add a public/client prefix.

| Variable | Value |
| --- | --- |
| `CAREER_DNA_SITE_ORIGIN` | Exact HTTPS website origin, without a path |
| `SUPABASE_URL` | Supabase project HTTPS URL |
| `SUPABASE_ANON_KEY` | Supabase publishable key or legacy anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase legacy service_role key (server only) |
| `CAREER_DNA_ADMIN_EMAILS` | Comma-separated verified Google emails authorised to see all assessments |
| `RESEND_API_KEY` | Server-only email sending key |
| `CAREER_DNA_FROM_EMAIL` | Sender on verified domain, e.g. ProTechy <career@your-domain.example> |
| `OPENAI_API_KEY` | Optional, server-only API key |
| `CAREER_DNA_AI_ENABLED` | Set true only after AI configuration and protection |

6. Set Vercel Firewall rate limits for the public AI and account endpoints (especially POST /api/career-account), provider usage alerts, and a sensible retention policy. The database has an atomic five-new-assessments-per-account-per-UTC-day quota independent of record deletion, but this is not a distributed IP or service-level abuse limit. Use a dedicated Supabase project and provider keys for this feature. Review the privacy text, handling of children, consent, retention, team access and data deletion with the actual production process before accepting real responses; exports contain personal data and should not be shared publicly.
7. Deploy the **source project**, not the static preview ZIP. Visit `/account`, sign in with a verified Google address, complete an adult assessment, consent, save and request email. Verify actual delivery, data in Supabase, and that `/career-admin` is accessible only to an allowlisted team account. Test a different non-admin account, no-consent flow, an AI-disabled flow, errors, deletion and sign out. Configure production Google OAuth publishing/verification as required.

The ProTechy team can visit `/career-admin` after signing in with an allowlisted Google account. The dashboard shows latest responses in pages of 25, expandable individual answers and reports, email status, separate permission for relevant programme follow-up, page search/filter and CSV export of the current filtered page. Regular users can only access and delete their own reports on `/account`; the server enforces ownership and admin permissions, not merely the UI. No automated promotional emails are sent.

All third-party integrations are disabled until configured. The static preview is usable for career exploration and shows that accounts and email are not configured. Automated tests use simulated provider responses; deployed Google OAuth, the SQL migration, real email delivery and live AI must still be tested with the actual provider accounts.
