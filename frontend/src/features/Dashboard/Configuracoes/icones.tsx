import type { ReactNode } from 'react';

// Lucide (24px, traço 1,75), desenhados em 16px como no Figma.
export { IcMais, IcLixeira, IcCheck, IcAlerta } from '../../../components/icons/comuns';

const base = {
  width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
  strokeWidth: 1.75, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

export const IcInstalar: ReactNode = (
  <svg {...base}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5" /><path d="M12 15V3" /></svg>
);
