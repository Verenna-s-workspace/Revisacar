import type { ReactNode } from 'react';

export { IcBuscar, IcFiltros, IcMais, IcSetaEsq, IcSetaDir, IcReticencias, IcEditar, IcLixeira, IcCheck } from '../../../components/icons/comuns';

const base = {
  width: 16,
  height: 16,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

/** Liga/desliga (ativar ou desativar um serviço do catálogo). */
export const IcLigar: ReactNode = (
  <svg {...base}>
    <path d="M12 2v10M18.36 6.64a9 9 0 1 1-12.73 0" />
  </svg>
);
