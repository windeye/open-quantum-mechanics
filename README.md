# Quantum Ladder (量子阶梯)

**English** | [简体中文](./README.zh-CN.md)

An open-source, interactive quantum physics course website that builds from intuition and formal derivation to real-world engineering—and maps out the landscape from non-relativistic quantum mechanics to relativistic QM, quantum field theory, the Standard Model, nuclear physics, and condensed matter.

Static-first, zero backend, with formula-driven 3D/2D visualizations and an original "dark stage + warm paper" reading experience.

> Currently the course prose is written in Simplified Chinese (with standard English mathematical notation and physics terminology).

## Preview

![Quantum Ladder desktop hero preview](docs/previews/m05-hero.png)

[Full desktop preview](docs/previews/m05-full.png) · [Mobile preview](docs/previews/m05-mobile.png)

## Highlights

- **Interactive 3D Bloch Sphere (`/`)**: Rotate the sphere, adjust polar angle $\theta$ and relative phase $\phi$, switch measurement axes (`z` / `x` / `y`), and toggle Larmor precession—with off-screen pause, `prefers-reduced-motion` support, and automatic 2D SVG fallback when WebGL is unavailable.
- **Three-Track Reading + Real-World Connections**: Lessons separate **Intuition**, **Derivation**, and **Deep Dive**, paired with **Real-World Connection** cards that verify mechanism, order of magnitude, and model boundaries (e.g., Spin-1/2 → 3 T MRI at ~128 MHz).
- **Full Curriculum Map & Reading Shell (`/lessons`)**: Three-column book layout covering all 7 volumes (43 chapters) and 5 toolboxes (`T1–T5`), with explicit coming-soon placeholders for unwritten chapters.
- **Cross-Volume Topic (`/topics/periodic-table`)**: A dedicated doorway from quantum numbers, Pauli exclusion, and Aufbau filling to the periodic table's shape and periodicity, linking L9, L11, L20, L23, and L39 without renumbering the 43 chapters.
- **Tested Physics Kernels**: Pure TypeScript physics functions in `src/lib/physics/` verified with Vitest and decoupled from rendering.
- **Build-Time Math**: LaTeX formulas rendered statically with KaTeX.

## Curriculum Scope

| Volume | Topic | Chapters |
| --- | --- | --- |
| Vol. 1 | Foundations of the Quantum World | L1–L5 |
| Vol. 2 | Wave Mechanics, Solvable Systems & Spin | L6–L11 |
| Vol. 3 | Information, Measurement & Formulations | L12–L16 |
| Vol. 4 | Symmetry, Many-Body, Statistics & Approximations | L17–L22 |
| Vol. 5 | Relativistic QM, Quantum Field Theory & Quantum Optics | L23–L30 |
| Vol. 6 | The Standard Model, Particles & Cosmology | L31–L36 |
| Vol. 7 | Effective Worlds: Nuclei, Condensed Matter & Topology | L37–L43 |
| Toolbox | Math, Analytical Mechanics, Group Theory, QFT & Computation | T1–T5 |

## Quick Start

Requires **Node.js ≥ 22.23.4** (`.nvmrc` pins Node 24) and **pnpm 10**.

```bash
nvm use
pnpm install
pnpm dev
```

Open <http://127.0.0.1:4321/>.

### Available Scripts

```bash
pnpm dev         # Start local dev server
pnpm build       # Build static site into dist/
pnpm preview     # Preview production build
pnpm check       # Run Astro & TypeScript diagnostics
pnpm test        # Run Vitest physics kernel tests
pnpm screenshot  # Capture desktop/mobile previews (requires dev server & Chrome)
```

## Tech Stack

- **Framework**: Astro 7 + MDX + React 19 Islands
- **3D & Visualization**: Three.js + React Three Fiber + Drei (lazy-loaded with 2D SVG/Canvas fallback)
- **Math**: KaTeX (`remark-math` + `rehype-katex`)
- **Testing & Tooling**: TypeScript + Vitest + Playwright Core

## Project Structure

```text
src/
  components/        # Interactive stages, 3D scenes, 2D fallbacks, Callout, Math, navigation
  data/              # Curriculum metadata (7 volumes, 43 chapters, T1–T5)
  layouts/           # BaseLayout & three-column BookLayout
  lib/physics/       # Pure TypeScript physics kernels & Vitest unit tests
  pages/             # Landing sample (/), curriculum map (/lessons), chapter & topic routes
  styles/            # Design tokens & shared styles
scripts/             # Local screenshot verification helper
docs/previews/       # Preview screenshots for README
```

## Roadmap

- [x] Interactive Bloch sphere stage (3D + 2D fallback) & L9 sample excerpt
- [x] 7-volume curriculum catalog (`/lessons`) & three-column reading layout
- [ ] MDX content collections & first lessons (L1–L2) with interactive double-slit lab
- [ ] Full prose and periodic-table explorer for the cross-volume topic
- [ ] Local progress tracking (`localStorage`) & interactive Theory Atlas (`/atlas`)
- [ ] Core labs across Vol. 1–3 (wave packet, potential well, harmonic oscillator, hydrogen orbitals, Bell test, path integral)
- [ ] Progressive rollout of Vol. 4–7, Toolboxes T1–T5, Applications Map (`/applications`), and Bookshelf (`/bookshelf`)

## Contributing

Contributions—whether physics reviews, interactive labs, visualizations, or accessibility improvements—are welcome! Please read [CONTRIBUTING.md](./CONTRIBUTING.md) before opening a pull request.

## License

- **Source Code**: [MIT License](./LICENSE)
- **Course Content & Original Diagrams**: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
