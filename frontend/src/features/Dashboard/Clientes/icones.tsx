import { FUNIL, CARTAO_ID, NUVEM_ENVIO, OLHO, CHEVRON_DIREITA, XIS } from '../../../components/icons/comuns';
import type { ReactNode } from 'react';

// Lucide (24px, traço 1,75), desenhados em 16px como em Veículos, Ordens e Estoque.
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

export const IcCalendario: ReactNode = (
  <svg {...base}>
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </svg>
);

export const IcUsuario: ReactNode = (
  <svg {...base}>
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

// ── Conjunto por objeto ──────────────────────────────────────────────────────

// Ícones usados apenas na tela de Clientes. Seguem o mesmo estilo dos demais
// conjuntos de ícones do dashboard (stroke currentColor, viewBox 24x24) —
// ver `components/icons/Icons.tsx` e `features/Dashboard/Veiculos/icons.tsx`.

export const ClienteIcons = {
  filter: FUNIL,
  phone: (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  ),
  mail: (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 6-10 7L2 6" />
    </svg>
  ),
  pin: (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
    </svg>
  ),
  idCard: CARTAO_ID,
  uploadCloud: NUVEM_ENVIO,
  checkCircle: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  packageCheck: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10V7a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 7v10a2 2 0 0 0 1 1.73l6 3.44" />
      <path d="m7.5 4.27 9 5.15M3.29 7 12 12l8.71-5M12 22V12" />
      <path d="m16 16 2 2 4-4" />
    </svg>
  ),
  eye: OLHO,
  chevR: CHEVRON_DIREITA,
  x: XIS,
} as const;
