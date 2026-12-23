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
