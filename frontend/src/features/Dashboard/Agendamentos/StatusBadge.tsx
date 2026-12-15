import type { JSX } from 'react';
import { tokens } from '../../../constants';
import { Icons } from '../../../components/icons/Icons';
import { AgendaIcons } from './icones';
import type { AppointmentStatus } from '../../../types/agendamento';

// ── Configuração de status ────────────────────────────────────────────────────
// O selo na tela é o SeloStatus (cor em CLASSE_STATUS); as cores daqui pintam cartões e grade.

export interface AppointmentStatusConfig {
  label: string;
  color: string;
  bg: string;
  border: string;
  icon: JSX.Element;
}

export const APPOINTMENT_STATUS_CONFIG: Record<AppointmentStatus, AppointmentStatusConfig> = {
  pendente: {
    label: 'Pendente',
    color: '#6A1B9A',
    bg: '#F3E5F5',
    border: 'rgba(106,27,154,0.2)',
    icon: Icons.cal,
  },
  recusado: {
    label: 'Recusado',
    color: tokens.color.crit,
    bg: tokens.color.critBg,
    border: tokens.color.critBorder,
    icon: AgendaIcons.xCircle,
  },
  agendado: {
    label: 'Agendado',
    color: tokens.color.warn,
    bg: tokens.color.warnBg,
    border: tokens.color.warnBorder,
    icon: Icons.cal,
  },
  em_andamento: {
    label: 'Em Andamento',
    color: '#E65100',
    bg: '#FFF3E0',
    border: 'rgba(230,81,0,0.2)',
    icon: AgendaIcons.sync,
  },
  aguardando_pagamento: {
    label: 'Aguardando Pagamento',
    color: '#1565C0',
    bg: '#E3F2FD',
    border: 'rgba(21,101,192,0.2)',
    icon: AgendaIcons.dollarCircle,
  },
  pronto_retirada: {
    label: 'Pronto p/ Retirada',
    color: tokens.color.ok,
    bg: tokens.color.okBg,
    border: tokens.color.okBorder,
    icon: AgendaIcons.packageCheck,
  },
  concluido: {
    label: 'Concluído',
    color: '#2E7D32',
    bg: '#E8F5E9',
    border: 'rgba(46,125,50,0.2)',
    icon: AgendaIcons.checkCircle,
  },
  cancelado: {
    label: 'Cancelado',
    color: tokens.color.crit,
    bg: tokens.color.critBg,
    border: tokens.color.critBorder,
    icon: AgendaIcons.xCircle,
  },
};

/** Ordem padrão usada em filtros, listas de seleção e cards de resumo. */
/** Tom do selo dos modais (ModalBadge) para cada status. */
export const APPOINTMENT_STATUS_TOM: Record<AppointmentStatus, 'info' | 'attention' | 'error' | 'success'> = {
  pendente: 'attention',
  recusado: 'error',
  agendado: 'info',
  em_andamento: 'attention',
  aguardando_pagamento: 'attention',
  pronto_retirada: 'success',
  concluido: 'success',
  cancelado: 'error',
};

export const APPOINTMENT_STATUS_ORDER: AppointmentStatus[] = [
  'pendente',
  'agendado',
  'em_andamento',
  'aguardando_pagamento',
  'pronto_retirada',
  'concluido',
  'cancelado',
  'recusado',
];
