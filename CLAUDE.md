# Design Engineer Field Guide

A static, six-page field guide (plus a Sources page linked from the footer) for designers upskilling into code or moving into **Design Engineer**, **Meta-Designer**, and **AX Designer** roles (**Design Engineer Field Guide**). React 18 + TypeScript + Vite 5 + Tailwind v4. No backend, no router library. End-to-end tests run on Playwright.

See **[AGENTS.md](AGENTS.md)** for full cross-agent instructions and **[DESIGN.md](DESIGN.md)** for the complete Plum Dusk design system, color tokens, typography rules, and Visual QA checklist.

## Commands

- `npm run dev`: dev server. For previews use the `dev` config in `.claude/launch.json` (port 5173, strict).
- `npm run typecheck`: `tsc -b`. Run after every change; `noUnusedLocals`/`noUnusedParameters` are on, so dead imports fail.
- `npm run build`: typecheck + production build to `dist/`.
- `npm run icons`: re-renders `public/og-image.png` (1200×630, from `scripts/og/og-image.html`) and the app icons (`apple-touch-icon.png`, `icon-192/512.png`, `icon-maskable-512.png`, `favicon.ico`) from `public/favicon.svg`. Bump the `?v=` on the `og:image` URLs in `index.html` when the image changes so social caches refresh.
- `npm run pdfs`: re-renders the printable plan PDFs in `public/plans/` (one per plan, listed in `src/data/planPdfs.ts`) from `src/data/research.ts` via `scripts/pdf/render.mjs`. Run it after changing any plan data so the downloads on the Plan page stay in sync.
- `npm run lint`: ESLint 9 flat config (`eslint.config.js`): JS + typescript-eslint recommended, react-hooks, react-refresh (warn) and jsx-a11y recommended. Must report zero errors; only react-refresh warnings are expected.
- `npm run format` / `npm run format:check`: Prettier (`.prettierrc`, `printWidth: 160`, otherwise defaults). `.prettierignore` skips `public/`, `docs/`, `.claude/`, Markdown and the lockfile.
- `npm run check`: release gate: `lint`, `format:check`, `typecheck` and `build` in order.
- `npm run test:e2e`: Playwright suite in `tests/e2e/` against the production build, at desktop (1280×800) and phone (Pixel 7). Covers every route (title, one h1, no console errors, no sideways scroll, no cropped text or square corners in rounded cards), a WCAG 2.2 A/AA axe scan per route, pointer and focus visibility, and the main flows (nav, search, roles, checklist, plan, glossary). First run: `npx playwright install chromium`.

## Layout

- `index.html`, `public/site.webmanifest`, `public/favicon.svg`, `public/404.html`: SEO metadata, Open Graph, Twitter/X, JSON-LD `@graph` (`WebSite` + `LearningResource`), dark Design × Code SVG favicon.
- `src/App.tsx`: shell. Picks the page from the hash route, syncs `document.title` (`Page | Design Engineer Field Guide`) and `<meta name="description">`, skip link, error boundary, `Alt+G` grid overlay.
- `src/pages/*`: thin page composers (`Home`, `Jobs`, `Roles`, `Plan`, `Ready`, `Library`, `Sources`). `Sources` sets `nav: false` in `pages`, so it is reached from the footer and search, not the top nav.
- `src/sections/*`: content blocks (`Hero`, `Roadmap`, `RoadmapTopics`, `Readiness`, `Comparison`, `SkillsExplorer`, `ToolingPipeline`, `Footer`).
- `src/components/ui.tsx`: shared primitives and hooks (`Section`, `SectionHeader`, `SubHead`, `Tabs`/`TabPanel`/`useTabList`, `Disclosure`, `CheckRow`, `TopicCheckbox`, `Tag`, `BasisBadge`, `ContextBar`, `Meter`, `NextPage`, `TextLink`, `ActionLink`, `CopyLink`, `Hint`, the `cardLink` card recipe, hash router, persisted state). Check here before writing a new primitive. Links follow DESIGN.md §4a; small controls get a 44px tap area from `min-h-11` or the `hit` utility in `index.css`.
- `src/components/icons.tsx` & `src/components/BrandLogo.tsx`: 24×24 Swiss geometric glyphs (including metric/basis icons and `user`/`users` role icons) and 25 monochrome `currentColor` app/brand marks.
- `src/components/*`: interactive diagrams & widgets (`Nav` with `BrandMark`, `QuickFind` (⌘K search), `HeroStage`, `MarketShiftChart`, `ArchetypeVenn`, `HandoffFlow`, `AdoptionDumbbell`, `ProtocolArchitecture`, `PlanRoadmapBase`, `RoadmapMap`).
- `src/data/research.ts`: single source of truth for all research brief figures, roles, plans, checklists, tooling, and glossary.
- `src/data/roadmaps.ts`: structured `roadmap.sh` curricula (8 tracks + companion skill tracks).
- `video/`: the launch video, a separate Remotion project (own `package.json`, lint and Prettier; root checks skip it). `npm run video` opens Studio, `npm run video:capture` re-records the site footage (needs `vite preview` on port 4173), `npm run video:render` renders it. Narration and music come from the ElevenLabs CLI via `video/scripts/`. Details in README "Launch video".
- `src/index.css`: design tokens, Tailwind `@theme` tokens and scales (components are styled with utilities in JSX; no custom component classes), typography wrapping (`balance`/`pretty`), and animations.

## Content rules

- `src/data/research.ts` is the single source of truth, drawn from "The 2026 Product Design Evolution" research brief. **Never invent figures, stats, or sources.** Every number must trace to that brief; change data there, not in JSX.
- **Glossary exception:** `glossary` entries may also draw on well-established outside standards and common design knowledge (e.g., WCAG contrast ratios and levels, Hick's and Fitts's laws, IC levels). Keep them accurate to the original source, and hedge where practice varies (e.g., "varies by company"). This exception covers definitions only. Market stats, metrics and claims elsewhere on the site still need the brief.
- Each `Metric` carries a `basis` (`survey | analytics | projection | case | commentary`); keep it honest and render it with `BasisBadge`. Use `commentary` for figures reported second-hand in blogs or articles rather than a primary dataset.
- Copy is plain and direct, and must not slight designers or developers: frame the role as a bridge, not one side catching up to the other.
- Track A serves **both** working designers upskilling in their current role and those preparing for a new hybrid role — never assume every reader is job-hunting.

## Routing and state

- Hash router in `ui.tsx` (`useRoute`, `pageHref`, `parseRoute`) so it works on any static host. Routes look like `#/roles/de`, `#/plan/a/meta/m4`, `#/ready/b`, `#/library/roadmaps/frontend`.
- URL sub-parts write reader choices (track `a|b`, Track A option `pde|meta`) into storage. Keep the `legacy` anchor table working.
- Adding a page means: add it to `Page` and `pages` in `ui.tsx`, render it in `App.tsx`, and add its title/description in `titleFor`/`descriptionFor`; it appears in `Nav` automatically.
- Use `navigate(hash, { replace: true })` to reflect a view choice in the URL without adding history.
- Persisted state uses `localStorage` keys prefixed `de-guide:` via `usePersistentSet` and helpers in `ui.tsx`. Always wrap storage access in `try/catch`; the page must work with storage blocked.

## Design system & accessibility (summary — full spec in DESIGN.md)

- "Plum Dusk": **one dark theme only** (no light theme, no toggle), one rose accent (`--accent`), soft radii (`--radius`, `--radius-s`, `--radius-xs`), quiet shadows (`--sh-1`, `--sh-2`), 12-column grid (`.wrap` + `.grid-12`). Fonts: Bricolage Grotesque / DM Sans / DM Mono.
- Use semantic tokens via Tailwind; never hard-code colors. Use `bg-inverse text-on-inverse` (never `bg-edge text-card`) for raised header bands and active tabs.
- Tokens live once, in the `:root` block of `index.css`.
- Motion goes inside `@media (prefers-reduced-motion: no-preference)`.
- Accessibility is a requirement: keyboard-reachable everything, native `<button>`/`<a>`, ARIA tabs via `useTabList`, `aria-hidden="true"` + `focusable="false"` on decorative SVGs, visible `:focus-visible`, modifier-gated shortcuts (WCAG 2.1.4).

## Persona review agents

- `.claude/agents/persona-practicing-designer.md` (**Maya**, Track A — upskilling at work or evolving into a hybrid role)
- `.claude/agents/persona-beginner.md` (**Sam**, Track B — starting out and aiming for a first role)

## Verifying changes

Run `npm run format`, then `npm run check` (lint, format check, typecheck, build) and `npm run test:e2e`, then check the preview at desktop (`~1280px`) and mobile (`~375px`).

## Git

Commit messages: imperative, sentence case, no prefix (e.g., `Replace the side rail with a sticky top nav`). Never include AI agent attribution lines or `Co-Authored-By:` trailers. Never attribute work to an AI agent anywhere: not as commit author or committer, and not in commit messages, PR titles or bodies, comments, or footers. This applies on every surface, including the mobile app. Commit as the repository owner (set `git config user.name` and `user.email` to match the owner's earlier commits before the first commit).
