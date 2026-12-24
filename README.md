# learning-JEPA

Proyecto para aprender la arquitectura JEPA (*Joint-Embedding Predictive Architecture*) y su evolución hasta diciembre de 2026 de forma orgánica e interactiva.

## Atlas JEPA (web)

Guía interactiva abierta, en español, organizada en **5 módulos conceptuales** (2 pilares troncales + 3 ramas explorables en cualquier orden), con una **Caja de Fundamentos** opcional bajo demanda (`F1`–`F8`), **28 simulaciones interactivas** en `<canvas>` y SVG, divulgación progresiva en 3 capas (*Intuición · Matemática · Papers*), micro-chequeos de comprensión, progreso en `localStorage`, matriz de convergencia, proyectos de investigación propia y cajón lateral de variantes y lecturas recientes.

Stack: **Svelte 5** (runes) + **Vite** + **Tailwind CSS 4** + TypeScript, con **pnpm**, despliegue listo para **Cloudflare Workers Assets** (`wrangler.jsonc`) y cero dependencias de runtime.

```bash
pnpm install
pnpm dev         # servidor de desarrollo
pnpm build       # genera dist/ (base: './' + hash-routing portable)
pnpm preview     # sirve dist/
pnpm check       # svelte-check + TypeScript
pnpm cf:preview  # previsualización local con Wrangler
pnpm cf:deploy   # build y despliegue en Cloudflare
```

### Estructura

```
src/
  App.svelte               # enrutamiento por hash (#/modulo/..., #/mapa, #/fundamentos, #/practica)
  app.css                  # tokens editoriales (claro/oscuro) expuestos con @theme inline
  lib/
    curriculum.ts          # definición de los 5 módulos y sus relaciones
    store.svelte.ts        # estado reactivo, hash-routing, tema y progreso en localStorage
    Masthead.svelte        # cabecera editorial + tira sinóptica + barra compacta móvil
    ModuleShell.svelte     # plantilla de módulo con capas de profundidad y panel de estudio
    MicroCheck.svelte      # micro-chequeos de comprensión con retroalimentación inmediata
    ReferenceDrawer.svelte # cajón lateral (MC-JEPA, V-JEPA 2.1, Atascados/Unstick, Radar nov–dic 2026)
    MobileNavDrawer.svelte # cajón de navegación móvil
    Icon.svelte            # sistema de iconos SVG de trazo uniforme
    Chips.svelte           # controles segmentados accesibles
    palette.ts             # lectura de tokens CSS para dibujar en <canvas>
    canvas.ts              # canvas HiDPI fluido y bucle rAF bajo demanda
    scene.ts               # escena sintética compartida
  modules/                 # 5 módulos conceptuales + ConceptMap + FoundationsLab + LabGuide
  demos/                   # 28 simulaciones interactivas (12 clásicas + 8 fundamentos + 8 de 2026)
wrangler.jsonc             # configuración de despliegue en Cloudflare
```

Código de color semántico en todo el sitio: azul = contexto (lo visible), ámbar = objetivo (lo oculto o futuro), violeta = predicción (vector latente estimado).

## Estructura conceptual (5 módulos)

| Módulo | Rol | Papers agrupados | Demos integradas |
|---|---|---|---|
| **01 · El Núcleo Latente** | Troncal | Idea · Por dentro · I-JEPA (2023) | `HeroDemo`, `CompareDiagram`, `IjepaDemo`, `PipelineDemo` |
| **02 · Evitar el Colapso** | Troncal | BYOL (2020) · VICReg (2021/22) · LeJEPA (2025) · S-JEPA (nov 2026) | `CollapseDemo`, `SigregDemo`, `SjepaDemo` |
| **03 · Modalidades y Máscaras** | Rama A | I-JEPA · A-JEPA (2023) · V-JEPA (2024) · Causal-JEPA / C-JEPA (2026) · *MC-JEPA en cajón lateral* | `VjepaDemo`, `AjepaDemo`, `CjepaDemo`, `IjepaDemo`, `McDemo` |
| **04 · World Models y Acción** | Rama B | LeCun AMI (2022) · V-JEPA 2 / 2-AC (2025) · H-JEPA (oct 2026) · Contrafácticos (nov 2026) · Saltos cortos (dic 2026) · *V-JEPA 2.1 y Unstick en cajón lateral* | `PlanningDemo`, `HjepaDemo`, `HopsDemo`, `CounterfactualDemo`, `LecunDiagram`, `StallDemo` |
| **05 · Lenguaje y Geometría** | Rama C | LLM-JEPA (2025) · VL-JEPA (2025/26) · Platonic JEPA (oct 2026) · *Nota crítica nov 2026* | `PlatonicDemo`, `VljepaDemo`, `LlmJepaDemo` |

## Vistas complementarias bajo demanda

- **Mapa conceptual y convergencia (`#/mapa`)**: grafo de dependencias (2 pilares → 3 ramas) + matriz interactiva de los 4 problemas comunes de JEPA.
- **Caja de Fundamentos (`#/fundamentos`)**: 8 bases matemáticas y de ML interactivas (`F1`–`F8`: vectores/normas, gradiente, gaussiana, entropía/KL, CEM, Transformers/ViT, familias SSL y colapso con números).
- **Práctica e investigación (`#/practica`)**: ruta práctica de 6 fases (`jepa-lab`) + 7 proyectos de investigación personal filtrables por hardware (`CPU / Colab / GPU`).
- **Cajón lateral**: `MC-JEPA (2023)`, `V-JEPA 2.1 (2026)`, `Atascados / Unstick (2026)` y radar filtrable de 10 lecturas nov–dic 2026.
