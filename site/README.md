# Prabhat Raghuvanshi — Portfolio

A compact, responsive developer portfolio with three project case studies, light/dark themes, keyboard search, technology filters, accessible expandable details, and email-copy feedback.

## Run locally

Requires Node.js 18+; no package installation is needed.

```sh
npm run build
npm run check
npm run dev
```

Open http://localhost:4173.

## Edit

- `src/projects.mjs`: project descriptions, case studies, URLs, and technology lists.
- `scripts/build.mjs`: page templates, homepage copy, profile and contact details.
- `src/styles.css`: typography, colors, responsive layout, and motion.
- `src/app.js`: theme, filters, search, copy-email, and accessible interactions.
- `dist/assets/`: original cover artwork, actual application screenshots, locally hosted fonts, and résumé PDF.

The build generates plain HTML, CSS, and JavaScript, so every project case study works as a direct link and the content renders without client-side JavaScript. `dist` can be served by a static host. The Sites deployment configuration is in `.openai/hosting.json`.

Project test counts are attributed to repository documentation; the portfolio build does not run the projects' contract tests. The projects are represented with their testnet or learning scope.

## Assets and credits

- Phosphor Icons 2.1.1 (MIT), downloaded from the official package distribution.
- DM Sans and Instrument Serif (SIL Open Font License), locally hosted Google Fonts distributions.
- Project screenshots captured from Prabhat's three public demos.
- Cover generated with the built-in image-generation tool. Prompt: original panoramic hand-painted mountain valley at blue hour, pine cliffs, a curved stone railway bridge across a river, distant misty mountains, a pale crescent moon, and a warm-lit cabin; muted pine, jade, charcoal blue and amber; no text or logos. Original saved at `dist/assets/cover.png`; optimized web version at `dist/assets/cover.webp`.

Design references: the seven portfolios supplied by Prabhat. Page structure and artwork are original to this build.
