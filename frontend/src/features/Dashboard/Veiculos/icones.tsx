import { FUNIL, OLHO, XIS, CHEVRON_DIREITA, NUVEM_ENVIO, CARTAO_ID } from '../../../components/icons/comuns';
import type { ReactNode } from 'react';

// Lucide (24px, traço 1,75), desenhados em 16px como em Ordens e Estoque.
export { IcBuscar, IcFiltros, IcMais, IcFechar, IcSetaEsq, IcSetaDir, IcReticencias, IcOlho, IcEditar, IcLixeira, IcAlerta } from '../../../components/icons/comuns';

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

export const IcUsuario: ReactNode = (
  <svg {...base}>
    <circle cx="9" cy="8" r="3.3" />
    <path d="M3.5 20a5.6 5.6 0 0 1 11 0" />
    <path d="M16 8h5M18.5 5.5v5" />
  </svg>
);

export const IcDesvincular: ReactNode = (
  <svg {...base}>
    <circle cx="9" cy="8" r="3.3" />
    <path d="M3.5 20a5.6 5.6 0 0 1 11 0" />
    <line x1="15.5" y1="5.5" x2="20.5" y2="10.5" />
    <line x1="20.5" y1="5.5" x2="15.5" y2="10.5" />
  </svg>
);

export const IcCarro: ReactNode = (
  <svg {...base}>
    <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
    <circle cx="7" cy="17" r="2" />
    <path d="M9 17h6" />
    <circle cx="17" cy="17" r="2" />
  </svg>
);

// ── Conjunto por objeto ──────────────────────────────────────────────────────

// Ícones de interface usados apenas na tela de Veículos. Seguem o mesmo estilo
// de `components/icons/Icons.tsx` (stroke currentColor, viewBox 24x24).
// As ilustrações dos carros por categoria ficam em `./ilustracoes`.

export const VeiculoIcons = {
  filter: FUNIL,
  grid: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  ),
  palette: (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22a10 10 0 1 1 0-20c5 0 9 3.5 9 8 0 2.5-2 4-4.5 4H14a1.8 1.8 0 0 0-1.2 3.1c.4.4.6.9.6 1.4 0 1.4-1.1 2.5-2.4 2.5z" />
      <circle cx="7" cy="11" r="1.2" fill="currentColor" stroke="none" /><circle cx="9.5" cy="6.5" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="15" cy="6.5" r="1.2" fill="currentColor" stroke="none" /><circle cx="17.5" cy="11" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  ),
  gauge: (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.5 17a9 9 0 1 1 15 0" /><line x1="12" y1="13" x2="15.5" y2="9" /><circle cx="12" cy="13" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  ),
  fuel: (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="22" x2="15" y2="22" /><line x1="6" y1="22" x2="6" y2="4" /><path d="M6 4h7v8H6" />
      <path d="M13 9h2.5L19 12.5V18a1.5 1.5 0 0 1-3 0v-1a1 1 0 0 0-1-1h-1" /><rect x="15.5" y="6" width="2.5" height="3.5" rx="0.5" transform="rotate(0 16.75 7.75)" />
    </svg>
  ),
  gearbox: (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="6" cy="7" r="2.3" /><circle cx="18" cy="7" r="2.3" /><circle cx="12" cy="17" r="2.3" />
      <line x1="8.1" y1="7" x2="15.9" y2="7" /><line x1="7.4" y1="9" x2="10.7" y2="15" /><line x1="16.6" y1="9" x2="13.3" y2="15" />
    </svg>
  ),
  door: (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="2" width="14" height="20" rx="1.5" /><circle cx="14.5" cy="12" r="1" fill="currentColor" stroke="none" /><line x1="5" y1="2" x2="5" y2="22" />
    </svg>
  ),
  linkUser: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="8" r="3.3" /><path d="M3.5 20a5.6 5.6 0 0 1 11 0" /><path d="M16 8h5M18.5 5.5v5" />
    </svg>
  ),
  unlinkUser: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="8" r="3.3" /><path d="M3.5 20a5.6 5.6 0 0 1 11 0" /><line x1="15.5" y1="5.5" x2="20.5" y2="10.5" /><line x1="20.5" y1="5.5" x2="15.5" y2="10.5" />
    </svg>
  ),
  swap: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="17 1 21 5 17 9" /><path d="M3 11V9a4 4 0 0 1 4-4h14" />
      <polyline points="7 23 3 19 7 15" /><path d="M21 13v2a4 4 0 0 1-4 4H3" />
    </svg>
  ),
  eye: OLHO,
  x: XIS,
  chevR: CHEVRON_DIREITA,
  dots: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="none">
      <circle cx="12" cy="5" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="12" cy="19" r="2" />
    </svg>
  ),
  uploadCloud: NUVEM_ENVIO,
  idCard: CARTAO_ID,
  hash: (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="9" x2="19" y2="9" /><line x1="5" y1="15" x2="19" y2="15" />
      <line x1="10" y1="4" x2="8" y2="20" /><line x1="16" y1="4" x2="14" y2="20" />
    </svg>
  ),
  building: (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="3" width="16" height="18" rx="1" /><line x1="9" y1="8" x2="9" y2="8.01" /><line x1="15" y1="8" x2="15" y2="8.01" />
      <line x1="9" y1="12" x2="9" y2="12.01" /><line x1="15" y1="12" x2="15" y2="12.01" /><path d="M9 21v-4h6v4" />
    </svg>
  ),
  noPhoto: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 7h3l1.5-2h9L18 7h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z" />
      <circle cx="12" cy="13" r="3.5" /><line x1="3" y1="20" x2="21" y2="5" />
    </svg>
  ),
} as const;
