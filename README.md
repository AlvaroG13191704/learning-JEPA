# learning-JEPA

Proyecto para aprender la arquitectura JEPA (*Joint-Embedding Predictive Architecture*) y su evolución hasta finales de 2026 de forma orgánica e interactiva.

## Atlas JEPA (web)

Guía interactiva abierta, en español, organizada en **5 módulos conceptuales** (2 pilares troncales + 3 ramas explorables en cualquier orden), con **15 simulaciones interactivas** en `<canvas>` y SVG, divulgación progresiva en 3 capas (*Intuición · Matemática · Papers*), micro-chequeos de comprensión, progreso guardado en `localStorage` y una sección práctica opcional (*Del paper al código*).

Stack: **Svelte 5** (runes) + **Vite** + **Tailwind CSS 4** + TypeScript, con **pnpm** y cero dependencias de runtime.

```bash
pnpm install
pnpm dev       # servidor de desarrollo
pnpm build     # genera dist/ (base: './' + hash-routing portable)
pnpm preview   # sirve dist/
pnpm check     # svelte-check + TypeScript
```

### Estructura

```
src/
  App.svelte              # enrutamiento por hash (#/modulo/..., #/mapa, #/practica)
  app.css                 # tokens editoriales (claro/oscuro) expuestos con @theme inline
  lib/
    curriculum.ts         # definición de los 5 módulos y sus relaciones
    store.svelte.ts       # estado reactivo, hash-routing, tema y progreso en localStorage
    Masthead.svelte       # cabecera editorial + tira sinóptica + barra compacta móvil
    ModuleShell.svelte    # plantilla de módulo con capas de profundidad y panel de estudio
    MicroCheck.svelte     # micro-chequeos de comprensión con retroalimentación inmediata
    ReferenceDrawer.svelte # cajón lateral (MC-JEPA, V-JEPA 2.1, acceso a jepa-lab)
    MobileNavDrawer.svelte # cajón de navegación móvil
    Icon.svelte           # sistema de iconos SVG de trazo uniforme
    Chips.svelte          # controles segmentados accesibles
    palette.ts            # lectura de tokens CSS para dibujar en <canvas>
    canvas.ts             # canvas HiDPI fluido y bucle rAF bajo demanda
    scene.ts              # escena sintética compartida
  modules/                # 5 módulos conceptuales + ConceptMap + LabGuide
  demos/                  # 15 simulaciones interactivas (12 clásicas mejoradas + C-JEPA, H-JEPA, VL-JEPA)
```

Código de color semántico en todo el sitio: azul = contexto (lo visible), ámbar = objetivo (lo oculto o futuro), violeta = predicción (vector latente estimado).

## Estructura conceptual (5 módulos)

| Módulo | Rol | Papers agrupados | Demos interactivas |
|---|---|---|---|
| **01 · El Núcleo Latente** | Troncal | Idea · I-JEPA (2023) | `HeroDemo`, `CompareDiagram`, `IjepaDemo` |
| **02 · Evitar el Colapso** | Troncal | BYOL (2020) · VICReg (2021/22) · LeJEPA (2025) | `CollapseDemo`, `SigregDemo` |
| **03 · Modalidades y Máscaras** | Rama A | I-JEPA · A-JEPA (2023) · V-JEPA (2024) · Causal-JEPA / C-JEPA (2026) · *MC-JEPA en cajón lateral* | `VjepaDemo`, `AjepaDemo`, `CjepaDemo`, `IjepaDemo`, `McDemo` |
| **04 · World Models y Acción** | Rama B | LeCun AMI (2022) · V-JEPA 2 / 2-AC (2025) · H-JEPA (2026) · *V-JEPA 2.1 en cajón lateral* | `PlanningDemo`, `HjepaDemo`, `LecunDiagram` |
| **05 · Lenguaje y Geometría** | Rama C | LLM-JEPA (2025) · VL-JEPA (2025/26) · Platonic JEPA (oct 2026) · *Nota crítica nov 2026* | `PlatonicDemo`, `VljepaDemo`, `LlmJepaDemo` |

## Ruta práctica opcional (`Del paper al código`)

Accesible desde `#/practica` sin interrumpir la lectura conceptual:

1. Mini I-JEPA en CIFAR-10 (ViT-Tiny, EMA, máscaras multi-bloque).
2. Anti-colapso comparado: EMA vs. VICReg vs. SIGReg (LeJEPA).
3. Audio (A-JEPA).
4. Video (V-JEPA, tubos 3D y nota comparativa MC-JEPA).
5. Modelo del mundo con acciones (V-JEPA 2-AC y jerarquía H-JEPA).
6. Texto, visión-lenguaje y buenas vs. malas vistas (LLM-JEPA, VL-JEPA, Platonic JEPA).
