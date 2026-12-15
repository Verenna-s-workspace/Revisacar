import { useSyncExternalStore } from 'react';

/** Breakpoints do app (px). Mantenha em sincronia com os @media dos .css:
 *  639/640 (celular), 979/980 (desktop). */
const BREAKPOINTS = { sm: 480, md: 640, lg: 980 } as const;

type Breakpoint = 'xs' | 'sm' | 'md' | 'lg';

function getBreakpoint(w: number): Breakpoint {
  if (w < BREAKPOINTS.sm) return 'xs';
  if (w < BREAKPOINTS.md) return 'sm';
  if (w < BREAKPOINTS.lg) return 'md';   // desktop layout kicks in at exactly 980 px
  return 'lg';
}

// Uma única assinatura de resize para o app inteiro. Antes cada componente que
// chamava useResponsive() registrava o próprio listener (dezenas ao mesmo tempo).
const listeners = new Set<() => void>();
let current: Breakpoint =
  typeof window !== 'undefined' ? getBreakpoint(window.innerWidth) : 'lg';

function update() {
  const next = getBreakpoint(window.innerWidth);
  if (next !== current) {
    current = next;
    listeners.forEach(l => l());
  }
}

function subscribe(cb: () => void) {
  if (listeners.size === 0) {
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
  }
  listeners.add(cb);
  update();
  return () => {
    listeners.delete(cb);
    if (listeners.size === 0) {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
    }
  };
}

export function useResponsive() {
  const bp = useSyncExternalStore(subscribe, () => current, () => 'lg' as Breakpoint);

  return {
    bp,
    isMobile:  bp === 'xs' || bp === 'sm',
    isTablet:  bp === 'md',
    isDesktop: bp === 'lg',
    /** Celular OU tablet/celular deitado (< 980px). É o que decide usar o
     *  layout mobile (topbar + bottom nav) em vez da sidebar de 240px, que
     *  espremia o conteúdo na faixa de 640–979px. */
    isCompact: bp !== 'lg',
  };
}
