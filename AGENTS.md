# AGENTS.md — AI Engineering Guidelines for Himalaya

Every AI coding session working in this repository MUST follow these rules.

## 1. Session Workflow

1. **Start fast:** Read `SESSION.md` first. Do NOT scan the entire repository unless a task explicitly requires cross-cutting inspection.
2. **Read targeted docs only when relevant:**
   - UI animation, scroll, transitions, or Lenis work -> read `docs/ANIMATION_GUIDELINES.md`.
   - New routes, sections, components, or data/CMS work -> read `docs/ARCHITECTURE.md`.
3. **End cleanly:** Before replying with final results, update `SESSION.md` (status, backlog checkboxes, new decisions/files, and one row in Session Log).

## 2. Architecture & Component Rules

- **Server Components by default.** Only add `"use client"` to leaf components that use hooks, browser APIs, event handlers, or `motion/react` client features.
- **Keep layers separated:**
  - `src/types/` — shared TypeScript interfaces
  - `src/data/` — typed content only (no JSX, no components)
  - `src/lib/` — pure helpers (`cn.ts`, `seo.ts`)
  - `src/hooks/` — reusable client hooks (React Hooks v7 compliant)
  - `src/components/ui/` — domain-agnostic primitives (`Container`, `Section`, `ButtonLink`)
  - `src/components/motion/` — reusable animation primitives (`Reveal`, `StaggerGroup`, `ParallaxFrame`)
  - `src/components/layout/` — persistent chrome (`Header`, `Footer`)
  - `src/components/sections/` — page sections composed from `ui/` + `motion/`
  - `src/app/` — thin route wrappers that call `buildMetadata()` and compose `sections/`
- **Never duplicate logic.** Reuse existing primitives before creating new ones.
- **Use `@/*` imports** for cross-folder references instead of deep relative paths (`../../../`).

## 3. Styling Rules

- Use **CSS Modules** (`Component.module.css`) paired with design tokens from `src/styles/tokens.css`.
- **Do NOT install Tailwind CSS** or CSS-in-JS libraries unless the user explicitly approves.
- **Do NOT hard-code** hex colors, font families, z-index numbers, spacing scales, durations, or cubic-bezier curves in component CSS. Reference `var(--color-*)`, `var(--space-*)`, `var(--duration-*)`, `var(--ease-*)`.
- Avoid `transition: all`. Always list explicit compositor-friendly properties (`transform`, `opacity`, `color`, `background-color`, `border-color`).
- Keep mobile and tablet layouts fluid using `clamp()`, CSS Grid/Flexbox, and minimal breakpoints.

## 4. Animation Rules (Summary)

- Always import from `motion/react` (client) or `motion/react-client` (server) — NEVER `framer-motion`.
- Always import Lenis from `lenis/react` — NEVER `@studio-freight/react-lenis`.
- Animate **only GPU-composited properties**: `transform`, `opacity`, and `clip-path`. Never animate `width`, `height`, `top`, `left`, `margin`, `padding`, or heavy `filter: blur()`.
- Always use shared presets from `src/components/motion/presets.ts`.
- Above-the-fold hero reveals use `immediate` (mount animate). Below-the-fold reveals use `whileInView` with `viewport={{ once: true, amount: "some" }}`.
- Always respect `prefers-reduced-motion` (`useReducedMotion()` for transforms, parallax, SVG strokes, and bespoke JS effects).
- When locking scroll for modals/drawers, call `lenis.stop()` and restore with `lenis.start()`; add `data-lenis-prevent` to nested scrollable containers.

## 5. TypeScript, Quality & React Hooks v7

- `strict: true` and `noUncheckedIndexedAccess: true` are enabled. Never use `any` or suppress errors with `@ts-ignore`.
- Next.js 16 uses `eslint-plugin-react-hooks` v7 strict rules (`react-hooks/set-state-in-effect`). Do NOT call `setState` synchronously inside `useEffect`; prefer `useSyncExternalStore` or event-driven updates.
- Every page in `src/app/` must export `metadata` (or `generateMetadata`) via `buildMetadata()` from `src/lib/seo.ts` and render exactly **one `<h1>`**.
- Use semantic HTML (`<header>`, `<main>`, `<nav>`, `<section>`, `<footer>`), meaningful `aria-label`s, unique `id`s on interactive controls, and `next/image` with explicit dimensions/`sizes` and `alt` text for real photography.

## 6. Verification Before Completing Work

Run (when dependencies are installed):
```bash
npm run typecheck && npm run lint && npm run build
```
Report honestly if any check could not run or failed. Do not mark broken or unverified code as done.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
