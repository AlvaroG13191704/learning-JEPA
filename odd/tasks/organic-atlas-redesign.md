# Feature: Organic Atlas JEPA Redesign

Objective: Redesign Atlas JEPA into a concept-first, organically navigable Spanish interactive guide using the Impeccable "Suplemento de Ciencia" direction, restructuring the 11 local papers into 5 modules, adding verified 2026 papers (H-JEPA, VL-JEPA, C-JEPA + V-JEPA 2.1 & Platonic critique notes), and upgrading all interactive demos.
Branch: `feat/organic-atlas-redesign` (reconciled with `origin/main` PRs #3–#6) · Delivery strategy: `single-pr` (`size:exception` confirmed by user) · Runner: `pnpm check && pnpm build` · Engram mirror: pending (`learning-jepa` not yet initialized in Engram store).

## Specs

- **S1 — Revisión y rediseño con `/impeccable` ("Suplemento de Ciencia")**:
  User request: `"Usa /impeccable"` / `"Me gustaria que revises lo que tenemos, hagas un rediseño para que sea más fácil de navegar y aprender"`.
  Confirmed direction: `assigned` ("Suplemento de Ciencia", `seed:fdae8eb71439af68`, code-led, `.impeccable/mocks/decision/assigned.html`).
  Acceptance: Broadsheet science-supplement visual world (`Bitter` + `Public Sans` + `JetBrains Mono`), cool newsprint/dark-navy palette with visible light/dark theme toggle, zero eyebrows/kickers above headings, zero colored `border-left` >1px, authored inline SVG icon system, full desktop (`1440px`) and mobile (`390px`) wayfinding via synoptic 5-module strip + mobile map drawer + persistent "Aquí dejaste" bookmark (`localStorage`), and off-rail reference drawer (`MC-JEPA`, `V-JEPA 2.1`, `jepa-lab`).

- **S2 — Reestructuración de los 11 papers locales en 5 módulos conceptuales**:
  User request: `"Hay muchos papers y contenido, reestructuremos, de los papers que ya tenemos selecciona los más importantes y agrupa aquellos conocimientos semejantes."`
  Confirmed scope: 5 concept-driven modules (2 foundational pillars + 3 independent branches):
  1. *El Núcleo Latente* (`Idea` + `I-JEPA 2301.08243`)
  2. *El Problema del Colapso* (`BYOL 2006.07733` + `VICReg 2105.04906` + `LeJEPA 2511.08544`)
  3. *Modalidades y Máscaras* (`I-JEPA` ref + `A-JEPA 2311.15830` + `V-JEPA 2404.08471` + `C-JEPA 2602.11389`; `MC-JEPA 2307.12698` demoted to comparative side note in module/drawer)
  4. *World Models y Planificación* (`LeCun AMI 2022` + `V-JEPA 2 / 2-AC 2506.09985` + `H-JEPA 2610.06805` + `V-JEPA 2.1 2603.14482` update card)
  5. *Lenguaje, Multimodalidad y Geometría* (`LLM-JEPA 2509.14252` + `VL-JEPA 2512.10942` + `Platonic JEPA 2610.39302` + critical note `arXiv:2611.16182`).
  Audience: open guide for any curious learner; `jepa-lab` 6-phase map moved to optional `"Del paper al código"` view/drawer, removing unintroduced `"en tu fase X"` jargon from core prose.

- **S3 — Papers recientes (2025–2026) verificados**:
  User request: `"Busca los papers más recientes y anailiza si vale la pena agregarlos."`
  Acceptance: Integrate `H-JEPA` (`arXiv:2610.06805`), `VL-JEPA` (`arXiv:2512.10942`), `Causal-JEPA / C-JEPA` (`arXiv:2602.11389`), update card for `V-JEPA 2.1` (`arXiv:2603.14482`), and scientific rigor note for `arXiv:2611.16182` with verified arXiv links (`target="_blank" rel="noopener"`), without inventing unverified metrics.

- **S4 — Aprendizaje orgánico y divulgación progresiva**:
  User request: `"Investiga de que manera se puede construir dicha página para que el aprendizaje sea organico."`
  Acceptance: Hash-routed focused module views (`#/modulo/...`, `#/mapa`, `#/practica`, compatible with `base: './'`), interactive 5-module conceptual dependency map, manipulation-first order (demo upfront before formulas), synchronized 3-layer depth switcher (`Intuición` · `Matemática` · `Papers`), and 1-question comprehension micro-checks per module with local progress persisted in `localStorage`.

- **S5 — Preservación, evolución y accesibilidad de las 12 demos + 3 demos 2026**:
  Confirmed answer: `"Reutilizar y evolucionar las 12 demos interactivas existentes en <canvas>/SVG"`.
  Acceptance: All 12 existing demos preserved and accessible inside the 5 modules (and comparative drawer for `McDemo`); fix keyboard navigation on `HeroDemo` and `PlanningDemo`, add pause/play to `AjepaDemo`, fix responsive resize on `VjepaDemo` and `canvas.ts` (`max-width: 100%` + idle rAF shutdown), mount only active-module demos, and add 3 new interactive demos for `C-JEPA` (object-level masking), `H-JEPA` (hierarchical subgoal planning), and `VL-JEPA` (selective decoding).

- **S6 — Verificación visual, detector Impeccable, finish review y DESIGN.md**:
  Acceptance: `pnpm check && pnpm build` green; desktop (`1440px`) and mobile (`390px`) captures covering light/dark themes, all modules, map, drawer, and interactive states verified; `impeccable detect --json` clean; fresh `impeccable-finish-reviewer` run and acted upon; `DESIGN.md` and `.impeccable/design.json` generated from the built world.

## Tasks

- [x] **T1** (`S1, S4`) — Build design system tokens, editorial shell, hash router, persistent store, SVG icons, synoptic bar, mobile drawer, reference drawer, and shared module primitives (`index.html`, `src/app.css`, `src/lib/*`, `src/App.svelte`) · Route: `inline` (shared architecture & contracts for parallel units) · Risk: `none` · Status: `done` · Commit: `4684d20`
- [x] **T2** (`S3, S5`) — Upgrade all 12 existing demos (keyboard, pause, responsive canvas, theme sync) and build 3 new interactive 2026 demos (`CjepaDemo`, `HjepaDemo`, `VljepaDemo`) in `src/demos/*` · Route: `delegated` (parallel Writer trigger: disjoint surface `src/demos/*`) · Risk: `none` · Status: `done` · Commit: `40a9441`
- [x] **T3** (`S2, S3, S4`) — Author the 5 concept-first modules (`M1`–`M5`), interactive `ConceptMap`, and optional `LabGuide` ("Del paper al código") in `src/modules/*`, migrating verified content from `src/chapters/*` and adding 2026 papers + micro-checks · Route: `delegated` (parallel Writer trigger: disjoint surface `src/modules/*`) · Risk: `none` · Status: `done` · Commit: `ebcdc44`
- [x] **T4** (`S1, S2, S4, S5`) — Wire modules, demos, and drawers in `src/App.svelte`, remove obsolete chapter/rail files, update `README.md`, and run seam check (`pnpm check && pnpm build`) · Route: `inline` (shared wiring + cleanup) · Risk: `none` · Status: `done` · Commits: `4684d20`, `ebcdc44` (`svelte-check`: 0 errors / 0 warnings; `vite build`: clean)
- [x] **T5** (`S6`) — Run browser verification across desktop (`1440px`) and mobile (`390px`), interactive states, theme toggle, and `impeccable detect --json`; fix Svelte 5 `$effect` loop, ResizeObserver warning, dark contrast, label overlaps, and neutral Spanish copy · Route: `inline` + `browser` subagent · Risk: `none` · Status: `done` (0 console errors, 0 horizontal overflow across 1440px & 390px, `impeccable detect --json`: `[]`)
- [x] **T6** (`S6`) — Spawn fresh finish reviewer (`impeccable-finish-reviewer`) over captured evidence, apply all 8 material fixes, complete Verdict Pass (`disposition: ship` — 8/8 resolved, 0 regressions), and generate `DESIGN.md` + `.impeccable/design.json` · Route: `delegated` (fresh independent review + documenter) · Risk: `none` · Status: `done`

## Log

- **L1 (2026-12-23):** Original user request verbatim:
  > Usa /impeccable
  > Me gustaria que revises lo que tenemos, hagas un rediseño para que sea más fácil de navegar y aprender
  >
  > Hay muchos papers y contenido, reestructuremos, de los papers que ya tenemos selecciona los más importantes y agrupa aquellos conocimientos semejantes. Busca los papers más recientes y anailiza si vale la pena agregarlos.
  >
  > Investiga de que manera se puede construir dicha página para que el aprendizaje sea organico.
- **L2 (2026-12-23):** Confirmed product truth (`PRODUCT.md`): open audience (not tied to personal `jepa-lab`, which becomes optional practical section), 5 conceptual modules grouping the 11 local papers (`MC-JEPA` as comparative note) + adding `H-JEPA`, `VL-JEPA`, `C-JEPA` and `V-JEPA 2.1` update notes, preserving & evolving all 12 interactive demos.
- **L3 (2026-12-23):** Confirmed workflow default in `.impeccable/config.json`: `"buildPath": "code"` (`code-first`).
- **L4 (2026-12-23):** Selected visual direction on decision board (`serve-question` key `08d86429`): `assigned` ("Suplemento de Ciencia", `seed:fdae8eb71439af68`, `.impeccable/mocks/decision/assigned.html`, `buildPath: "code"`). Surface brief recorded.
- **L5 (2026-12-23):** Built shell (T1), parallel demos upgrade + 3 new 2026 demos (T2), parallel 5 modules + ConceptMap + LabGuide (T3), and wired/cleaned legacy files (T4). Initial browser QA caught Svelte 5 `$effect` read/write loop in `VjepaDemo`, `ResizeObserver` loop warning, canvas label overlaps in `CjepaDemo`/`VljepaDemo`, dark-mode `.chip.go` contrast, and residual voseo in UI strings; all fixed and re-verified (`0` console errors, `0` overflow, `impeccable detect --json` = `[]`).
- **L6 (2026-12-23):** Independent fresh finish review returned `disposition: fix` with 8 concrete material fixes (continuous `bg-rail` without nested cards, applied `.rule-double`, truthful incomplete-progress state in Module 05, 2-column specimen grids in `CjepaDemo`/`VljepaDemo`, hiding `"Última visita"` on active tab, removing `font-mono` from helper prose, clean mobile metadata wrap, dark-calibrated active `Mapa` tab). Applied all 8 fixes in one batch, rebuilt, and recaptured all 6 views; Verdict Pass scored **8/8 `resolved`**, 0 regressions, **`disposition: ship`** (scoped to the 8 scored fixes).
- **L7 (2026-12-23):** Independent documenter generated normative token-bearing `DESIGN.md` and `schemaVersion: 2` `.impeccable/design.json` from built code. Local feature commits created on `feat/organic-atlas-redesign`; push/PR remains user's decision. Engram mirror remains pending because project `learning-jepa` is not yet registered in the Engram store.
- **L8 (2026-12-24):** User requested PR (`"Me parecio, haz pr"`). Pre-push audit discovered 4 merged PRs on `origin/main` (#3 Cloudflare deploy, #4 8 Fundamentos, #5 Counterfactual/Pipeline/Investiga, #6 S-JEPA/Stuck/Hops/Convergencia/Lecturas). User confirmed: (1) reconcile with `origin/main` preserving Cloudflare (#3) and integrating the best of Fundamentos + PRs #4–#6 cleanly into the new design before opening the PR; (2) publish as a single PR (`size:exception`). Merged `origin/main`, hardened all 13 imported demos for Svelte 5 `$effect` safety & craft invariants, created `FoundationsLab.svelte` (`#/fundamentos`), enriched M1/M2/M4/ConceptMap/LabGuide/ReferenceDrawer, and removed legacy `src/chapters/`.
