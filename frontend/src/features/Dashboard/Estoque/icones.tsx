import type { ReactNode } from 'react';
import { Icons } from '../../../components/icons/Icons';

// Lucide (24px, traço 1,75), desenhados em 16px como no Figma — mesmo padrão
// de Ordens/icones.tsx.
const base = {
  width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
  strokeWidth: 1.75, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

export const IcBuscar: ReactNode = (
  <svg {...base}><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
);
export const IcFiltros: ReactNode = (
  <svg {...base}>
    <path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4" />
  </svg>
);
export const IcMais: ReactNode = (
  <svg {...base}><path d="M5 12h14M12 5v14" /></svg>
);
export const IcFechar: ReactNode = (
  <svg {...base} width={14} height={14}><path d="M18 6 6 18M6 6l12 12" /></svg>
);
export const IcSetaEsq: ReactNode = (
  <svg {...base}><path d="m15 18-6-6 6-6" /></svg>
);
export const IcSetaDir: ReactNode = (
  <svg {...base}><path d="m9 18 6-6-6-6" /></svg>
);
export const IcReticencias: ReactNode = (
  <svg {...base} width={18} height={18}>
    <circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /><circle cx="5" cy="12" r="1" />
  </svg>
);
export const IcEditar: ReactNode = (
  <svg {...base}><path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z" /></svg>
);
export const IcLixeira: ReactNode = (
  <svg {...base}><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6" /></svg>
);

// Ícones que JÁ EXISTEM no sistema (components/icons/Icons.tsx): caixa, alerta e "$".
// Só são redimensionados/afinados pelo CSS (.es-ic) pra bater com o traço de
// 1,75 do Figma — o desenho continua sendo o do sistema.
export const IcCaixa: ReactNode = <span className="es-ic">{Icons.box}</span>;
export const IcAlerta: ReactNode = <span className="es-ic">{Icons.alert}</span>;
export const IcDinheiro: ReactNode = <span className="es-ic es-ic--pequeno">{Icons.dollar}</span>;

// Cabeçalhos de seção do modal de produto (Lucide: info, image, file-text)
export const IcInfo: ReactNode = (
  <svg {...base}><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></svg>
);
export const IcImagem: ReactNode = (
  <svg {...base}><rect width="18" height="18" x="3" y="3" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21" /></svg>
);
export const IcTexto: ReactNode = (
  <svg {...base}><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4M10 9H8M16 13H8M16 17H8" /></svg>
);
