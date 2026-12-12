// Tipos compartilhados pelas duas apresentações do Financeiro (Desktop e Mobile).
import type { PeriodoSel } from '../../../utils/financeiro_utils';
import type { ResumoFinanceiro } from './KpiCards';
import type { TipoContas } from './ContasWidget';
import type { Categorias, ReservaResumo, Transacao } from './types';

export interface FinanceiroProps {
  periodo: PeriodoSel;
  de: string;
  ate: string;
  onPeriodo: (sel: PeriodoSel) => void;
  resumo: ResumoFinanceiro | null;
  transacoes: Transacao[];
  pendentesReceber: Transacao[];
  pendentesPagar: Transacao[];
  categorias: Categorias;
  carregando: boolean;
  /** Erro de carga ou de ação (mensagem pronta). */
  erro: string | null;
  onRecarregar: () => void;
  reserva: ReservaResumo | null;
  erroReserva: string | null;
  podeEditar: boolean;
  podeVerMargem: boolean;
  podeRetirarReserva: boolean;
  onNovo: () => void;
  onEditar: (t: Transacao) => void;
  onMarcarPago: (id: string) => void;
  onCancelar: (t: Transacao) => void;
  onVerTodasContas: (tipo: TipoContas) => void;
  onRetirarReserva: (valor: number, descricao: string) => Promise<void>;
  onDesfazerRetirada: (id: string) => Promise<void>;
}
