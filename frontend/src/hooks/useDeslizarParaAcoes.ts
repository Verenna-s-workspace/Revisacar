import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';

interface Gesto { id: string; x0: number; y0: number; base: number; largura: number; horizontal: boolean | null; moveu: boolean }

/**
 * Deslizar um item da lista para a esquerda e revelar as ações dele (telas mobile).
 * `classeAberta` é a classe do item aberto: um toque fora dele recolhe as ações.
 * `largura` é a da área de ações do item; 0 = o item não desliza.
 */
export function useDeslizarParaAcoes(classeAberta: string) {
  const [aberto, setAberto] = useState<string | null>(null);          // item com as ações à mostra
  const [arrasto, setArrasto] = useState<{ id: string; x: number } | null>(null);
  const gesto = useRef<Gesto | null>(null);
  const suprimirClique = useRef(false);

  // Toque fora do item aberto fecha as ações.
  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest?.(`.${classeAberta}`)) setAberto(null);
    };
    document.addEventListener('pointerdown', fora);
    return () => document.removeEventListener('pointerdown', fora);
  }, [aberto, classeAberta]);

  const aoPressionar = (e: ReactPointerEvent<HTMLElement>, id: string, largura: number) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (largura === 0) return;
    gesto.current = { id, x0: e.clientX, y0: e.clientY, base: aberto === id ? -largura : 0, largura, horizontal: null, moveu: false };
  };

  const aoMover = (e: ReactPointerEvent<HTMLElement>) => {
    const g = gesto.current;
    if (!g) return;
    const dx = e.clientX - g.x0;
    const dy = e.clientY - g.y0;
    if (g.horizontal === null) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      g.horizontal = Math.abs(dx) > Math.abs(dy);
      if (g.horizontal) e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (!g.horizontal) return;
    g.moveu = true;
    setArrasto({ id: g.id, x: Math.max(-g.largura - 24, Math.min(0, g.base + dx)) });
  };

  const aoSoltar = () => {
    const g = gesto.current;
    gesto.current = null;
    if (g?.horizontal && g.moveu) {
      const x = arrasto?.id === g.id ? arrasto.x : g.base;
      setAberto(x < -g.largura / 2 ? g.id : null);
      // O "click" que o navegador dispara depois do arrasto não deve abrir o item.
      suprimirClique.current = true;
      window.setTimeout(() => { suprimirClique.current = false; }, 60);
    }
    setArrasto(null);
  };

  /** Toque no item: com algum aberto só fecha; senão, executa `abrir`. */
  const aoTocar = (abrir: () => void) => {
    if (suprimirClique.current) return;
    if (aberto) { setAberto(null); return; }
    abrir();
  };

  /** Como desenhar o item agora. */
  const estadoDoItem = (id: string, largura: number) => {
    const arrastando = arrasto?.id === id;
    return {
      mostraAcoes: largura > 0 && (aberto === id || arrastando),
      x: arrastando ? arrasto.x : aberto === id ? -largura : 0,
      arrastando,
    };
  };

  return { aberto, setAberto, estadoDoItem, aoPressionar, aoMover, aoSoltar, aoTocar };
}
