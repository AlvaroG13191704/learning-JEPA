---
version: 1
slug: "src-app-svelte"
primary_target: "src/App.svelte"
related_targets: ["index.html","src/app.css"]
---

# Surface Brief: Atlas JEPA (`src/App.svelte`)

## Scope & Mode
- **Surface:** Complete Atlas JEPA interactive web application (`src/App.svelte`, `index.html`, `src/app.css`, module views, concept map, and reference drawer).
- **Visitor Mode:** `Read` (interactive educational guide where success is organic comprehension and effortless wayfinding).
- **Audience & Job:** Open audience of curious developers, students, and AI learners grasping the JEPA architecture family from first principles through live manipulation and progressive disclosure, on desktop and mobile.
- **Confirmed Content Scope:** 5 concept-driven modules (2 core pillars + 3 independent branches) regrouping the 11 local papers (`MC-JEPA` as comparative side note) plus 3 late-2025/2026 papers (`H-JEPA 2610.06805`, `VL-JEPA 2512.10942`, `C-JEPA 2602.11389`), brief update notes (`V-JEPA 2.1 2603.14482`, Platonic proof critique `2611.16182`), optional `jepa-lab` reference view, all 12 existing `<canvas>`/SVG demos upgraded + 3 new 2026 demos, and local comprehension micro-checks.
- **Binding Constraints:** Spanish UI (`lang="es"`), Svelte 5 + Vite (`base: './'`) + Tailwind 4, zero runtime dependencies, hash-based routing for static portability, light/dark toggle, full keyboard access and pause controls on demos, consistent semantic role coding (context / target / prediction).

## Direction contract

THESIS: Atlas JEPA is a European-press interactive science supplement ("Suplemento de Ciencia") where each of the 5 JEPA modules opens with a vivid human question and a direct-manipulation simulation before unveiling formulas or papers — refusing both the generic collapsible-sidebar docs template and the incumbent 5,354-word chronological scroll wall.

OWN-WORLD: Cool newsprint ground (`#f6f7f8` light / `#0f151d` dark) framed by an authoritative deep-navy masthead (`#101926` / `#090d13`), crisp structural double-rules (`3px` solid over `1px` hairline, never colored left-borders), cool slate secondary rails (`#eef1f5` / `#161f2b`), and high-contrast ink (`#101926` / `#e6edf5`). Typography pairs `Bitter` (editorial display headings and module titles) with `Public Sans` (calm 65ch reading prose and crisp UI controls) and `JetBrains Mono` strictly for mathematical expressions, arXiv citations, and live numeric readouts. Semantic roles (`#1d4ed8` context blue, `#b45309` target amber, `#6d28d9` prediction violet in light; brightened accessible twins in dark) appear only inside simulations, equation highlights, and active-state indicators. No eyebrows or kickers above headings; authored consistent `1.5px`-stroke SVG icons replace all raw glyphs.

STORY: A first-time visitor immediately grasps why JEPA predicts meaning instead of pixels by manipulating the opening simulation within seconds, sees the entire 5-module conceptual topology (2 foundational pillars unlocking 3 explorable branches) in one scannable synoptic strip, shifts depth cleanly across Intuition, Mathematics, and Verified Papers without losing context, validates understanding via a 1-question micro-check, and leaves with an integrated mental model from I-JEPA through late-2026 H-JEPA, VL-JEPA, C-JEPA, and Platonic JEPA.

FIRST VIEWPORT: Top deep-navy masthead (`Atlas JEPA` wordmark, light/dark theme toggle, and off-rail drawer button for `MC-JEPA`, `V-JEPA 2.1`, and `jepa-lab`) directly above a hairline-ruled synoptic 5-module horizontal ledger (`01 Núcleo`, `02 Colapso`, `03 Modalidades`, `04 World Models`, `05 Lenguaje`, plus `Mapa` toggle) carrying a persistent "Aquí dejaste" progress/bookmark flag (collapsing cleanly into a sticky compact bar + slide-over map drawer on mobile `<=900px`). Below the synoptic strip, the active module opens with a bold guiding-question `<h1>` (no eyebrow above it; module tag and reading time sit cleanly beneath), paired beside a synchronized 3-layer depth switcher (`Intuición` · `Matemática` · `Papers`). Directly below sits the primary interactive experiment band at full focal prominence — the manipulation control is the primary action — followed by a calm 65ch reading column and a right-hand study rail holding the module's micro-check and next organic step.

FORM: Broadsheet Science Supplement ("Suplemento de Ciencia"), position 7 of 7 on the ordered grounded list, raised with zero-bloat synoptic strip (`japanese-high-density-web`), synchronized depth anchor (`rivers-tides-ocean-depths-mesophotic-deep-dive`), crisp stratum separation (`dream-surreal-impossible-worlds-cloud-quarry`), and persistent bookmark flag + off-rail trims drawer (`operate-a-cutting-bench-select-rail`), seed:fdae8eb71439af68.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
