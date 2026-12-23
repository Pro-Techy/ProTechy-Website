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
