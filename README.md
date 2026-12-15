# Open Quantum Mechanics

**English** | [简体中文](./README.zh-CN.md)

An open-source, interactive quantum physics course website—moving from intuition and formal derivation to real-world engineering, and mapping the path from non-relativistic quantum mechanics to QFT, the Standard Model, nuclear physics, and condensed matter.

Static-first, zero backend, built with Astro, React, Three.js, and KaTeX.

![Open Quantum Mechanics preview](docs/previews/m05-hero.png)

## Features

- **Formula-Driven Interactive Labs**: Explore the 3D Bloch sphere (polar angle $\theta$, relative phase $\phi$, `z/x/y` measurement axes, Larmor precession) with automatic 2D SVG fallback when WebGL is unavailable.
- **Three-Track Reading + Real-World Connections**: Every lesson separates **Intuition**, **Derivation**, and **Deep Dive**, paired with real-world engineering and experimental checks (mechanism, order of magnitude, and model boundaries).
- **Structured Full-Scope Map**: Covers 7 volumes (43 chapters) + 5 math/computation toolboxes (`T1–T5`), explicitly distinguishing formulations, equations, frameworks, and models.
- **Static & Fast**: Build-time KaTeX math rendering, lazy-loaded 3D scenes, and local-only progress tracking.

## Curriculum

| Volume | Topic | Chapters |
| --- | --- | --- |
| Vol. 1 | Foundations of the Quantum World | L1–L5 |
| Vol. 2 | Wave Mechanics, Solvable Systems & Spin | L6–L11 |
| Vol. 3 | Information, Measurement & Formulations | L12–L16 |
| Vol. 4 | Symmetry, Many-Body, Statistics & Approximations | L17–L22 |
| Vol. 5 | Relativistic QM, Quantum Field Theory & Quantum Optics | L23–L30 |
| Vol. 6 | The Standard Model, Particles & Cosmology | L31–L36 |
| Vol. 7 | Effective Worlds: Nuclei, Condensed Matter & Topology | L37–L43 |
| Toolbox | Math, Mechanics, Group Theory, QFT & Computation | T1–T5 |

> Course prose is currently written in Simplified Chinese with standard English mathematical notation and physics terminology.

## Quick Start

Requires **Node.js ≥ 22.23.4** (`nvm use`) and **pnpm 10**.

```bash
pnpm install
pnpm dev
```

Open <http://127.0.0.1:4321/>. Run checks and production build with:

```bash
pnpm test && pnpm check && pnpm build
```

## Contributing

Physics reviews, interactive labs, visualizations, and accessibility improvements are welcome. See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

## License

- **Code**: [MIT License](./LICENSE)
- **Course Content & Diagrams**: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
