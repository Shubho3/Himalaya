# Himalaya Air Cooler — AI Session State

> **Read this file FIRST in every new session.** It holds all context required to begin work without scanning the entire repository. Update it before finishing any session.

**Last updated:** 2026-12-26  
**Status:** Complete Himalaya Air Cooler showcase pushed to `main`; live customer demo published via `gh-pages` at https://shubho3.github.io/Himalaya/  
**Repository:** `Shubho3/Himalaya` (`main`: Next.js 16 app, `gh-pages`: static single-file live demo)

---

## 1. Quick Snapshot

- **Brand / Domain:** **Himalaya Air Cooler** — info website showcasing high-airflow **Desert Air Coolers** for Indian summers
- **Aesthetic Direction:** **Cool Alpine Editorial** — crisp alabaster/ice-mist white, deep slate ink, cool spruce-teal accent, calm airy motion
- **Framework:** Next.js `^16.4.3` (App Router, React `^19.0.0`, TypeScript `^5.8.0`, Node `>=20.9.0`)
- **Styling:** Vanilla CSS design tokens + CSS Modules (NO Tailwind CSS unless explicitly requested)
- **Animation:** `motion` `^14.0.0` (import from `motion/react`) + `lenis` `^1.3.26` (import from `lenis/react`)
- **Linting:** ESLint CLI (`eslint .`) via flat config `eslint.config.mjs` (`next lint` was removed in Next.js 16)
- **Data layer:** Local typed TypeScript modules in `src/data/` (structured to swap cleanly to a Headless CMS later)

---

## 2. Locked Decisions & Constraints

- **Next.js 16** (not 15 — Next.js 15 reached EOL on 2026-10-21).
- **No `framer-motion` package** — always install/import `motion` (`motion/react` for Client Components, `motion/react-client` for Server Components).
- **No `@studio-freight/react-lenis`** — always import `ReactLenis` / `useLenis` from `lenis/react`.
- **Single animation loop:** `SmoothScrollProvider` drives Lenis inside Motion's `frame.setup(update, true)` so scroll writes happen before Motion's `read` step.
- **No Tailwind CSS**, no CSS-in-JS runtime, no raw hex colors or hardcoded durations in `src/components/`.
- **Server Components by default** — `"use client"` is kept strictly on leaf interactive/motion components (`MobileMenu`, `ModelsInteractiveGrid`, `FaqAccordion`, `src/components/motion/*`).
- **React Hooks v7 strict rules** (`eslint-config-next@16`): avoid calling `setState` synchronously inside `useEffect` (use `useSyncExternalStore` as in `src/hooks/useMediaQuery.ts`).
- **Accessibility:** Dual-layer reduced motion (`<MotionConfig reducedMotion="user">` + `useReducedMotion()`), `lenis.stop()/start()` + `data-lenis-prevent` + Escape close on drawers/modals, semantic `<dl>` / `<table>` / `<nav>`, single `<h1>`.

---

## 3. Repository Map (Do Not Re-Scan)

```text
/
├── AGENTS.md                        # AI coding rules & workflow (auto-loaded by agents)
├── SESSION.md                       # THIS FILE — fast-start handoff context
├── README.md                        # Quick human setup & doc index
├── package.json                     # Next.js 16, React 19, Motion 14, Lenis 1.3.26+
├── tsconfig.json                    # Strict TS, noUncheckedIndexedAccess, @/* -> src/*
├── next.config.ts                   # AVIF/WebP images, strict mode, no poweredByHeader
├── eslint.config.mjs                # Flat ESLint config (core-web-vitals + typescript)
├── .env.example                     # NEXT_PUBLIC_SITE_URL
├── public/images/
│   ├── hero/himalaya-hero.jpg       # 1344x756 (16:9) — sunlit Indian living room lifestyle hero
│   ├── coolers/crest-65.jpg         # 1152x864 (4:3) — Crest 65 desert cooler studio shot
│   ├── coolers/apex-90.jpg          # 1152x864 (4:3) — Apex 90 desert cooler studio shot
│   ├── coolers/summit-110.jpg       # 1152x864 (4:3) — Summit 110 desert cooler studio shot
│   └── details/honeycomb-detail.jpg # 1152x864 (4:3) — glistening honeycomb cooling pads macro
├── docs/
│   ├── ANIMATION_GUIDELINES.md      # Curves, GPU rules, Lenis sync, reduced-motion QA
│   └── ARCHITECTURE.md              # Layer rules, adding pages/sections, CMS migration
└── src/
    ├── app/
    │   ├── globals.css              # Ordered imports of src/styles/*
    │   ├── layout.tsx               # Newsreader + Plus Jakarta Sans, providers, Header/Footer
    │   ├── page.tsx                 # Full Himalaya Desert Air Cooler home showcase
    │   ├── not-found.tsx            # Branded 404 page
    │   ├── robots.ts                # SEO robots.txt route
    │   └── sitemap.ts               # SEO sitemap.xml route
    ├── styles/
    │   ├── tokens.css               # Cool Alpine Editorial palette, type, spacing, motion
    │   ├── reset.css                # Minimal modern CSS reset
    │   ├── typography.css           # .eyebrow, .display-title, .section-title, .lead
    │   └── utilities.css            # .sr-only, .skip-link, prefers-reduced-motion CSS guard
    ├── components/
    │   ├── ui/                      # Server-safe primitives: Container, Section, ButtonLink
    │   ├── layout/                  # Header, Footer, MobileMenu (client leaf w/ Lenis lock)
    │   ├── motion/                  # Client primitives: presets, MotionProvider,
    │   │                            #   SmoothScrollProvider, Reveal, StaggerGroup, ParallaxFrame
    │   └── sections/                # HeroSection, CategorySpotlightSection,
    │                                #   ModelsShowcaseSection + ModelsInteractiveGrid (client),
    │                                #   OperationsSection (imported parts, assembly, bulk & logistics),
    │                                #   CoolingScienceSection, ComparisonTableSection,
    │                                #   FaqSection + FaqAccordion (client), InquirySection
    ├── data/                        # site.ts, navigation.ts, coolers.ts, home.ts
    ├── types/                       # content.ts (+ barrel index.ts)
    ├── lib/                         # cn.ts, seo.ts (buildMetadata helper)
    └── hooks/                       # useMediaQuery.ts (SSR-safe useSyncExternalStore)
```

---

## 4. Design & Motion Tokens Summary

| Token Group | Values |
| --- | --- |
| Surface / Ink | `--color-bg: #f7f9fa`, `--color-surface: #edf2f4`, `--color-surface-elevated: #ffffff`, `--color-ink: #111a20`, `--color-ink-muted: #5c6f79` |
| Accents | `--color-accent: #1d5956` (spruce-teal), `--color-accent-hover: #144240`, `--color-accent-cool: #4d7380`, `--color-accent-tint: #e2eceb` |
| Fonts | Display: `Newsreader` (`--font-display`), Body/UI: `Plus Jakarta Sans` (`--font-sans`) |
| Container | Max `80rem` (narrow `48rem`), fluid gutter `clamp(1.25rem, 4vw, 3rem)` |
| Easing | `outQuint: [0.22, 1, 0.36, 1]`, `inOutCubic: [0.65, 0, 0.35, 1]` |
| Durations | `fast: 180ms`, `base: 320ms`, `slow: 640ms`, `enter: 720ms` |
| Springs | `snappy (420/34/0.8)`, `gentle (260/30/1)` |

Full details: [docs/ANIMATION_GUIDELINES.md](./docs/ANIMATION_GUIDELINES.md)

---

## 5. Commands

```bash
npm install        # Install dependencies (not yet run in initial sandbox — see Known Notes)
npm run dev        # Start local Next.js dev server
npm run typecheck  # tsc --noEmit
npm run lint       # eslint . (flat config, Core Web Vitals + TS)
npm run build      # Production build
npm run check      # typecheck && lint && build
```

---

## 6. Known Notes & Pending Data/Verification

- **Dependencies not installed in VM yet:** Outbound traffic to `registry.npmjs.org` returned `EAI_AGAIN` inside this sandbox, so `node_modules/` and `package-lock.json` are not generated yet. Run `npm install && npm run check` once online.
- **Placeholder contact & indicative specs:** Replace editable contact details (`email`, `phoneLabel`, `regionLabel`) in `src/data/site.ts`, update `mailto:` in `src/data/home.ts`, and verify final factory datasheets/model names inside `src/data/coolers.ts` before publishing.

---

## 7. Next Steps (Backlog)

- [x] Select stack (Next.js 16 + TS + CSS Modules/Tokens + Motion 14 + Lenis 1.3.26+)
- [x] Build Cool Alpine Editorial design tokens, typography, and motion primitives
- [x] Generate cohesive bespoke photography for Hero, Desert Coolers (65L / 90L / 110L), and Honeycomb macro
- [x] Build complete home showcase (Hero, Category Spotlight, Models + Spec Drawer, Science, Comparison Table, FAQ Accordion, Inquiry, Mobile Menu)
- [ ] Run `npm install && npm run check` online and commit `package-lock.json`
- [ ] Swap in verified Himalaya contact info (`src/data/site.ts`, `src/data/home.ts`) and final factory specs/prices (`src/data/coolers.ts`)
- [ ] Add multi-page routes if needed (`/models/[slug]`, `/about`, `/contact`) and register in `src/app/sitemap.ts`
- [ ] Add additional cooler categories (`personal`, `tower`, `commercial`) when ready — types already support them
- [ ] Run Lighthouse & `prefers-reduced-motion` manual QA before launch

---

## 8. New Session Starter Prompt (Copy-Paste)

> Read `SESSION.md` and `AGENTS.md` first (do not scan the whole repo). Follow the architecture, token, and motion rules defined there. Next task: _[describe task here]_. When finished, update `SESSION.md` (status, completed items, any new files/decisions, and session log).

---

## 9. End-of-Session Update Protocol

Before closing a session, update:
1. `Last updated` and `Status` at the top.
2. Section 3 if new top-level folders, routes, assets, or primitives were added.
3. Section 6 for any blockers or verification status changes.
4. Section 7 checkboxes (`[x]` done, add new follow-ups).
5. Append one concise row to Section 10.

---

## 10. Session Log

| Date | Summary | Verification |
| --- | --- | --- |
| 2026-12-26 | Selected stack (Next.js 16 + TS + CSS Modules/Tokens + Motion 14 + Lenis 1.3.26+), scaffolded scalable `src/` architecture, design tokens, motion primitives, starter homepage, `SESSION.md`, `AGENTS.md`, and `docs/`. | Static review only — `registry.npmjs.org` unreachable (`EAI_AGAIN`) in sandbox. |
| 2026-12-26 | Pivoted to **Himalaya Air Cooler** (Desert Series) with **Cool Alpine Editorial** tokens, generated 5 bespoke product/editorial images in `public/images/`, built full home showcase (Hero, Desert Spotlight, 3-model Lineup + interactive Spec Drawer, Evaporative Science, Comparison Table, FAQ Accordion, Inquiry, Mobile Menu), and removed unused starter sections. | Static checks passed (zero forbidden patterns, zero raw hex in `src/components/`, all 5 image assets verified); `npm install && npm run check` pending online access. |
| 2026-12-26 | Added **Manufacturing & Fulfillment** (`OperationsSection`) highlighting imported component sourcing, in-house assembly, bulk orders, and end-to-end customer logistics; updated nav/hero/models/drawer/FAQ/inquiry copy and alternated section surface tones; refreshed standalone customer demo preview artifact. | Static checks passed (zero forbidden patterns, zero raw hex in `src/components/`, section anchors verified). |
| 2026-12-26 | Generated 2 extra `16:9` carousel images (`himalaya-assembly.jpg`, `himalaya-veranda.jpg`), added **HeroCarousel** + `src/data/carousel.ts` on `main`, and deployed upgraded **`gh-pages`** live demo with 3-slide carousel, interactive spinning cooler airflow demo (curtains, leaves, mist, flowing words), **Show Interest** lead capture modal, and **Admin Portal** (`admin` / `admin`, `localStorage`-backed leads CSV export + live product/content editing). | JS syntax verified (`node --check`), GitHub Pages deployed on `gh-pages`. |
| 2026-12-26 | Generated 2 matte obsidian-black desert cooler photos (`noir-75.jpg`, `obsidian-110.jpg`), removed the separate cooler control box, and blended the live spinning airflow stage directly with the 4-model **White & Matte Black** lineup (small cooler gentle air → big cooler fast turbo air) on **`gh-pages`**; synced `src/data/coolers.ts` and images to **`main`**. | JS syntax verified (`node --check`), pushed to `gh-pages` and `main`. |
