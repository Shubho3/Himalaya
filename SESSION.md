# Himalaya Air Cooler — AI Session State

> **Read this file FIRST in every new session.** It holds all context required to begin work without scanning the entire repository. Update it before finishing any session.

**Last updated:** 2026-12-28  
**Status:** v2 redesign (**Cool Indian Sign-Painting** + 14-tab browser-local `/admin`) built, verified, committed, and pushed on branch **`redesign`**, and deployed to **`/v2/`** on `gh-pages` at https://shubho3.github.io/Himalaya/v2/ (`main` and v1 at `/` left untouched).  
**Repository:** `Shubho3/Himalaya` (`main`: v1 showcase, `gh-pages`: v1 live demo, `redesign`: v2 static Next.js 16 app)

---

## 1. Quick Snapshot

- **Brand / Domain:** **Himalaya Air Cooler** — interactive desert air cooler showcase with room finder, cooling estimator, exploded build view, order truck, compare table, FAQ, and browser-local demo admin
- **Aesthetic Direction:** **Cool Indian Sign-Painting** (`--hot`, `--sky`, `--blue`, `--pink`, `--rose`, `--ink`), `Anek Latin` variable (`font-stretch: 75% 125%`) + `Anek Devanagari` 800
- **Framework:** Next.js `16.5.3` (App Router, React `19`, TypeScript `5.8`, Node `>=20.9.0`, `output: "export"`, `trailingSlash: true`, optional `NEXT_PUBLIC_BASE_PATH`)
- **Styling:** Vanilla CSS design tokens + CSS Modules (NO Tailwind CSS, NO CSS-in-JS)
- **Motion:** Native GPU CSS + SVG + Verlet ribbon `<canvas>` + `prefers-reduced-motion` via `useReducedMotion()` (`lenis` and `motion` removed on `redesign`)
- **Data layer:** No database, no Supabase, no login — demo-only `src/content/default.json` validated by **Zod v4** (`src/content/schema.ts`), with live browser-local overrides in `localStorage` (`himalaya-preview-content-v1` and `himalaya-preview-enquiries-v1`)
- **Testing:** Node 22 native test runner (`node --experimental-strip-types --test src/lib/__tests__/*.test.ts`)

---

## 2. Locked Decisions & Constraints (`redesign` Branch)

- **Branch isolation:** All v2 work lives on `redesign`; `main` and `gh-pages` remain untouched.
- **No DB / No Cloudflare / No login:** Static export only (`out/`), compatible with GitHub Pages via optional `NEXT_PUBLIC_BASE_PATH` (default `""`).
- **Footer Admin link stays visible** for easy demoing (`/admin`, `noindex`, disallowed in `robots.txt`).
- **Default content & photos:** Extracted verbatim from `himalaya-preview.html` into `src/content/default.json`, `src/fonts/`, and `public/images/site/photo-1..5.webp` via `scripts/extract-content.mjs`.
- **Live sync:** `SiteContentProvider` and `AdminDesk` both use `useSyncExternalStore` over `localStorage` (plus custom same-tab events) so edits and submitted enquiries sync live without violating React Hooks v7 rules.
- **No `lenis`, `motion`, or `framer-motion`:** Legacy v1 packages and files were removed on `redesign`.
- **CSS Modules & tokens only:** All brand colors, fonts, z-index layers, durations, and easings live in `src/styles/tokens.css`.
- **Accessibility:** Semantic landmarks, single `<h1>` per route (`/` and `/admin`), keyboard-accessible fan speed knob, `prefers-reduced-motion` support, contrast warnings in Admin → Colours.

---

## 3. Repository Map (Do Not Re-Scan)

```text
/
├── AGENTS.md                        # AI coding rules (note: references v1 motion/lenis rules)
├── SESSION.md                       # THIS FILE — fast-start handoff context
├── package.json                     # v2.0.0: Next 16, React 19, Zod 4 (no lenis/motion)
├── tsconfig.json                    # Strict TS, noUncheckedIndexedAccess, allowImportingTsExtensions
├── next.config.ts                   # output: "export", trailingSlash: true, optional basePath
├── eslint.config.mjs                # Flat ESLint config (core-web-vitals + typescript)
├── scripts/
│   └── extract-content.mjs          # Reusable font/photo/JSON extractor from preview HTML
├── public/images/site/
│   ├── photo-1.webp                 # Hero & Obsidian 110 (deduplicated)
│   ├── photo-2.webp                 # Cooler/pad asset
│   ├── photo-3.webp                 # Cooler asset
│   ├── photo-4.webp                 # Cooler asset
│   └── photo-5.webp                 # Cooler asset
└── src/
    ├── fonts/
    │   ├── anek-latin-variable.woff2
    │   └── anek-devanagari-800.woff2
    ├── content/
    │   ├── default.json             # Extracted v2 default site content & 4 models
    │   ├── schema.ts                # Zod v4 schema + inferred TypeScript types
    │   ├── load.ts                  # Validated server-side loader
    │   └── storage.ts               # localStorage read/write/merge/format helpers
    ├── app/
    │   ├── globals.css              # Ordered imports of src/styles/*
    │   ├── layout.tsx               # Anek fonts + initial CSS color vars
    │   ├── page.tsx                 # Public showcase wrapper (server loads default.json)
    │   ├── admin/page.tsx           # 14-tab browser-local admin route (noIndex: true)
    │   ├── not-found.tsx            # Branded 404 page
    │   ├── robots.ts                # force-static robots.txt (disallows /admin/)
    │   └── sitemap.ts               # force-static sitemap.xml
    ├── styles/
    │   ├── tokens.css               # Cool Indian Sign-Painting palette, fonts, motion, z-index
    │   ├── reset.css
    │   ├── typography.css
    │   └── utilities.css
    ├── hooks/
    │   └── useReducedMotion.ts      # SSR-safe useSyncExternalStore
    ├── lib/
    │   ├── cn.ts
    │   ├── paths.ts                 # BASE_PATH + resolveAssetSrc + isValidPhotoSrc
    │   ├── seo.ts                   # buildMetadata helper
    │   ├── recommend.ts             # Room cooler recommendation math
    │   ├── cooling.ts               # Stull wet-bulb + evaporative cooling estimator
    │   ├── cost.ts                  # Daily electricity running cost calculator
    │   ├── contrast.ts              # WCAG luminance, ratio, contrast warnings
    │   └── __tests__/
    │       └── calculations.test.ts # 5 unit tests (Node 22 test runner)
    └── components/
        ├── providers/
        │   └── SiteContentProvider.tsx
        ├── layout/
        │   ├── Header.tsx / .module.css
        │   └── Footer.tsx / .module.css  # Includes /admin link
        ├── sections/
        │   ├── HomeShowcase.tsx          # Orders/hides sections from content.layout
        │   ├── HeroSection.tsx / .module.css
        │   ├── LineupSection.tsx / .module.css
        │   ├── RoomSection.tsx / .module.css
        │   ├── ClimateSection.tsx / .module.css
        │   ├── BuildSection.tsx / .module.css
        │   ├── OrderSection.tsx / .module.css
        │   ├── CompareSection.tsx / .module.css
        │   └── FaqSection.tsx / .module.css
        └── admin/
            ├── adminConfig.ts       # 14-tab schema + 3 palette presets
            ├── adminHelpers.ts      # Path get/set, CSV export, WebP photo resize
            └── AdminDesk.tsx / .module.css
```

---

## 4. Design Tokens Summary

| Token Group | Values |
| --- | --- |
| Brand Palette (live-editable in `/admin`) | `--hot: #ffd98a`, `--sky: #c2e4f3`, `--blue: #4a6bb0`, `--ink: #293759`, `--pink: #c4477a`, `--rose: #f5d3de`, `--white: #ffffff` |
| Fonts | Display & Body: `Anek Latin` variable (`75% 125%` stretch), Hindi script: `Anek Devanagari` 800 |
| Layout | `--max-width: 1240px`, `--header-height: 68px`, `--gutter: max(5vw, 18px)` |
| Motion | `--ease-spring`, `--ease-out`, `--ease-drive`, durations `120ms`–`800ms` |

---

## 5. Commands

```bash
npm install                                    # Install dependencies
npm run dev                                    # Local Next.js dev server
npm run typecheck                              # tsc --noEmit
npm run lint                                   # eslint .
npm run test                                   # Node 22 unit tests (5 tests)
npm run build                                  # Static export to out/ (root path)
NEXT_PUBLIC_BASE_PATH=/Himalaya npm run build  # Static export for GitHub Pages subpath
npm run check                                  # typecheck && lint && test && build
```

---

## 6. Known Notes & Verification

- **`npm run check` passes cleanly** (0 TypeScript errors, 0 ESLint errors/warnings, 5/5 unit tests passing, static export to `out/` with routes `/`, `/admin`, `/_not-found`, `/robots.txt`, `/sitemap.xml`).
- **GitHub Pages `basePath` build verified:** `NEXT_PUBLIC_BASE_PATH=/Himalaya npm run build` emits `/Himalaya/_next/` URLs cleanly; default root build restored afterward.
- **Demo-only storage:** Changes in `/admin` and submitted enquiries live in the visitor's browser `localStorage` only. Use `/admin` → **Backup and reset** to export a JSON backup or restore original defaults.
- **Benign Node warning in tests:** Node 22 logs `ExperimentalWarning` and `MODULE_TYPELESS_PACKAGE_JSON` during `npm run test`; `"type": "module"` was intentionally omitted to avoid disrupting Next/ESLint config loading.
- **Manual browser QA recommended:** Visually check hero ribbon physics, draggable knob, room plan SVG, weather pad slider, truck drop animation, and all 14 `/admin` tabs in a browser before publishing.

---

## 7. Next Steps (Backlog)

- [x] Create separate `redesign` branch (leaving `main` and `gh-pages` untouched)
- [x] Extract Anek fonts, 5 deduplicated WebP photos, and `src/content/default.json` from `himalaya-preview.html`
- [x] Configure static export (`output: "export"`, `trailingSlash: true`, optional `NEXT_PUBLIC_BASE_PATH`)
- [x] Remove `lenis`, `motion`, and unused v1 source files/images on `redesign`
- [x] Implement v2 styles, calculation helpers + unit tests, Zod schema, and all 8 interactive sections
- [x] Port full 14-tab browser-local admin to `/admin` (with footer link visible, `noindex`, CSV export, photo resize, contrast check, backup/reset)
- [x] Verify `npm run check` and `NEXT_PUBLIC_BASE_PATH=/Himalaya npm run build`
- [ ] Run manual visual/interactive QA in a real browser (`npm run dev`)
- [ ] Update `AGENTS.md` and `docs/` to reflect v2 (no Lenis/Motion) when merging `redesign`
- [ ] Commit `redesign` changes and deploy to a preview/Pages branch when ready

---

## 8. Session Log

| Date | Summary | Verification |
| --- | --- | --- |
| 2026-12-26 | Selected stack (Next.js 16 + TS + CSS Modules/Tokens + Motion 14 + Lenis 1.3.26+), scaffolded scalable `src/` architecture, design tokens, motion primitives, starter homepage, `SESSION.md`, `AGENTS.md`, and `docs/`. | Static review only — `registry.npmjs.org` unreachable (`EAI_AGAIN`) in sandbox. |
| 2026-12-26 | Pivoted to **Himalaya Air Cooler** (Desert Series) with **Cool Alpine Editorial** tokens, generated 5 bespoke product/editorial images in `public/images/`, built full home showcase. | Static checks passed; `npm install && npm run check` pending online access. |
| 2026-12-26 | Added **Manufacturing & Fulfillment** (`OperationsSection`) and refreshed standalone customer demo preview artifact. | Static checks passed. |
| 2026-12-26 | Added `HeroCarousel` on `main` and deployed upgraded `gh-pages` live demo with lead capture & local admin portal. | `node --check` passed; pushed to `gh-pages`. |
| 2026-12-26 | Generated matte obsidian-black cooler photos (`noir-75.jpg`, `obsidian-110.jpg`), blended 4-model lineup with live airflow stage on `gh-pages`, synced to `main`. | `node --check` passed; pushed to `gh-pages` and `main`. |
| 2026-12-28 | Implemented **v2 redesign** on new branch **`redesign`** (`main` & `gh-pages` untouched): extracted Anek fonts, 5 WebP photos, and `src/content/default.json`; configured static export with optional `NEXT_PUBLIC_BASE_PATH`; removed `lenis`, `motion`, and legacy v1 files; built Zod v4 schema, pure calculation libs + unit tests, all 8 interactive sections, and full 14-tab browser-local `/admin` (with `noindex`, Excel CSV export, WebP upload resize, contrast checks, undo, JSON backup/reset). Fixed `allowImportingTsExtensions`, `OrderSection` purity/ref lint errors, and `AdminDesk` `useCallback` warning. | `npm run check` passed (0 TS errors, 0 ESLint errors/warnings, 5/5 tests pass, static export built); `NEXT_PUBLIC_BASE_PATH=/Himalaya` build verified; `out/index.html` and `out/admin/index.html` each have 1 `<h1>`, `admin` has `noindex` and `robots.txt` disallows `/admin/`. |
| 2026-12-28 | Ran live preview at `http://localhost:3000`: fixed `OrderSection.tsx` floating-point SSR/client hydration mismatch (`.toFixed(2)` on radian wheel/flower SVG coords) and `Header.module.css` nav wrapping (`white-space: nowrap`, fluid gap, `980px` breakpoint). Rebuilt with `NEXT_PUBLIC_BASE_PATH=/Himalaya/v2` and `NEXT_PUBLIC_SITE_URL=https://shubho3.github.io/Himalaya/v2/`, committed & pushed `redesign`, and deployed `out/` to `v2/` on `gh-pages` (keeping v1 live at `/`). | Browser verified 0 console errors / single-line nav / all images & sections; `typecheck`, `lint`, `test` (5/5), and `/Himalaya/v2` static export passed; pushed `redesign` and `gh-pages`. |
