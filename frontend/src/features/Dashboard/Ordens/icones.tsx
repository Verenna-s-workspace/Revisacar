import type { ReactNode } from 'react';

// Lucide (24px, traço 1,75), desenhados em 16px como no Figma.
export { IcBuscar, IcFiltros, IcMais, IcSetaEsq, IcSetaDir, IcReticencias, IcEditar, IcLixeira } from '../../../components/icons/comuns';

const base = {
  width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
  strokeWidth: 1.75, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

export const IcAbrir: ReactNode = (
  <svg {...base}><path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /></svg>
);
