// ── Pagamento e entrega da OS (Orçamento → Fechamento) ────────────────────────
// Contrato NOVO, ainda sem backend: JSON em camelCase, valores em reais como número.
// Rotas: GET/POST /ordens/<id>/pagamento · GET .../pagamento/previa · DELETE .../pagamento/<recebimentoId>
//        POST /ordens/<id>/entrega

export type FormaPagamento = 'pix' | 'dinheiro' | 'debito' | 'credito' | 'boleto' | 'transferencia';

export interface Recebimento {
  id: string;
  valor: number;
  taxa: number;
  formaPagamento: FormaPagamento;
  /** YYYY-MM-DD */
  data: string;
  registradoPorNome: string;
}

export interface Pagamento {
  total: number;
  pago: number;
  emAberto: number;
  /** Só é true quando há cobrança e `emAberto` é 0. Não existe status de OS "paga". */
  quitado: boolean;
  podeReceber: boolean;
  recebimentos: Recebimento[];
}

export interface PreviaPagamento {
  liquido: number;
  emAbertoDepois: number;
  /** null = a reserva de caixa não se aplica. O frontend nunca calcula isso. */
  reserva: { percentual: number; valor: number } | null;
}

export interface RecebimentoInput {
  valor: number;
  taxa: number;
  formaPagamento: FormaPagamento;
  data: string;
}

export interface Entrega {
  data: string;
  hora: string;
  kmSaida: string;
  registradaPorNome: string;
}

export interface EntregaInput {
  data: string;
  hora: string;
  kmSaida: string;
  confirmarSaldoAberto: boolean;
}

/** Corpo do 409 `saldo_em_aberto` ao registrar a entrega. A mensagem não pressupõe que o usuário veja valores. */
export interface ConflitoSaldoAberto { codigo: 'saldo_em_aberto'; detail?: string }
