# Contributing to Quantum Ladder

Thank you for your interest in contributing to **Quantum Ladder (量子阶梯)**! This guide summarizes the development workflow and engineering standards that keep the physics accurate, interactive scenes smooth, and pages accessible.

## Prerequisites

- **Node.js** `>= 22.23.4` (see `.nvmrc`; run `nvm use`)
- **pnpm** `10.x`

```bash
nvm use
pnpm install
pnpm dev
```

## Quality Gate

Before opening a pull request, make sure all checks pass:

```bash
pnpm test && pnpm check && pnpm build
```

When changing 3D scenes, interactive labs, or page layouts, verify both desktop and mobile viewports (you can run `pnpm screenshot` while `pnpm dev` is active).

---

## Engineering Standards

### 1. Physics Kernel & UI Separation

- Put all physics calculations (states, amplitudes, probabilities, evolution) as pure functions in `src/lib/physics/` with unit tests in Vitest (normalization, boundary cases, analytic identities, angle wrapping).
- UI and 3D scene components should consume physics kernel functions rather than duplicating formulas inline.
- When a physics state animates continuously (e.g., Larmor precession), keep UI readouts and sliders synchronized via DOM refs (updating only when the displayed integer value changes) to avoid 60fps React re-renders while preventing frozen readouts.

### 2. 3D Interactive Stages (Three.js / R3F)

- **Coordinate systems**: Keep physics math in a standard right-handed physics frame (e.g., Bloch sphere: $x$ right, $y$ inward, $z$ up). Map to Three.js coordinates explicitly inside the scene component and document the mapping at the top of the file.
- **Off-screen pause & demand rendering**: Every 3D stage must observe both `IntersectionObserver` and `document.visibilitychange`, driving `<Canvas frameloop>` across three states:
  - Off-screen or hidden tab: `"never"`
  - On-screen and animating: `"always"`
  - On-screen and idle: `"demand"` (calling `invalidate()` only on interaction or while damping settles)
- **Single animation loop**: Advance 3D time evolution inside R3F's `useFrame` (clamping `delta` to e.g. `0.05` s). Do not run a parallel `requestAnimationFrame` loop in the outer React shell.
- **Resource cleanup & fallback**:
  - Dispose any manually memoized `BufferGeometry`, `Material`, or `Texture` in `useEffect` cleanups.
  - Listen for `webglcontextlost` on `gl.domElement` (calling `event.preventDefault()`) and fall back gracefully to a 2D SVG/Canvas diagram.
  - Release temporary probe contexts created during WebGL feature detection via `WEBGL_lose_context`.
- **Bundle splitting**: Use `client:visible` for below-the-fold 3D stages and keep `react-vendor` at higher chunk-splitting priority than `three-vendor` so non-3D/fallback islands never pull Three.js eagerly.

### 3. Styling, Layout & Accessibility

- Respect `prefers-reduced-motion` across CSS transitions, keyframe animations, and 3D auto-precession.
- This site pairs dark interactive stages with light paper reading sections: keep `<meta name="color-scheme" content="dark light" />` and `color-scheme: light` on `.paper`.
- Do not put `role="img"` on containers wrapping interactive `<Canvas>` or `<Html>` overlays; use `role="region"` with a descriptive `aria-label` and a dedicated `.sr-only` `aria-live="polite"` summary.
- Keep form control DOM order aligned with visual CSS Grid layout (e.g., `label → output → input` for labeled range sliders).
- Avoid dead props or unimplemented CSS modifiers.

### 4. Content & Scientific Honesty

- Distinguish clearly between established textbook results, experimental data, effective models, and open/speculative frontiers.
- Every real-world connection should cover three checks: **mechanism** (which equation/principle), **order of magnitude** (concrete numbers & units), and **model boundary** (what the idealized model leaves out).
- Keep all code identifiers and comments in English; course prose and UI copy are in Simplified Chinese.

### 5. Course Prose Style

Course prose should read as a physics explanation, not as commentary about the explanation. Apply these rules to chapter text, leads, captions, and self-test answers.

- Open with the object, experiment, or problem. Remove stage-setting such as “this chapter will…” or “let us…”.
- Do not narrate the writing process (“outline first”, “the remaining sections are left for later”, “this is not a full derivation”). Use the chapter status and chapter map for unfinished material.
- Remove empty emphasis and filler: “值得注意的是” (“it is worth noting”), “换句话说” (“in other words”), “显而易见” (“obviously”), “从某种意义上说” (“in a sense”). Keep connectives when they carry real causal, contrastive, or sequential work.
- Avoid formulaic contrasts (“不是……而是……”, “not X but Y”), balanced slogans, parallel triplets, and decorative metaphors. A contrast is useful when it corrects a specific misconception.
- Each paragraph should advance one claim: definition → data/equation → condition/boundary. Do not close by repeating the paragraph.
- Give numbers with units, conditions, and orders of magnitude. Distinguish experimental fact, model assumption, approximation, and open problem. Define symbols before use.
- Headings name the object or problem. End a section when the point is made; no grand claims or transition slogans.
- Self-test questions must be checkable; answers need a calculation or an argument.

## License

By contributing, you agree that your code contributions are licensed under the **MIT License** and your course content/diagram contributions are licensed under **CC BY-SA 4.0**.
