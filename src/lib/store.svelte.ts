import { isModuleId, type DepthLayer, type ModuleId } from './curriculum';

export type AppRoute =
  | { view: 'module'; moduleId: ModuleId }
  | { view: 'map' }
  | { view: 'foundations' }
  | { view: 'lab' };

export type DrawerMode = 'none' | 'reference' | 'mobile-nav';
export type RefTab = 'mc-jepa' | 'vjepa-21' | 'unstick' | 'radar' | 'jepa-lab';

const STORAGE_COMPLETED = 'atlas-jepa:completed:v2';
const STORAGE_BOOKMARK = 'atlas-jepa:bookmark:v2';
const STORAGE_THEME = 'atlas-jepa:theme:v2';

function safeGet(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}

function safeSet(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch { /* ignore restricted storage */ }
}

function parseHash(hash: string): AppRoute {
  const clean = hash.replace(/^#\/?/, '').trim();
  if (clean === 'mapa') return { view: 'map' };
  if (clean === 'fundamentos') return { view: 'foundations' };
  if (clean === 'practica') return { view: 'lab' };
  const match = clean.match(/^modulo\/([a-z-]+)$/);
  if (match && isModuleId(match[1])) return { view: 'module', moduleId: match[1] };
  return { view: 'module', moduleId: 'nucleo' };
}

function routeToHash(r: AppRoute): string {
  if (r.view === 'map') return '#/mapa';
  if (r.view === 'foundations') return '#/fundamentos';
  if (r.view === 'lab') return '#/practica';
  return `#/modulo/${r.moduleId}`;
}

function loadCompleted(): Record<ModuleId, boolean> {
  const base: Record<ModuleId, boolean> = {
    nucleo: false,
    colapso: false,
    modalidades: false,
    'world-models': false,
    lenguaje: false,
  };
  const raw = safeGet(STORAGE_COMPLETED);
  if (!raw) return base;
  try {
    const parsed = JSON.parse(raw) as Partial<Record<ModuleId, boolean>>;
    for (const k of Object.keys(base) as ModuleId[]) {
      if (typeof parsed[k] === 'boolean') base[k] = parsed[k]!;
    }
  } catch { /* ignore corrupted storage */ }
  return base;
}

function loadBookmark(): ModuleId {
  const raw = safeGet(STORAGE_BOOKMARK);
  return raw && isModuleId(raw) ? raw : 'nucleo';
}

function loadTheme(): 'light' | 'dark' {
  const saved = safeGet(STORAGE_THEME);
  if (saved === 'light' || saved === 'dark') return saved;
  if (typeof window !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
  return 'light';
}

function createStore() {
  const initialRoute: AppRoute = typeof window !== 'undefined'
    ? parseHash(window.location.hash)
    : { view: 'module', moduleId: 'nucleo' };
  const initialTheme: 'light' | 'dark' = typeof window !== 'undefined' ? loadTheme() : 'light';
  const initialBookmark: ModuleId = initialRoute.view === 'module'
    ? initialRoute.moduleId
    : (typeof window !== 'undefined' ? loadBookmark() : 'nucleo');

  let route = $state<AppRoute>(initialRoute);
  let depth = $state<DepthLayer>('intuicion');
  let completed = $state<Record<ModuleId, boolean>>(typeof window !== 'undefined' ? loadCompleted() : {
    nucleo: false, colapso: false, modalidades: false, 'world-models': false, lenguaje: false,
  });
  let bookmark = $state<ModuleId>(initialBookmark);
  let theme = $state<'light' | 'dark'>(initialTheme);
  let drawer = $state<DrawerMode>('none');
  let refTab = $state<RefTab>('mc-jepa');

  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = initialTheme;
  }

  if (typeof window !== 'undefined') {
    if (initialRoute.view === 'module') {
      safeSet(STORAGE_BOOKMARK, initialRoute.moduleId);
    }
    window.addEventListener('hashchange', () => {
      const next = parseHash(window.location.hash);
      route = next;
      if (next.view === 'module') {
        bookmark = next.moduleId;
        safeSet(STORAGE_BOOKMARK, next.moduleId);
      }
      drawer = 'none';
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    });
  }

  const completedCount = $derived(Object.values(completed).filter(Boolean).length);

  function goTo(next: AppRoute) {
    route = next;
    if (next.view === 'module') {
      bookmark = next.moduleId;
      safeSet(STORAGE_BOOKMARK, next.moduleId);
      depth = 'intuicion';
    }
    drawer = 'none';
    if (typeof window !== 'undefined') {
      const targetHash = routeToHash(next);
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }

  function goModule(id: ModuleId, targetDepth?: DepthLayer) {
    goTo({ view: 'module', moduleId: id });
    if (targetDepth) depth = targetDepth;
  }

  function setDepth(next: DepthLayer) {
    depth = next;
  }

  function markCompleted(id: ModuleId, done = true) {
    completed = { ...completed, [id]: done };
    safeSet(STORAGE_COMPLETED, JSON.stringify(completed));
  }

  function toggleTheme() {
    theme = theme === 'dark' ? 'light' : 'dark';
    safeSet(STORAGE_THEME, theme);
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.theme = theme;
    }
  }

  function openReference(tab: RefTab = 'mc-jepa') {
    refTab = tab;
    drawer = 'reference';
  }

  function toggleMobileNav() {
    drawer = drawer === 'mobile-nav' ? 'none' : 'mobile-nav';
  }

  function closeDrawer() {
    drawer = 'none';
  }

  return {
    get route() { return route; },
    get depth() { return depth; },
    get completed() { return completed; },
    get completedCount() { return completedCount; },
    get bookmark() { return bookmark; },
    get theme() { return theme; },
    get drawer() { return drawer; },
    get refTab() { return refTab; },
    set refTab(v: RefTab) { refTab = v; },
    goTo,
    goModule,
    setDepth,
    markCompleted,
    toggleTheme,
    openReference,
    toggleMobileNav,
    closeDrawer,
  };
}

export const atlas = createStore();
