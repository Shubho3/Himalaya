# Himalaya Air Cooler

An informational showcase website for **Himalaya Desert Air Coolers**, built with **Next.js 16 (App Router + TypeScript)**, **CSS Modules + Design Tokens**, **Motion**, and **Lenis**.

## Key Docs

- **[SESSION.md](./SESSION.md)** — Fast-start handoff file so any new AI session can start immediately without reading the entire repository.
- **[AGENTS.md](./AGENTS.md)** — Repository-wide AI coding, styling, accessibility, and verification rules.
- **[docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)** — Scalable folder layering, adding pages/sections, and future CMS migration path.
- **[docs/ANIMATION_GUIDELINES.md](./docs/ANIMATION_GUIDELINES.md)** — Easing/spring tokens, GPU-only rules, Lenis + Motion frame sync, and reduced-motion QA.

## Local Setup

Requires **Node.js `>=20.9.0`**.

```bash
cp .env.example .env.local
npm install
npm run dev
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run typecheck` | Run TypeScript strict type checking (`tsc --noEmit`) |
| `npm run lint` | Run ESLint flat config (`eslint .`) |
| `npm run build` | Build production bundle |
| `npm run check` | Run `typecheck`, `lint`, and `build` |
