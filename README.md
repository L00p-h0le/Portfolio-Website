# Portfolio

A scroll-driven portfolio in big Swiss type.

Vite, React, TypeScript, Tailwind CSS v4 and GSAP (ScrollTrigger). There are no other runtime dependencies.

## Run it

```bash
npm install
npm run dev      # local dev server
npm run build    # typecheck + production build into dist/
npm run preview  # serve the production build
npm run lint
```

## Make it yours

### 1. Content: `src/content.ts`

Every piece of text on the site lives in this one file: name, role, the "what I do" headline, skill tags, about statement, experience, projects, and the email / X / GitHub links.

- Keep each headline line to about 10 characters so it fits on phones.
- In the about statement, wrap a word in `*asterisks*` to set it in the accent serif.
- A project's `image` is its thumbnail. The current ones are screenshots of the live sites in `public/projects/`. Without an image, the card shows the project title instead.

### 2. Colours and type: `src/index.css`

The palette is three CSS variables per theme (`--bg`, `--fg`, `--accent`) at the top of the file. Fonts are Archivo (headlines and body), Instrument Serif (accent italics) and JetBrains Mono (labels), self-hosted through Fontsource.

## How it is put together

| Path | What it does |
| --- | --- |
| `src/sections/` | Hero, WhatIDo, About, Experience, Projects, Contact. Each owns its ScrollTrigger animations. |
| `src/components/Marquee.tsx` | The moving skill strip. It speeds up and reverses with scroll direction. |
| `src/lib/theme.ts` | Light / dark theme. Light by default; the visitor's choice is saved in `localStorage`. |

The hero and the "what I do" screen are pinned, and the next screen slides up over each one. Visitors who prefer reduced motion get no pinned or scrubbed sections, with everything shown straight away.
