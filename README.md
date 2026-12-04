<div align="center">

<img src="public/favicon.svg" alt="" width="72" height="72" />

# Design Engineer Field Guide

A free, open-source guide for designers learning to code and growing into **Design Engineer**, **Meta-Designer** and **Agentic Experience (AX) Designer** roles.

[**Open the guide →**](https://design-engineer-roadmap.vercel.app/)

[![CI](https://github.com/saroj-shahi/design-engineer-roadmap/actions/workflows/ci.yml/badge.svg)](https://github.com/saroj-shahi/design-engineer-roadmap/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![WCAG 2.2 AA](https://img.shields.io/badge/WCAG-2.2%20AA-2ea44f)](#accessibility)
[![Buy me a coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-support-ff813f?logo=buymeacoffee&logoColor=white)](https://buymeacoffee.com/sarojshahi)

<img src="docs/screenshots/home.webp" alt="The Start page of the Design Engineer Field Guide, with the headline 'Design and code now meet earlier' and a diagram showing how work moved from handoff to one shared codebase." width="100%" />

</div>

## Contents

- [About](#about)
- [Features](#features)
- [Screenshots](#screenshots)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Scripts](#scripts)
- [Project structure](#project-structure)
- [Launch video](#launch-video)
- [Accessibility](#accessibility)
- [Contributing](#contributing)
- [License](#license)
- [Credits](#credits)
- [Support](#support)

## About

Design and code now meet earlier. AI tools make it faster to turn a design into working code, so more designers build alongside developers. This guide maps the roles that grow from that change and gives you a step-by-step plan to get there.

It serves two readers:

- **Track A: working designers.** Upskill in your current role, or grow into a hybrid role.
- **Track B: people starting out.** Students, bootcamp grads and career switchers aiming for a first role.

Every figure traces back to a source, and each one shows what kind of evidence it is (survey, analytics, projection, case study or commentary).

## Features

| Page | What you get |
| --- | --- |
| **Start** (`#/`) | Market overview, a before/after view of how work moved, and a way to pick your track. |
| **Jobs** (`#/jobs`) | Is design work going away? The 2026 hiring data for designers, engineers and PMs, how teams are changing, and every market figure with its source. |
| **Roles** (`#/roles`) | Compare Design Engineer, Meta-Designer and AX Designer, with a skill overlap diagram and real handoff case studies. |
| **Plan** (`#/plan`) | A six-month plan for Track A and a four-stage plan for Track B, paired with [roadmap.sh](https://roadmap.sh) topic checklists. Download each plan as a PDF. |
| **Checklist** (`#/ready`) | Proof-of-work checklists for a team demo, a promotion case or a hybrid portfolio. |
| **Library** (`#/library`) | Role comparison, skills and agent protocol layers, an AI tooling pipeline, eight roadmap.sh syllabi and a plain-English glossary. |
| **Sources** (`#/sources`) | Where every figure comes from and how it was used. |

Also included:

- **Search everything** with <kbd>⌘</kbd> <kbd>K</kbd> (or <kbd>Ctrl</kbd> <kbd>K</kbd>).
- **Progress saved in your browser.** Ticks stay on your device; nothing is sent anywhere.
- **Shareable links.** Every view has its own URL, such as `#/plan/a/meta/m4`.
- **Works on any static host.** No backend, no accounts, no tracking.

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/roles.webp" alt="Roles page: 'Which role fits you?' with a before and after view of the design handoff." /><br /><sub><b>Roles</b>: compare the three hybrid roles</sub></td>
    <td width="50%"><img src="docs/screenshots/plan.webp" alt="Plan page: choose Track A or Track B to see a matching step-by-step plan." /><br /><sub><b>Plan</b>: a step-by-step plan for each track</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/jobs.webp" alt="Jobs page: 2026 hiring data for designers, engineers and PMs." /><br /><sub><b>Jobs</b>: 2026 hiring data and how teams are changing</sub></td>
    <td width="50%"><img src="docs/screenshots/ready.webp" alt="Checklist page: proof-of-work checklists to know when you are ready." /><br /><sub><b>Checklist</b>: know when you are ready</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/screenshots/library.webp" alt="Library page: role comparison, tooling pipeline, roadmaps and glossary." /><br /><sub><b>Library</b>: roadmaps, tooling and a plain-English glossary</sub></td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshots/home-mobile.webp" alt="Start page on a phone." width="30%" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/plan-mobile.webp" alt="Plan page on a phone, showing the Track A card." width="30%" />
  <br />
  <sub>Built for phones too</sub>
</p>

## Tech stack

- [React 18](https://react.dev/) and [TypeScript](https://www.typescriptlang.org/)
- [Vite 5](https://vitejs.dev/) for the dev server and build
- [Tailwind CSS v4](https://tailwindcss.com/) with design tokens in `src/index.css`
- [Playwright](https://playwright.dev/) and [axe-core](https://github.com/dequelabs/axe-core) for end-to-end and accessibility tests
- ESLint 9 and Prettier
- Hosted on [Vercel](https://vercel.com/) with strict security headers (`vercel.json`)

No router library and no backend. Routing uses the URL hash, so the site works on any static host.

## Getting started

You need [Node.js](https://nodejs.org/) 20 or newer.

```bash
git clone https://github.com/saroj-shahi/design-engineer-roadmap.git
cd design-engineer-roadmap
npm install
npm run dev
```

Then open <http://localhost:5173/>.

To run the end-to-end tests for the first time, install the browser:

```bash
npx playwright install chromium
npm run test:e2e
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server at `localhost:5173` |
| `npm run build` | Typecheck and build to `dist/` |
| `npm run preview` | Serve the built `dist/` folder locally |
| `npm run check` | Lint, format check, typecheck and build (run before every pull request) |
| `npm run test:e2e` | Playwright tests at desktop and phone sizes, including an axe scan of every page |
| `npm run lint` | ESLint |
| `npm run format` | Prettier |
| `npm run pdfs` | Rebuild the plan PDFs in `public/plans/` after changing plan data |
| `npm run icons` | Rebuild the social image and app icons |

## Project structure

```text
├── public/              Static files: icons, social image, plan PDFs
├── scripts/             PDF, social image and UX probe scripts
├── src/
│   ├── App.tsx          App shell, hash routing, page titles
│   ├── pages/           One file per page
│   ├── sections/        Content blocks used by the pages
│   ├── components/      Shared UI, icons, diagrams and widgets
│   ├── data/
│   │   ├── research.ts  Single source of truth for all figures and content
│   │   └── roadmaps.ts  roadmap.sh curricula
│   └── index.css        Design tokens and Tailwind theme
├── tests/e2e/           Playwright and axe tests
├── docs/                Reviews and README screenshots
└── brag-output/
    ├── blueprint/       Playwright script that records the site footage for the launch video
    └── remotion/        The launch video: a separate Remotion project
```

For a deeper guide to the code, read [AGENTS.md](AGENTS.md). For the "Plum Dusk" design system (color tokens, type, icons and the visual QA checklist), read [DESIGN.md](DESIGN.md).

## Launch video

A 51-second launch video (1920×1080, 30 fps) lives in `brag-output/remotion`. It is a separate [Remotion](https://www.remotion.dev/) project with its own `package.json`, so it does not affect the site's build, lint or tests.

It has three parts:

- **Footage:** real screen recordings of the site (Start, Roles, Plan, ticking a topic, Library and My progress), recorded by `brag-output/blueprint/capture.mjs` against the production build.
- **Narration:** nine voiceover lines made with [ElevenLabs](https://elevenlabs.io/) text-to-speech. The music ducks under each line.
- **Music:** a 30-second ambient loop, also made with ElevenLabs, repeated for the length of the video.

Each scene sits in a Plum Dusk frame with a label and a subtitle, so the video also works muted.

Video-specific files, all in `brag-output/remotion`:

| File | What it holds |
| --- | --- |
| `src/Composition.tsx` | Scene order, lengths (`SCENES`), footage timings, labels and subtitles |
| `src/scenes.tsx` | The opening card, framed shots, end card, narration and music mix |
| `narration.mjs` | The narration script; makes `public/vo/*.mp3` and `src/vo.json` |
| `music.mjs` | The music prompt; makes `public/music.mp3` |

To open the video in Remotion Studio:

```bash
# 1. Record the site footage (once, or after the site changes)
npm run build && npx vite preview --port 4173 --strictPort &   # from the repo root
cd brag-output/remotion
npm install
npm run capture        # records the site and writes public/capture.mp4

# 2. Preview and edit
npm run dev            # Remotion Studio at localhost:3000
```

| Command (in `brag-output/remotion`) | What it does |
| --- | --- |
| `npm run dev` | Open Remotion Studio |
| `npm run capture` | Record the site footage (needs the preview server on port 4173) |
| `npm run narration` | Regenerate the narration. Name scenes to redo only those, e.g. `npm run narration -- plan tick` |
| `npm run music` | Regenerate the music loop |
| `npm run render` | Render the final MP4 to `out/launch-video.mp4` |
| `npm run lint` | ESLint and TypeScript for the video project |

The narration and music are committed, so you only need ElevenLabs to change them. Both scripts use the [ElevenLabs CLI](https://www.npmjs.com/package/@elevenlabs/cli), which signs in once in the browser (`npx @elevenlabs/cli`) and needs no API key. Set `ELEVENLABS_VOICE_ID` to try another voice. On the free ElevenLabs plan the Music API is not available, so `music.mjs` uses the sound-effects endpoint to make a seamless loop.

If you change a scene's length, update `durationInFrames` in `src/Root.tsx` to match. The comment there shows how it is worked out.

## Accessibility

Accessibility is a requirement, not an extra:

- Every page is scanned against WCAG 2.2 A and AA in CI.
- Everything works with a keyboard, and focus is always visible.
- Every control has at least a 44px tap area on phones.
- Motion respects `prefers-reduced-motion`.
- The site works with browser storage blocked.

Found a barrier? Please [open an issue](https://github.com/saroj-shahi/design-engineer-roadmap/issues/new/choose).

## Contributing

Fixes to content, accessibility and bugs are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) before you start. For a big change, open an issue first so we can agree on the direction.

To report a security issue, see [SECURITY.md](SECURITY.md).

## License

The code is released under the [MIT License](LICENSE).

## Credits

- Figures and sources come from "The 2026 Product Design Evolution" research brief. See the [Sources page](https://design-engineer-roadmap.vercel.app/#/sources).
- Topic outlines follow [roadmap.sh](https://roadmap.sh). Check its terms before reusing that content.
- Fonts: [Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque), [DM Sans](https://fonts.google.com/specimen/DM+Sans) and [DM Mono](https://fonts.google.com/specimen/DM+Mono), all under the SIL Open Font License.
- Product names and logos in the tooling pipeline belong to their owners and are shown only to identify those products.

## Support

If this guide helped you, you can [buy me a coffee](https://buymeacoffee.com/sarojshahi) or star the repo.

Made by [Saroj Shahi](https://sarojshahi.com).
