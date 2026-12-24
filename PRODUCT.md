# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Open audience of developers, students, and AI learners who want to understand the Joint-Embedding Predictive Architecture (JEPA) family from first principles — arriving with curiosity rather than having already read the research papers or following a personal lab curriculum.

## Product Purpose

**Atlas JEPA** is an open, interactive Spanish-language learning guide that makes JEPA intuitive, navigable, and verifiable. Instead of forcing learners through a flat chronological wall of 10+ paper summaries, it teaches organically through **5 concept-driven modules** (2 foundational pillars + 3 explorable branches), combining direct manipulation in interactive simulations with progressive disclosure of minimal mathematics and primary arXiv sources. The hands-on 6-phase coding plan (`jepa-lab`) remains available as an optional dedicated practical section rather than interrupting conceptual reading.

Success means a first-time visitor can grasp why JEPA predicts semantics instead of pixels within minutes, explore how collapse, modalities, planning, and language fit together without getting lost on desktop or mobile, and dive into formulas or source papers only when ready.

## Positioning

Unlike static paper summaries, long blog posts, or generic AI courseware, Atlas JEPA pairs **custom real-time `<canvas>` and SVG simulations** (built directly into the narrative) with **paper-verified technical accuracy** (cross-checked against primary arXiv/OpenReview papers through late 2026) in a zero-dependency portable Spanish guide.

## Operating Context

- Delivered as a self-contained static web bundle built with Svelte 5, Vite (`base: './'`), and Tailwind CSS 4, with zero runtime dependencies.
- Must work cleanly when opened or served from any directory/subpath without requiring server-side history fallback (hash-based navigation when switching modules/views).
- Used on both desktop and mobile viewports; must support resuming study across visits via local browser storage without accounts or backend services.

## Capabilities and Constraints

- **Language:** All user-facing UI, explanations, diagrams, canvas labels, and accessibility strings are in Spanish (`lang="es"`).
- **Interactive demos (binding asset preservation):** Reuse, adapt, and evolve the 12 existing interactive `<canvas>`/SVG demos in `src/demos/` rather than discarding them; mount only active-module demos to avoid unnecessary continuous animation overhead.
- **Restructured 5-module curriculum + recent 2026 papers:**
  1. *Core — Latent Prediction* (`Idea` + `I-JEPA`)
  2. *Core — Solving Collapse* (`BYOL`, `VICReg`, `LeJEPA` / SIGReg — unifying previously split P0 and P8)
  3. *Branch — Modalities & Masking* (`I-JEPA` reference, `A-JEPA`, `V-JEPA`, `Causal-JEPA / C-JEPA`, with `MC-JEPA` demoted to a concise comparative note)
  4. *Branch — World Models & Action Planning* (`LeCun AMI` 6-module blueprint & Mode 1/2, `V-JEPA 2 / 2-AC`, `H-JEPA`, plus a brief `V-JEPA 2.1` update card)
  5. *Branch — Language, Multimodality & Universal Geometry* (`LLM-JEPA`, `VL-JEPA`, `Platonic Representation Hypothesis with JEPAs`, plus a critical science note on `arXiv:2611.16182`)
  - Plus an optional secondary section *"Del paper al código"* (`jepa-lab` 6-phase map), removing unintroduced `"en tu fase X"` jargon from the conceptual modules.
- **Organic learning mechanics:**
  - Interactive conceptual map (showing the 2 foundational modules unlocking the 3 independent branches) accessible on both desktop and mobile.
  - Manipulation-first flow with 3-layer progressive disclosure (Visual intuition & demo -> Minimal math & paper comparison -> Verified arXiv sources & practical links).
  - Lightweight per-module comprehension micro-checks and local study progress saved in `localStorage` (no intrusive gamification).
- **Semantic role encoding:** Maintain a consistent, legible distinction across prose and `<canvas>` demos between *context* (visible input), *target* (hidden/masked region), and *prediction* (latent output).
- **External citations:** Every arXiv/OpenReview link opens safely in a new tab (`target="_blank" rel="noopener"`).

## Evidence on Hand

- **11 verified local papers** in `papers/` (gitignored):
  - `00a-byol-2006.07733.pdf` (BYOL, 2020)
  - `00b-vicreg-2105.04906.pdf` (VICReg, 2021/2022)
  - `01-lecun-path-towards-ami.pdf` (LeCun AMI, 2022, OpenReview `BZ5a1r-kVsf`)
  - `02-ijepa-2301.08243.pdf` (I-JEPA, 2023)
  - `03-mc-jepa-2307.12698.pdf` (MC-JEPA, 2023)
  - `04-a-jepa-2311.15830.pdf` (A-JEPA, 2023/2024)
  - `05-vjepa-2404.08471.pdf` (V-JEPA, 2024)
  - `06-vjepa2-2506.09985.pdf` (V-JEPA 2 & 2-AC, 2025)
  - `07-llm-jepa-2509.14252.pdf` (LLM-JEPA, 2025)
  - `08-lejepa-2511.08544.pdf` (LeJEPA, 2025)
  - `09-platonic-2610.39302.pdf` (Proving and Improving the Platonic Representation Hypothesis with JEPAs, Oct 2026)
- **Verified 2025–2026 arXiv additions** (researched via primary arXiv abstracts; PDFs not stored locally):
  - `VL-JEPA` (`arXiv:2512.10942`, Dec 2025 / rev Feb 2026) — continuous text-embedding prediction with selective decoding (~50% fewer trainable parameters, ~3× fewer decoding operations).
  - `Causal-JEPA / C-JEPA` (`arXiv:2602.11389`, Feb 2026, ICML 2026) — object-level latent masking (+20% counterfactual reasoning, ~1% latent features for planning).
  - `V-JEPA 2.1` (`arXiv:2603.14482`, Mar/Jun 2026) — dense predictive loss and intermediate-layer self-supervision for dense features.
  - `H-JEPA` (`arXiv:2610.06805`, Oct/Nov 2026) — end-to-end hierarchical action-conditioned JEPA world models where upper levels propose subgoals for lower-level planners.
  - Critical correction note (`arXiv:2611.16182`, Nov 2026, Xin Li) — critique of same-state positive pairs in one Platonic JEPA proof.
- **12 working interactive demo components** in `src/demos/`: `HeroDemo.svelte`, `CompareDiagram.svelte`, `CollapseDemo.svelte`, `LecunDiagram.svelte`, `IjepaDemo.svelte`, `McDemo.svelte`, `AjepaDemo.svelte`, `VjepaDemo.svelte`, `PlanningDemo.svelte`, `LlmJepaDemo.svelte`, `SigregDemo.svelte`, `PlatonicDemo.svelte`.
- **Absences (do not fabricate):** No testimonials, user counts, backend telemetry, or unverified benchmark tables beyond what the cited papers explicitly state.

## Product Principles

1. **Concept-first, never bibliography-first:** Organize around the questions learners naturally ask and the problems each idea solves, not publication chronology.
2. **Manipulate before formalizing:** Build intuition through live, tactile simulations before unveiling mathematical notation or paper mechanics.
3. **Progressive depth, calm surface:** Keep the primary reading experience uncluttered while making equations, paper comparisons, and code-practice paths one click away.
4. **First-class wayfinding everywhere:** Both desktop and mobile learners must always know where they stand in the conceptual graph and where they can jump next.
5. **Scientific honesty:** Distinguish verified paper results, open debates (such as the Nov 2026 Platonic proof critique), and illustrative synthetic demos clearly.

## Accessibility & Inclusion

- Every interactive demo and diagram must be operable via keyboard (not pointer-only clicks on `<canvas>`).
- Auto-animating demos (such as `AjepaDemo`) must provide explicit pause/play controls and honor `prefers-reduced-motion`.
- Support both light and dark themes with a visible user-controlled theme toggle wired to `data-theme`, preserving legible contrast in both prose and canvas renderings.
- Responsive canvases must adapt cleanly on viewport resize across mobile and desktop widths.
