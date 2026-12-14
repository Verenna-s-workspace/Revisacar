import { CHEVRON_DIREITA, FUNIL } from '../../../components/icons/comuns';
import type { ReactNode } from 'react';

// Lucide (24px, traço 1,75) desenhados em 16px — mesmo conjunto de Ordens, Estoque e Veículos.
// Os que já existem lá são reexportados daqui, para a Agenda importar de um lugar só.
export {
  IcBuscar,
  IcFiltros,
  IcMais,
  IcFechar,
  IcSetaEsq,
  IcSetaDir,
  IcCarro,
  IcAlerta,
  IcUsuario,
} from '../Veiculos/icones';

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
    <path d="M8 2v4M16 2v4" />
    <rect width="18" height="18" x="3" y="4" rx="2" />
    <path d="M3 10h18" />
  </svg>
);

export const IcRelogio: ReactNode = (
  <svg {...base}>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 6v6l4 2" />
  </svg>
);

/** Lucide calendar-plus — ação "Novo agendamento" do cabeçalho mobile (o CSS da tela amplia para 22px). */
export const IcCalendarioPlus: ReactNode = (
  <svg {...base}>
    <path d="M8 2v4M16 2v4" />
    <path d="M21 13V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8" />
    <path d="M3 10h18" />
    <path d="M16 19h6M19 16v6" />
  </svg>
);

// ── Conjunto por objeto ──────────────────────────────────────────────────────

// Conjunto de ícones complementares usados apenas na tela de Agendamentos.
// Seguem o mesmo estilo de `components/icons/Icons.tsx` (stroke currentColor,
// viewBox 24x24) para manter consistência visual com o restante do dashboard.

export const AgendaIcons = {
  chevR: CHEVRON_DIREITA,
  chevsL: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="18 17 13 12 18 7" />
      <polyline points="11 17 6 12 11 7" />
    </svg>
  ),
  chevsR: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 17 11 12 6 7" />
      <polyline points="13 17 18 12 13 7" />
    </svg>
  ),
  sync: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 4 23 10 17 10" />
      <polyline points="1 20 1 14 7 14" />
      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
    </svg>
  ),
  dollarCircle: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v12M15.2 9.6c0-1.43-1.43-2.6-3.2-2.6s-3.2 1.17-3.2 2.6 1.43 2.4 3.2 2.4 3.2 1.17 3.2 2.6-1.43 2.6-3.2 2.6-3.2-1.17-3.2-2.6" />
    </svg>
  ),
  packageCheck: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0" />
      <path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12" />
      <path d="M16.5 15.5l1.8 1.8L21.5 14" />
    </svg>
  ),
  checkCircle: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  xCircle: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="14.5" y1="9.5" x2="9.5" y2="14.5" />
      <line x1="9.5" y1="9.5" x2="14.5" y2="14.5" />
    </svg>
  ),
  calendarCheck: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
      <path d="M9 15.5l1.7 1.7L15 13.5" />
    </svg>
  ),
  filter: FUNIL,
  viewMonth: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="3" y1="10" x2="21" y2="10" />
      <line x1="9" y1="4" x2="9" y2="20" />
      <line x1="15" y1="4" x2="15" y2="20" />
    </svg>
  ),
  viewWeek: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="9" y1="4" x2="9" y2="20" />
      <line x1="15" y1="4" x2="15" y2="20" />
    </svg>
  ),
  viewDay: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="3" y1="9.5" x2="21" y2="9.5" />
      <line x1="3" y1="14.5" x2="21" y2="14.5" />
    </svg>
  ),
} as const;
