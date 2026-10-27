# Prabhat Raghuvanshi — Portfolio

Next.js (App Router) + Tailwind CSS + TypeScript rewrite of the portfolio, deployed on Vercel.

## Run locally

Requires Node.js 20+.

```sh
npm install
npm run dev      # http://localhost:3000
npm run build    # production build (also typechecks)
npm run start    # serve the production build
npm run lint
```

## Edit

- `src/data/projects.ts` — the three case studies: copy, links, stack, facts, sections, screenshot dimensions.
- `src/data/site.ts` — profile, contact details, navigation, About/Approach/Toolbox/Services/Contact copy.
- `src/app/globals.css` — colour tokens for light and dark, fonts, type scale, the `seam`, `glass`, `card` and `tint-wash` utilities.
- `src/components/` — one file per section. Only eight files are client components (`providers`, `theme-toggle`, `command-palette`, `reveal`, `hero-intro`, `monogram`, `toolbox`, `copy-email-button`); everything else renders on the server.
- `src/lib/og.tsx` — the shared social-card layout used by `/opengraph-image` and `/projects/[slug]/opengraph-image`.
- `public/images/` — cover illustration and project screenshots; `public/prabhat-raghuvanshi-resume.pdf`.

The command palette (Ctrl/⌘ K) builds its index from `site.ts` and `projects.ts`, so new projects appear there automatically, as they do in the sitemap and the JSON-LD.

## Deploy

Import the repository on Vercel and set **Root Directory** to `next`. Once a domain is attached, set `NEXT_PUBLIC_SITE_URL` (for example `https://example.com`) so canonical URLs, the sitemap and social cards use it; until then the Vercel production URL is used.

## Credits

- Fonts: DM Sans and Instrument Serif (SIL Open Font License), loaded through `next/font/google`; the TTF copies in `src/assets/fonts/` are used only to render the social cards. Licences in `public/licenses/`.
- Icons: Phosphor Icons (MIT).
- Cover illustration and page design are original to this project.
