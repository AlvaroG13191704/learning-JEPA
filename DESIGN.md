---
name: Atlas JEPA
description: Editorial broadsheet science supplement for interactive JEPA exploration — cool newsprint surfaces, deep-navy masthead, structural double-rules, and semantic simulation pigments.
colors:
  prediction-violet: "#6d28d9"
  prediction-tint: "#f3efff"
  context-blue: "#1d4ed8"
  context-tint: "#eff4ff"
  target-amber: "#b45309"
  target-tint: "#fef5e7"
  verified-green: "#157347"
  verified-tint: "#eaf7f0"
  error-crimson: "#b91c1c"
  error-tint: "#fef2f2"
  newsprint-paper: "#f6f7f8"
  broadsheet-white: "#ffffff"
  slate-rail: "#eef1f5"
  deep-navy: "#101926"
  slate-muted: "#475569"
  hairline-rule: "#cbd5e1"
  masthead-rule: "#243247"
  masthead-muted: "#9eb0c6"
typography:
  display:
    fontFamily: "Bitter, Georgia, serif"
    fontSize: "clamp(1.85rem, 3.6vw, 2.75rem)"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Bitter, Georgia, serif"
    fontSize: "1.45rem"
    fontWeight: 700
    lineHeight: 1.2
  title:
    fontFamily: "Bitter, Georgia, serif"
    fontSize: "1.08rem"
    fontWeight: 700
    lineHeight: 1.25
  lead:
    fontFamily: "Public Sans, system-ui, -apple-system, sans-serif"
    fontSize: "1.06rem"
    fontWeight: 400
    lineHeight: 1.58
  body:
    fontFamily: "Public Sans, system-ui, -apple-system, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.64
  label:
    fontFamily: "Public Sans, system-ui, -apple-system, sans-serif"
    fontSize: "0.85rem"
    fontWeight: 600
    lineHeight: 1.3
  mono-formula:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.96rem"
    fontWeight: 400
    lineHeight: 1.5
  mono-meta:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.74rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.04em"
    fontFeature: "tnum"
rounded:
  none: "0px"
  xs: "2px"
  sm: "3px"
  canvas: "4px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "20px"
  xl: "24px"
  2xl: "32px"
  3xl: "40px"
  container-max: "1320px"
  rail-width: "328px"
  prose-measure: "65ch"
components:
  chip-default:
    backgroundColor: "{colors.newsprint-paper}"
    textColor: "{colors.deep-navy}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "7px 13px"
  chip-active:
    backgroundColor: "{colors.deep-navy}"
    textColor: "{colors.newsprint-paper}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "7px 13px"
  chip-primary:
    backgroundColor: "{colors.prediction-violet}"
    textColor: "{colors.broadsheet-white}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "7px 13px"
  masthead-bar:
    backgroundColor: "{colors.deep-navy}"
    textColor: "{colors.newsprint-paper}"
    padding: "10px 32px"
  masthead-control:
    backgroundColor: "{colors.deep-navy}"
    textColor: "{colors.newsprint-paper}"
    rounded: "{rounded.sm}"
    padding: "6px 10px"
  synoptic-cell:
    backgroundColor: "{colors.broadsheet-white}"
    textColor: "{colors.deep-navy}"
    rounded: "{rounded.none}"
    padding: "10px 14px"
  synoptic-cell-active:
    backgroundColor: "{colors.context-tint}"
    textColor: "{colors.deep-navy}"
    rounded: "{rounded.none}"
    padding: "10px 14px"
  depth-tab:
    backgroundColor: "{colors.newsprint-paper}"
    textColor: "{colors.slate-muted}"
    rounded: "{rounded.sm}"
    padding: "6px 10px"
  depth-tab-active:
    backgroundColor: "{colors.deep-navy}"
    textColor: "{colors.newsprint-paper}"
    rounded: "{rounded.sm}"
    padding: "6px 10px"
  demo-stratum:
    backgroundColor: "{colors.broadsheet-white}"
    textColor: "{colors.deep-navy}"
    rounded: "{rounded.none}"
    padding: "18px 20px"
  equation-block:
    backgroundColor: "{colors.broadsheet-white}"
    textColor: "{colors.deep-navy}"
    typography: "{typography.mono-formula}"
    rounded: "{rounded.none}"
    padding: "16px 18px"
  micro-check-card:
    backgroundColor: "{colors.broadsheet-white}"
    textColor: "{colors.deep-navy}"
    rounded: "{rounded.none}"
    padding: "16px"
  concept-card:
    backgroundColor: "{colors.broadsheet-white}"
    textColor: "{colors.deep-navy}"
    rounded: "{rounded.none}"
    padding: "20px"
---

# Design System: Atlas JEPA

## Overview

**Creative North Star: "The Broadsheet Science Supplement"**

Atlas JEPA is modeled on a European-press science supplement ("Suplemento de Ciencia") where interactive comprehension replaces passive scrolling. A sticky deep-navy masthead and hairline-ruled five-module synoptic ledger establish immediate editorial authority above cool newsprint paper, while every conceptual chapter opens directly with a human guiding question and a live direct-manipulation experiment before introducing equations or primary arXiv citations.

Density is calibrated for active reading and experimentation: wide enough (`1320px` ceiling) to hold interactive `<canvas>` simulations alongside a continuous ruled `328px` study rail, yet disciplined down to a calm `65ch` prose column so explanatory writing never stretches across the viewport. Structural hierarchy comes from flat tonal planes, crisp `1px` hairlines, and signature `3px` over `1px` broadsheet double-rules rather than shadows, rounded cards, or decorative chrome.

The system explicitly rejects generic collapsible-sidebar documentation layouts, colored left-border callout stripes, eyebrow kickers above page headings, pill-shaped buttons, and decorative color gradients. All user-facing copy, diagrams, and canvas readouts are authored in Spanish (`lang="es"`) with full keyboard operability and live light/dark polarity switching.

**Key Characteristics:**
- Cool newsprint canvas anchored by a deep-navy masthead and a flat five-module horizontal synoptic ledger.
- Manipulation-first strata separated by architectural `3px` + `1px` broadsheet double-rules instead of elevation shadows.
- Three-role semantic color coding — Context Blue, Target Amber, and Prediction Violet — synchronized identically across prose, equations, and live `<canvas>` drawings.
- Slab-serif editorial authority (`Bitter`) paired with calm humanist reading prose (`Public Sans`) and tabular monospace telemetry (`JetBrains Mono`).
- Progressive three-layer depth switching (`1. Intuición` · `2. Matemática` · `3. Papers`) paired with an unobtrusive right-hand study rail and single-question comprehension micro-check.

## Colors

A quiet cool-slate editorial palette provides crisp newsprint contrast so three tightly scoped semantic accents carry all cognitive signaling across prose, equations, and real-time simulations.

### Primary
- **Prediction Violet** (`prediction-violet`, `--pred`): Primary interactive and conceptual accent for latent predictions in demos and equations, primary action chips (`.chip.go`), keyboard `:focus-visible` rings, text caret, module `<h1>` keyword underlines, simulation top rules (`3px`), range slider accents, and independent branch cards in the Concept Map.
- **Prediction Tint** (`prediction-tint`, `--pred-soft`): Soft violet wash used for text selection (`::selection`), the active `Mapa` ledger tab, and `Nuevo 2026` / `Hito teórico` paper badges.

### Secondary
- **Context Blue** (`context-blue`, `--ctx`): Secondary semantic accent encoding visible input context in simulations and equations, prose hyperlinks, active synoptic ledger labels, the `Última visita` bookmark badge, `Troncal` core pillar card top accents (`3px`), and the `En 30 segundos` summary aside top rule.
- **Context Tint** (`context-tint`, `--ctx-soft`): Subtle cool-blue wash marking the active module cell in the desktop synoptic ledger, mobile active nav rows, module header tags, and foundational paper badges.

### Tertiary
- **Target Amber** (`target-amber`, `--tgt`): Tertiary semantic accent encoding hidden, masked, or future targets in simulations and equations, plus top rules (`2px`–`3px`) on secondary reference tracks (`MC-JEPA`, `V-JEPA 2.1`) and critical technical notes (`arXiv:2611.16182`).
- **Target Tint** (`target-tint`, `--tgt-soft`): Warm paper wash restricted to `Crítica técnica`, `Nota lateral`, and `Actualización 2026` paper badges.

### Status & Feedback
- **Verified Green** (`verified-green`, `--ok`) & **Verified Tint** (`verified-tint`, `--ok-soft`): Functional positive state for completed module checkmarks, the Concept Map progress bar fill, correct comprehension micro-check options and feedback banners, and representation-space loss arrows in diagrams.
- **Error Crimson** (`error-crimson`, `--bad`) & **Error Tint** (`error-tint`, `--bad-soft`): Functional alert state for incorrect comprehension micro-check responses, pixel-space reconstruction error indicators, and redundant VLM decoding markers in simulations.

### Neutral
- **Newsprint Paper** (`newsprint-paper`, `--bg`): Cool off-white page ground and resting fill for interactive chips, depth tabs, micro-check radio options, and text on the deep-navy masthead (`--masthead-ink`).
- **Broadsheet White** (`broadsheet-white`, `--surface`): Pure white primary panel plane for simulation strata, equation blocks, micro-checks, paper citation cards, concept map cards, and synoptic cells (also white ink on solid accent fills `--pred-ink` and `--ctx-ink`).
- **Slate Rail** (`slate-rail`, `--rail`): Recessed cool-slate surface for the right-hand study rail, sticky mobile location bar, drawer tab strips, table headers, progress tracks, and site footer.
- **Deep Navy** (`deep-navy`, `--masthead`, `--ink`, `--line-strong`): High-contrast dark ink powering the sticky broadsheet masthead, all primary headings and body copy, heavy `2px`–`3px` top rules, active depth tabs, and pressed chip states.
- **Slate Muted** (`slate-muted`, `--muted`): Secondary editorial ink for module leads, simulation hints, figure captions, tabular readouts, inactive tabs, and paper metadata.
- **Hairline Rule** (`hairline-rule`, `--line`): Standard `1px` structural divider for borders, grids, table rows, and the companion lower stroke of the double-rule.
- **Masthead Rule** (`masthead-rule`, `--masthead-line`) & **Masthead Muted** (`masthead-muted`, `--masthead-muted`): Dedicated dark-bar divider/control border and metadata ink strictly inside the deep-navy masthead.

### Dark Mode & Canvas Pigments
Switching `data-theme="dark"` (or matching `prefers-color-scheme: dark`) preserves the identical cool-slate architecture on dark grounds (`--bg: #0f151d`, `--surface: #161f2b`, `--rail: #121a24`, `--masthead: #080c12`, `--ink: #e8eef5`, `--muted: #9aa9bc`, `--line: #273446`, `--line-strong: #cfdbe8`, `--masthead-line: #1e2a3b`, `--masthead-muted: #94a6bc`) while lifting every semantic pigment to a luminous, accessible twin (`--pred: #c098ff` / `--pred-soft: #211834`, `--ctx: #6ea2ff` / `--ctx-soft: #13223b`, `--tgt: #f5b041` / `--tgt-soft: #2b2112`, `--ok: #4ad295` / `--ok-soft: #102920`, `--bad: #ff8585` / `--bad-soft: #2e1619`, with `#080c12` dark ink on solid `--ctx` and `--pred` fills). Seven dedicated procedural illustration pigments (`--sky`, `--sun`, `--grass`, `--tree`, `--trunk`, `--house`, `--roof`) are read live into `<canvas>` scenes through `palette.ts` and are never reused as UI chrome.

### Named Rules
**The Semantic Pigment Rule.** Context Blue, Target Amber, and Prediction Violet are strictly cognitive instruments reserved for simulations, equation highlights, active-state anchors, and module topology — never decorative fills or page backgrounds.

**The Paired Contrast Rule.** Every theme toggle swaps both DOM surfaces and `<canvas>` simulation pigments simultaneously from `:root` CSS custom properties, preserving legible contrast across prose, formulas, and rendered diagrams in both light and dark modes.

## Typography

**Display Font:** `Bitter` (with `Georgia, serif` fallback; loaded at weights 600, 700, 800 and 500 italic)
**Body Font:** `Public Sans` (with `system-ui, -apple-system, sans-serif` fallback; loaded at weights 400, 500, 600, 700 and 400 italic)
**Label/Mono Font:** `JetBrains Mono` (with `ui-monospace, SFMono-Regular, Menlo, monospace` fallback; loaded at weights 400, 500, 600)

**Character:** Sturdy contemporary slab-serif headlines convey broadsheet journalistic gravity, balanced by neutral humanist sans-serif body prose built for sustained technical comprehension and precision monospace typography strictly reserved for mathematics, citations, and live numeric telemetry.

### Hierarchy
- **Display** (`display`, 800 weight, `clamp(1.85rem, 3.6vw, 2.75rem)`, `1.08` line-height, `-0.025em` tracking): Guiding-question module and view `<h1>` titles (`max-width: 24ch`, `text-wrap: balance`), anchoring every opener with an underlined Prediction Violet keyword accent (`3px` underline offset `5px`).
- **Headline** (`headline`, 700 weight, `1.45rem`, `1.2` line-height): Depth-stratum headers (`Matemática mínima y comparativa técnica`, `Fuentes primarias`) and Concept Map tier headings (`1.35rem`).
- **Title** (`title`, 700 weight, `1.08rem`, `1.25` line-height): Interactive simulation headers (`.demo-head h3`), paper citation titles, equation headings, Concept Map module titles (`1.14rem`–`1.2rem`), and study-rail section titles (`0.96rem`–`1rem`).
- **Lead** (`lead`, 400 weight, `1.06rem`, `1.58` line-height): Single-paragraph module overview beneath the `<h1>`, constrained to `66ch` in Slate Muted ink.
- **Body** (`body`, 400 weight, `1rem`, `1.64` line-height): Primary conceptual reading prose inside `.prose-col` (`max-width: 65ch`, `1rem` paragraph spacing), paper summaries (`0.92rem`), and figure captions (`0.9rem`, `1.48` line-height).
- **Label** (`label`, 600 weight, `0.85rem`, `1.3` line-height): Interactive chips, synoptic module short titles (`0.86rem` bold), depth-switcher tabs (`0.8rem`), micro-check radio answers (`0.86rem`), and masthead buttons (`0.78rem`).
- **Mono Formula** (`mono-formula`, 400 weight, `0.96rem`, `1.5` line-height): Horizontally scrollable mathematical expressions (`.eq`) using inline subscripts, superscripts, and semantic role spans.
- **Mono Meta** (`mono-meta`, 500–600 weight, `0.74rem`, `1.4` line-height, `0.04em`–`0.08em` tracking, `tabular-nums`): arXiv identifiers, module tags, reading-time badges, simulation readouts (`0.8rem`), slider readouts (`0.78rem`), and color legends (`0.73rem`).

### Named Rules
**The No-Eyebrow Rule.** Page and module openers lead directly with the bold `Bitter` guiding-question `<h1>`; module numbers, paper summaries, and reading times sit cleanly beneath the headline in `JetBrains Mono`.

**The Tabular Telemetry Rule.** All live simulation readouts, slider counters, progress percentages, and paper citations render in `JetBrains Mono` with `font-variant-numeric: tabular-nums` so columns never jitter during real-time manipulation.

## Layout

Atlas JEPA organizes content on an editorial broadsheet grid capped at `1320px` (`max-w-[1320px]`), centered with fluid horizontal gutters (`16px` mobile, `24px` at `640px`, `32px` at `1024px`).

- **Primary Module Composition (`>=1024px`):** Asymmetric two-column broadsheet layout (`grid-cols-[minmax(0,1fr)_328px]`). The left reading and experimentation column holds `36px` right padding (`lg:pr-9`) and `64px` bottom breathing room (`pb-16`); the right `328px` continuous Slate Rail separates via a full-height `1px` vertical hairline and houses a sticky study stack (`top: 132px`) beneath the masthead and synoptic ledger. Below `1024px`, the study rail stacks cleanly beneath the article behind a full-width `1px` horizontal border.
- **Opener & Synchronized Depth Anchor:** Inside the module header, the guiding-question `<h1>` and its mono metadata row align beside the bordered 3-layer depth switcher (`xl:flex-row xl:items-end xl:justify-between` at `>=1280px`, stacking cleanly below `1280px`).
- **Prose & Summary Split:** Within the Intuition stratum, the primary experiment spans full column width, followed by a `1px` hairline divider into a two-column reading band (`md:grid-cols-[minmax(0,1.45fr)_minmax(240px,1fr)]`) pairing the `65ch` `.prose-col` with the `En 30 segundos` quick-synthesis aside.
- **Synoptic Navigation & Mobile Collapse:** On desktop (`>=1024px`), a `6`-track horizontal ledger (`grid-cols-[repeat(5,minmax(0,1fr))_auto]`) beneath a broadsheet double-rule displays all 5 modules plus the `Mapa` view in one scannable band. Below `1024px`, it collapses into a compact sticky location bar (`border-t-2 border-line-strong`) paired with a left slide-over index drawer (`max-w-[330px]`).
- **Topology & Table Views:** The Concept Map renders 2 sequential core pillars (`md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]`) feeding a desktop hairline SVG branch fork into 3 equal branch columns (`md:grid-cols-3`). The optional `LabGuide` view switches from an editorial ledger table (`>=768px`) to stacked full-width cards (`<768px`) with zero horizontal overflow.
- **Spacing Rhythm & Breakpoints:** Micro gaps use `4px`–`8px`; component internals use `16px`–`20px`; stratum divisions use `24px`–`32px` (`space-y-8` between major blocks); major footer and cross-module bands breathe at `40px` (`mt-10`). Active breakpoints are `521px` (compact demo internal split), `640px` (`sm`), `768px` (`md`), `1024px` (`lg`), and `1280px` (`xl`).

### Named Rules
**The Manipulation-First Stratum Rule.** Inside every module's default Intuition layer, the interactive experiment band opens immediately beneath the broadsheet double-rule at full column width, preceding explanatory prose, synthesis bullets, and formulas.

## Elevation & Depth

Atlas JEPA is a **flat-by-default paper-and-rule system**. Inline surfaces — simulation frames, equation blocks, micro-checks, paper cards, summary asides, concept cards, and synoptic navigation cells — carry **no drop shadows** at rest or on hover. Visual separation is achieved strictly through three flat tonal steps (Newsprint Paper `#f6f7f8` ground, Broadsheet White `#ffffff` primary panels, Slate Rail `#eef1f5` secondary study chrome), crisp `1px` hairlines (`--line`), and authoritative top-edge borders (`2px`–`3px` solid rules plus the signature `3px + 3px air + 1px` `.rule-double`).

Depth via elevation appears exclusively for modal overlay drawers (`ReferenceDrawer` and `MobileNavDrawer`), which detach from the reading plane at `z-50` over a `60%` deep-navy scrim (`bg-masthead/60`) framed by a strong `1px` edge rule (`--line-strong`) and a heavy lateral shadow. The sticky header sits at `z-30` with a flat `1px` bottom border and no drop shadow.

### Shadow Vocabulary
- **Drawer Overlay (`drawer-overlay`)** (`box-shadow: 0 25px 50px -12px rgb(0 0 0 / 0.25)`): Reserved strictly for modal slide-over panels (`ReferenceDrawer`, `MobileNavDrawer`) above the `60%` deep-navy backdrop scrim.
- **Map Tab Active Indicator (`map-tab-indicator`)** (`box-shadow: inset 0 3px 0 0 var(--pred)`): Flat inset top stroke on the active `Mapa` synoptic cell to signal selection without shifting cell height.

### Named Rules
**The Paper-And-Rule Rule.** Inline containers stay completely flat at rest and on hover; establish hierarchy through tonal surface stepping, `1px` hairlines, and heavy top rules instead of drop shadows.

## Shapes

Atlas JEPA uses crisp, architectural press geometry where rectangular strata meet lightly chamfered tactile controls:

- **Sharp Structural Containers (`0px` radius):** All primary editorial blocks — `.demo` simulation frames, `.eq-block` equation bands, `MicroCheck` panels, `En 30 segundos` asides, paper citation articles, `ConceptMap` cards, synoptic ledger cells, the study rail, and slide-over drawers — keep square `0px` corners.
- **Micro-Chamfered Badges & Tracks (`2px` radius):** Compact non-interactive indicators — progress bar tracks and fills, `9px × 9px` color legend swatches, semantic rail swatches, and module group tags — use a minimal `2px` chamfer.
- **Tactile Controls (`3px` radius):** Every clickable button, `.chip`, depth-switcher tab, masthead utility control, micro-check radio option, feedback box, paper role pill, and numbered `.key-list` square (`24px × 24px`) uses a crisp `3px` corner radius — never rounded pills.
- **Media & Diagram Viewports (`4px` radius):** Rendered `<canvas>` elements and SVG architecture diagram nodes (`CompareDiagram`, `LecunDiagram`) use a `4px` corner radius to distinguish graphical artifacts softly from editorial containers.
- **Top-Border Accent Grammar:** Semantic categorization lives exclusively on the **top border** (`3px` solid `--pred` on `.demo` and branch cards; `3px` solid `--ctx` on core pillar cards and summary asides; `3px` solid `--ok` on completed concept cards; `3px` solid `--tgt` on critical notes; `2px` solid `--line-strong` on equation blocks, micro-checks, and primary paper cards). Colored left-border callout stripes are absent by design.
- **Broadsheet Double-Rule (`.rule-double`):** A `3px` solid `--line-strong` top border paired with a `1px` `--line` hairline suspended `3px` below via a `linear-gradient` background, separating module openers, synoptic ledgers, and footer navigation bands.
- **Authored Iconography (`Icon.svelte`):** All 16 interface icons share a `20 × 20` SVG `viewBox`, `1.6px` stroke weight, `round` caps and joins, and `currentColor` inheritance (with solid fills only on `play` and `pause`), replacing raw Unicode glyphs across the interface.

## Components

Every component feels like precision scientific stationery: square-edged containers, quiet borders that sharpen to Deep Navy on hover, instant tactile state contrast, and concise `150ms`–`220ms` `cubic-bezier(0.22, 1, 0.36, 1)` motion that disarms completely under `prefers-reduced-motion: reduce`.

### Buttons & Chips
Tactile, low-profile rectangular controls built for repeated simulation manipulation and clean navigation.
- **Shape:** Micro-chamfered rectangle (`3px` radius, `1px` border).
- **Default (`.chip`):** Newsprint Paper background (`#f6f7f8`), Deep Navy text (`#101926`), Hairline Rule border (`#cbd5e1`), `7px 13px` padding, `0.85rem` semi-bold `Public Sans`, `6px` inline icon gap.
- **Pressed / Selected (`.chip[aria-pressed="true"]`):** Inverts cleanly to Deep Navy fill (`#101926`) with Newsprint Paper ink (`#f6f7f8`) and Deep Navy border; used in exclusive `<Chips />` control groups.
- **Primary Action (`.chip.go`):** Prediction Violet background (`#6d28d9`), Broadsheet White ink (`#ffffff`), Prediction Violet border. Used sparingly for primary simulation triggers (`Nuevas máscaras`) and forward module progression (`Siguiente`).
- **Hover / Focus / Disabled:** Borders sharpen to Deep Navy (`150ms cubic-bezier(0.22, 1, 0.36, 1)`); primary chips brighten slightly (`filter: brightness(1.08)`); keyboard focus draws a crisp `2px` solid Prediction Violet outline (`outline-offset: 2px`); disabled state drops to `0.45` opacity with `not-allowed` cursor.
- **Masthead Utility Controls:** Transparent fill on Deep Navy with `1px` Masthead Rule border (`#243247`), `6px 10px` padding, `0.78rem` medium weight, sharpening border to Masthead Muted (`#9eb0c6`) on hover.

### Inputs & Simulation Controls
Minimalist instrument controls designed for live scientific telemetry without form clutter.
- **Range Sliders (`.slider`):** Inline `JetBrains Mono` (`0.78rem`, `tabular-nums`, Slate Muted) label paired with native `<input type="range">` capped at `min(240px, 100%)` width and styled via `accent-color: var(--pred)`.
- **Tabular Readouts & Legends (`.readout`, `.legend`):** Monospace stacked metrics (`0.8rem`, bold Deep Navy values) and color-key legends (`0.73rem` mono) prefixed with `9px × 9px` (`2px` radius) semantic pigment swatches.
- **Keyboard-Accessible Canvases:** Interactive `<canvas>` viewports accept `tabindex="0"` and arrow/Enter controls, rendering a high-contrast dual-ring cursor (Broadsheet White outer stroke + Prediction Violet inner stroke) when focused.

### Navigation (Masthead & Synoptic Ledger)
Authoritative two-tier sticky wayfinding that surfaces the entire curriculum topology without sidebars.
- **Top Masthead (`z-30`):** Full-width Deep Navy bar (`#101926`), `Bitter` extra-bold `1.22rem` (`-0.02em` tracking) `Atlas JEPA` wordmark, vertical Masthead Rule divider into mono progress telemetry (`5 módulos · 2020–2026 · X/5 completados`), and right-aligned triggers for `Del paper al código`, `Notas laterales`, theme toggle, and mobile `Índice`.
- **Desktop Synoptic Ledger (`>=1024px`):** Opens below `.rule-double` as a hairline-divided `6`-column horizontal strip (`5` modules + `Mapa`). Each cell shows group label + Verified Green checkmark if completed, bold `0.86rem` short title, and truncated mono paper list. Active module cells shift to Context Tint (`#eff4ff`) with Context Blue label; the last-visited inactive module carries a flush top-right Context Blue `Última visita` bookmark flag with a `10px` bookmark icon.
- **Mobile Navigation (`<1024px`):** Replaces the synoptic strip with a compact Slate Rail sticky bar (`border-t-2 border-line-strong`) displaying current module title, completion check, `Mapa` shortcut button, and `X/5` counter; tapping `Índice` opens a `330px` left slide-over drawer (`MobileNavDrawer`) grouping `Base troncal` and `Ramas independientes`.

### Synchronized Depth Switcher
Compact three-layer stratum control anchoring progressive disclosure inside every module header.
- **Structure:** Square `0px` Broadsheet White container with `1px` Hairline Rule border and `8px` padding, displaying an uppercase `0.68rem` mono `CAPA DE PROFUNDIDAD` label with a `12px` `layers` icon above a `role="tablist"` row (`1. Intuición`, `2. Matemática`, `3. Papers`).
- **States:** Inactive tabs sit on Newsprint Paper with Slate Muted ink and `1px` Hairline Rule (`3px` radius, `6px 10px` padding, `0.8rem` semi-bold), sharpening border and ink to Deep Navy on hover; the active tab (`aria-selected="true"`) inverts to Deep Navy fill with Newsprint Paper ink. Switching tabs animates the stratum with `.stratum-enter` (`220ms`, `4px` upward reveal).

### Interactive Simulation Stratum
The focal centerpiece of every module — framed like a scientific figure plate rather than a floating widget.
- **Corner & Border:** Sharp `0px` corners, Broadsheet White background (`#ffffff`), `1px` Hairline Rule perimeter, and a signature `3px` Prediction Violet top bar.
- **Internal Anatomy:** `18px 20px` padding; `.demo-head` flex header (`Bitter` `1.08rem` bold title + `0.84rem` Slate Muted interaction hint above a `1px` bottom rule); responsive `<canvas>` (`4px` radius, HiDPI DPR-scaled up to `2.5×`) or `svg.diagram`; `.controls` chip/slider toolbar (`14px` top margin); and a `0.9rem` `Public Sans` `<figcaption>` summarizing the takeaway.

### Cards, Equations & Study Rail
Flat, hairline-ruled editorial containers organized for rapid scanning and uncluttered technical study.
- **Equation Blocks (`.eq-block`):** Broadsheet White, `0px` corners, `1px` Hairline Rule, `2px` Deep Navy top border, `16px 18px` padding, horizontally scrollable `0.96rem` `JetBrains Mono` equations with inline `.k-ctx`, `.k-tgt`, and `.k-pred` role highlights and `0.92rem` muted explanatory notes.
- **Summary Aside (`En 30 segundos`):** Broadsheet White, `0px` corners, `1px` border, `3px` Context Blue top accent, `16px` padding, housing `.key-list` items keyed by `24px × 24px` (`3px` radius) Deep Navy monospace counters.
- **Concept Map Cards:** Broadsheet White interactive buttons (`0px` corners, `20px` padding, `1px` border sharpening to Deep Navy on hover) carrying a `3px` top rule coded by topology: Context Blue for core pillars, Prediction Violet for independent branches, or Verified Green once completed.
- **Continuous Study Rail (`328px`):** Recessed Slate Rail background with hairline-divided flush sections (`border-t border-line pt-5`, no nested cards) holding the Micro-Check, semantic color legend, organic next-step list, and `Cajón lateral` quick buttons (`MC-JEPA`, `V-JEPA 2.1`, `jepa-lab`).
- **Slide-Over Reference Drawer (`ReferenceDrawer`):** `max-w-[540px]` right-docked modal sheet over `bg-masthead/60` with `1px` `--line-strong` left edge, `shadow-2xl`, Broadsheet White header, Slate Rail 3-tab switcher (`MC-JEPA`, `V-JEPA 2.1`, `jepa-lab`), and scrollable Newsprint Paper body supporting Escape-key dismissal.

### Comprehension Micro-Check
Atlas JEPA's signature lightweight self-verification block — positioned at the top of the study rail to validate intuition without gamified noise.
- **Container:** Broadsheet White, `0px` corners, `1px` Hairline Rule, `2px` Deep Navy top rule, `16px` internal padding.
- **Header:** `Bitter` `1rem` bold guiding question paired with a `Listo` completion pill (`3px` radius, Verified Tint background, Verified Green text and `12px` check icon) once verified.
- **Radio Options (`role="radiogroup"`):** Full-width `3px`-radius buttons (`8px 12px` padding, `0.86rem` left-aligned) resting on Newsprint Paper with Hairline Rule border; selecting an answer shifts the chosen option and the `role="status"` feedback panel below it to Verified Green/Tint (`--ok` / `--ok-soft`, semi-bold) or Error Crimson/Tint (`--bad` / `--bad-soft`).
- **Escape Hatch:** An understated underlined text button (`Marcar módulo como leído sin responder`, `0.78rem` muted) lets self-directed readers track progress without forced quizzing.

## Do's and Don'ts

### Do:
- **Do** open every module and view directly with a bold `Bitter` guiding-question `<h1>` and place its `JetBrains Mono` metadata strip cleanly underneath (The No-Eyebrow Rule).
- **Do** anchor interactive simulations directly beneath the `.rule-double` broadsheet divider at full primary column width before presenting prose or formulas (The Manipulation-First Stratum Rule).
- **Do** use `--ctx` (`#1d4ed8` / `#6ea2ff`), `--tgt` (`#b45309` / `#f5b041`), and `--pred` (`#6d28d9` / `#c098ff`) strictly for visible context, hidden/future target, and latent prediction across both DOM text and `<canvas>` drawings via `palette.ts` (The Semantic Pigment Rule).
- **Do** separate structural containers with flat tonal contrast (`--bg`, `--surface`, `--rail`), `1px` `--line` hairlines, and `2px`–`3px` top borders while keeping corners at `0px` on containers and `3px` on interactive controls (The Paper-And-Rule Rule).
- **Do** format every live metric, slider value, arXiv citation, and progress counter in `JetBrains Mono` with `tabular-nums`, and keep prose columns capped at `65ch` (The Tabular Telemetry Rule).
- **Do** wire every interactive `<canvas>` and diagram for keyboard operability (`tabindex="0"`, arrow/Enter handling, explicit pause controls) and respect `prefers-reduced-motion: reduce`.

### Don't:
- **Don't** place uppercase eyebrow kickers above `<h1>` headings or wrap modules inside a collapsible left-hand sidebar documentation template.
- **Don't** use colored left-border callout stripes (`border-left: 3px/4px solid ...`) on cards, notes, or equations — broadsheet semantic accents belong exclusively on the top border.
- **Don't** add drop shadows (`box-shadow`) to inline simulation frames, cards, equation blocks, micro-checks, or hover states; shadows are restricted to modal slide-over drawers.
- **Don't** round structural containers or use pill-shaped buttons (`>4px` radius); `4px` is the upper ceiling and belongs strictly to `<canvas>` viewports and SVG diagram nodes.
- **Don't** hardcode hex values or generic `'sans-serif'` fonts inside `<canvas>` scripts — always read active `:root` tokens through `palette.ts` so dark mode and brand typography stay synchronized.
- **Don't** introduce raw Unicode emoji or ad-hoc icon glyphs for UI controls — extend `Icon.svelte` using its unified `20 × 20` `1.6px`-stroke SVG grammar.
