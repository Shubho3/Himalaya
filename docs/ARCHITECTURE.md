# Himalaya Architecture Guide

This document explains how the codebase scales cleanly from a starter showcase site into a multi-page production site (and optionally a Headless CMS).

## 1. Dependency Direction

Data flows strictly downward — never import upward across tiers:

```text
src/types/       → pure TypeScript contracts
src/lib/         → pure utilities (cn, buildMetadata)
src/data/        → typed content (matches src/types/)
src/hooks/       → SSR-safe client hooks
src/components/
  ├── ui/        → generic primitives (Container, Section, ButtonLink)
  ├── motion/    → reusable motion primitives & presets
  ├── layout/    → global Header & Footer
  └── sections/  → page sections composing ui + motion
src/app/         → thin routes binding src/data/ to src/components/sections/
```

## 2. How to Add a New Page (Recipe)

Suppose you want to add `/about`:

1. **Types:** Add `AboutPageData` in `src/types/content.ts` (and re-export from `src/types/index.ts`).
2. **Data:** Create `src/data/about.ts` exporting `aboutPageData: AboutPageData`.
3. **Navigation:** Add `{ label: "About", href: "/about" }` to `src/data/navigation.ts`.
4. **Sections:** Add any new reusable sections under `src/components/sections/` (with matching `.module.css`), exported from `src/components/sections/index.ts`.
5. **Route:** Create `src/app/about/page.tsx`:
   - Export `metadata = buildMetadata({ title, description, path: "/about" })`.
   - Render sections passing `aboutPageData.*`.
   - Keep exactly one `<h1>` on the page.
6. **Sitemap:** Add `/about` to `src/app/sitemap.ts`.
7. **Session log:** Record the new route in `SESSION.md`.

## 3. Scaling to Many Routes (Route Groups)

When the site grows beyond 5–6 pages, organize `src/app/` with Next.js route groups (URL paths stay clean):

```text
src/app/
├── (marketing)/     # /, /about, /story, /contact
├── (catalog)/       # /collections, /collections/[slug]
└── api/             # Route handlers (e.g., contact form submission)
```

## 4. Scaling from Local Data to a Headless CMS

Because pages never read JSX-coupled hardcoded strings, migrating to Sanity / Contentful / Strapi / MDX only touches the data layer:

1. Keep interfaces in `src/types/` unchanged.
2. Add `src/lib/cms/` with async fetch functions returning those exact types.
3. Convert `src/app/<route>/page.tsx` to `async` Server Components fetching from `src/lib/cms/`.
4. Leave `src/components/sections/`, `ui/`, and `motion/` untouched.

## 5. Assets & Performance

- Store local photography and graphics in `public/images/<section>/`.
- Render real images with `next/image`, explicit `width`/`height` (or `fill` inside an aspect-ratio container), accurate `sizes`, and descriptive `alt` text.
- Mark only the hero image with `priority`.
- Keep global CSS lightweight inside `src/styles/`. All component styles stay code-split via CSS Modules.
