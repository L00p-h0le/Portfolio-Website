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

Every piece of text on the site lives in this one file: name, role, tech stack, about statement, experience, projects, and the email / X / GitHub links.

- In the about statement, wrap a word in `*asterisks*` to set it in the accent serif.
- A tech stack entry's `icon` is a logo from [Simple Icons](https://simpleicons.org) (`si<Name>`, imported at the top of the file). Without one, the name is shown as a wordmark. The first three are shown large.
- A project's `image` is its thumbnail. The current ones are screenshots of the live sites in `public/projects/`. Without an image, the card shows the project title instead.

### 2. Colours and type: `src/index.css`

The palette is three CSS variables (`--bg`, `--fg`, `--accent`) at the top of the file. The site is light only. Fonts are Archivo (headlines and body), Instrument Serif (accent italics) and JetBrains Mono (labels), self-hosted through Fontsource.

## How it is put together

| Path | What it does |
| --- | --- |
| `src/sections/` | Hero, About, Projects, TechStack, Experience, Contact, in page order. Each owns its ScrollTrigger animations. |

The hero name enters with a small physics simulation (`src/lib/kineticText.ts`, driven by `src/lib/kineticName.ts`). Ported from the kinetic-hero prototype, its letters fly in, rebound off a soft cushion and collide pair by pair, squashing, flashing the accent colour and sending out ripple rings. Once settled they can be hovered, tapped or dragged.

While it is being tuned, a settings panel (`src/components/KineticTuner.tsx`, values in `src/lib/kineticTuning.ts`) shows in development or with `?tune` in the URL. It is temporary: bake the chosen values into `DEFAULT_TUNING` and remove the panel.

The hero is pinned, and the next screen slides up over it. On desktop, each project is a ScrollExpand (from React Bits, kept in `src/components/ScrollExpand.tsx`): its screenshot rests as a framed card with the name over it, then opens to full screen as you scroll, with the details fading in. A strip in the navbar row names every project, marks the current one and jumps to any of them. Phones get a stacked list. Visitors who prefer reduced motion get no pinned or scrubbed sections, with everything shown straight away.
