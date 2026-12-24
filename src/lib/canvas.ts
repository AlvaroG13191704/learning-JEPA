import { onThemeChange } from './palette';

export const reduceMotion =
  typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export type Ctx = CanvasRenderingContext2D;
export interface Sized { w: number; h: number }

/** Prepara un canvas con tamaño lógico w×h, nitidez HiDPI y ajuste fluido sin desborde en móvil. */
export function setupCanvas(cv: HTMLCanvasElement, w: number, h: number): Ctx {
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  cv.style.width = '100%';
  cv.style.maxWidth = w + 'px';
  cv.style.height = 'auto';
  cv.style.aspectRatio = `${w} / ${h}`;
  const ctx = cv.getContext('2d')!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  (cv as HTMLCanvasElement & { _size: Sized })._size = { w, h };
  return ctx;
}

/** Coordenadas lógicas de un evento de puntero sobre el canvas (aunque CSS lo escale). */
export function pointerPos(cv: HTMLCanvasElement, e: MouseEvent): [number, number] {
  const r = cv.getBoundingClientRect();
  const { w, h } = (cv as HTMLCanvasElement & { _size: Sized })._size;
  return [((e.clientX - r.left) * w) / r.width, ((e.clientY - r.top) * h) / r.height];
}

export const rnd = (a: number, b: number) => a + Math.random() * (b - a);
export function gauss() {
  let u = 0, v = 0;
  while (!u) u = Math.random();
  while (!v) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/* ---- Bucle de animación bajo demanda: solo corre mientras haya una demo animada visible ---- */
interface Demo { el: Element; tick?: (dt: number, t: number) => void; draw?: () => void; visible: boolean }
const demos = new Set<Demo>();
let io: IntersectionObserver | null = null;
let rafId: number | null = null;
let last = 0;

function hasActiveTick() {
  for (const d of demos) if (d.visible && d.tick) return true;
  return false;
}

function ensureLoop() {
  if (rafId !== null || !hasActiveTick()) return;
  last = performance.now();
  rafId = requestAnimationFrame(frame);
}

function frame(t: number) {
  rafId = null;
  const dt = Math.min(0.05, (t - last) / 1000);
  last = t;
  let keepGoing = false;
  for (const d of demos) {
    if (d.visible && d.tick) {
      d.tick(dt, t / 1000);
      keepGoing = true;
    }
  }
  if (keepGoing) rafId = requestAnimationFrame(frame);
}

/** Registra una demo: `tick` corre mientras esté visible, `draw` al cambiar de tema. Devuelve limpieza. */
export function registerDemo(el: Element, tick?: Demo['tick'], draw?: Demo['draw']) {
  io ??= new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        for (const d of demos) if (d.el === e.target) d.visible = e.isIntersecting;
      });
      ensureLoop();
    },
    { rootMargin: '100px' },
  );
  const d: Demo = { el, tick, draw, visible: false };
  demos.add(d);
  io.observe(el);
  const off = draw ? onThemeChange(draw) : () => {};
  return () => {
    demos.delete(d);
    io?.unobserve(el);
    off();
    if (!hasActiveTick() && rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };
}
