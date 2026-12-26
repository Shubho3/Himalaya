# Smooth UI Animation Guidelines

This guide defines the motion language, performance rules, and implementation patterns for Himalaya.

## 1. Core Principles

- **Calm & purposeful:** Motion clarifies hierarchy and confirms interaction — never decorative noise.
- **One coherent physics:** Reuse curves, durations, and springs from `src/components/motion/presets.ts` (mirrored in `src/styles/tokens.css`).
- **Compositor-first (60fps):** Animate `transform`, `opacity`, and `clip-path`. Keep layout properties (`width`, `height`, `top`, `left`, `margin`, `padding`) static.
- **Accessible by default:** Every animation respects `prefers-reduced-motion: reduce`.

## 2. Shared Tokens & Timing Budget

| Role | Token / Preset | Value | Typical Use |
| --- | --- | --- | --- |
| Primary ease | `MOTION_EASE.outQuint` / `--ease-out-quint` | `[0.22, 1, 0.36, 1]` | Entrances, reveals, slide-ins |
| Symmetric ease | `MOTION_EASE.inOutCubic` / `--ease-in-out-cubic` | `[0.65, 0, 0.35, 1]` | Drawers, crossfades, state flips |
| Micro feedback | `MOTION_DURATION.fast` / `--duration-fast` | `180ms` | Hover, press, focus, button tap |
| UI transition | `MOTION_DURATION.base` / `--duration-base` | `320ms` | Menus, accordions, tabs, tooltips |
| Section reveal | `MOTION_DURATION.slow` / `--duration-slow` | `640ms` | Cards, grid items |
| Hero entrance | `MOTION_DURATION.enter` / `--duration-enter` | `720ms` | Above-the-fold display typography |
| Snappy spring | `MOTION_SPRING.snappy` | `420 / 34 / 0.8` | Toggles, pills, active indicators |
| Gentle spring | `MOTION_SPRING.gentle` | `260 / 30 / 1` | Panels, shared `layoutId` motion |

**Stagger budget:** Keep stagger steps between `0.05s` and `0.12s` (`STAGGER_STEP`), and cap total group delay so the last visible item settles within **~0.9s**.

## 3. When to Use CSS vs Motion vs Lenis

| Interaction | Use | Why |
| --- | --- | --- |
| Hover, focus, active press, color/border fade | **CSS Modules** | Zero client JS, instant response |
| Above-the-fold entrance & below-the-fold reveal | **`Reveal` / `StaggerGroup`** | Coordinated timing + reduced motion |
| Scroll-linked parallax / progress indicator | **`ParallaxFrame` / `useScroll` + `useTransform`** | Bound directly to Motion values |
| Conditional mount/unmount (modal, drawer, toast) | **`AnimatePresence`** | Smooth exit choreography |
| Shared element highlight (tab indicator) | **`layoutId` inside `LayoutGroup`** | Smooth FLIP transitions |
| Page-wide wheel inertia | **`SmoothScrollProvider` (Lenis)** | Already mounted once in `layout.tsx` |

## 4. Lenis + Motion Single Frame Loop

`src/components/motion/SmoothScrollProvider.tsx` runs Lenis with `autoRaf: false` and drives it from Motion's `frame.setup`:

```tsx
useEffect(() => {
  const update = (data: FrameData) => {
    lenisRef.current?.lenis?.raf(data.timestamp);
  };
  frame.setup(update, true);
  return () => cancelFrame(update);
}, []);
```

Why `frame.setup` (and not `frame.update`):
- Motion runs each frame in order: `setup` → `read` → `update` → `render`.
- Running Lenis in `setup` updates scroll position *before* Motion's `read` step, eliminating 1-frame lag on main-thread `useScroll` animations.

### Lenis Rules
- Import CSS once: `import "lenis/dist/lenis.css"`.
- Lock scroll when opening a modal/drawer via `useLenis()` (`lenis?.stop()` / `lenis?.start()`).
- Add `data-lenis-prevent` on nested scrollable panels (dropdowns, code blocks, drawers) so wheel events stay inside them.
- Avoid CSS `scroll-snap-type` (conflicts with Lenis); use `lenis/snap` if snapping is ever needed.
- On client route changes, `SmoothScrollProvider` calls `lenis.scrollTo(0, { immediate: true })` so navigation lands cleanly at the top.

## 5. Dual-Layer Reduced Motion Policy

1. **Global MotionConfig:** `<MotionConfig reducedMotion="user">` in `MotionProvider.tsx` automatically disables transform/layout animations while preserving gentle opacity fades.
2. **Explicit `useReducedMotion()`:** Because `MotionConfig` does not automatically disable custom `useScroll`/`useTransform` parallax, SVG `pathLength`, or custom durations, bespoke motion components (like `ParallaxFrame`, `Reveal`, and `StaggerItem`) check `useReducedMotion()` directly.
3. **Global CSS Guard:** `src/styles/utilities.css` collapses CSS animation/transition durations under `@media (prefers-reduced-motion: reduce)`.
4. **Lenis 1.3.26+:** Automatically disables smoothing and jumps instantly on `scrollTo()` when reduced motion is enabled.

## 6. Available Primitives (`src/components/motion`)

- `Reveal` — single element fade + vertical rise (`immediate` for hero, `whileInView` below fold).
- `StaggerGroup` + `StaggerItem` — coordinated grid/list reveals with `viewport={{ once: true, amount: "some" }}`.
- `ParallaxFrame` — clipped overflow wrapper translating children via `useScroll` + `useTransform` (no layout shift).

## 7. Do / Don't Quick Checklist

- **DO** keep hero elements visible immediately on mount (`immediate`), never gated behind `whileInView`.
- **DO** use `viewport={{ once: true, amount: "some" }}` so tall sections never stay permanently invisible on short mobile screens.
- **DO** keep `willChange: "transform"` only on actively scrubbed elements like `ParallaxFrame`.
- **DON'T** use `transition: all`.
- **DON'T** animate `filter: blur(...)` over large containers (expensive repaint on Safari/mobile).
- **DON'T** nest `<ReactLenis>` or `<MotionConfig>` inside individual pages.
- **DON'T** fake App Router exit transitions with a pathname-keyed `AnimatePresence` (Next.js App Router swaps trees without retaining exiting route state). Prefer React/Next View Transitions when cross-page transitions are needed.

## 8. 60fps QA Checklist (Before Launch)

- [ ] Test Chrome DevTools → Rendering → *Emulate `prefers-reduced-motion: reduce`*.
- [ ] Verify no section stays stuck at `opacity: 0` on 375×667 mobile viewport.
- [ ] Scroll fast while clicking a nav link — confirm destination starts cleanly at `y = 0`.
- [ ] Open Chrome Performance panel during scroll — confirm zero sustained frame drops or forced reflows.
- [ ] Verify keyboard `Tab` focus rings remain visible and skip link works on first `Tab`.
