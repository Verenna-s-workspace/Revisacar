// Fases do ciclo da OS (stepper do topo) — genérico: cada fase nova só acrescenta suas sub-etapas.
// As 6 fases são fixas; o `status` da OS (utils/ordem_status.ts) é outra coisa (subestado) e não é calculado aqui.

export type FaseId = 'entrada' | 'diagnostico' | 'orcamento' | 'aprovacao' | 'execucao' | 'fechamento';

export interface FaseOS { id: FaseId; rotulo: string }

export const FASES_OS: readonly FaseOS[] = [
  { id: 'entrada', rotulo: 'Entrada' },
  { id: 'diagnostico', rotulo: 'Diagnóstico' },
  { id: 'orcamento', rotulo: 'Orçamento' },
  { id: 'aprovacao', rotulo: 'Aprovação' },
  { id: 'execucao', rotulo: 'Execução' },
  { id: 'fechamento', rotulo: 'Fechamento' },
];

/** Estado de uma sub-etapa ou item do resumo. `opcional` = vazio e não trava nada. */
export type EstadoEtapa = 'completa' | 'pendente' | 'opcional';

/** Item de sub-etapa/resumo — o mesmo formato serve para qualquer fase. */
export interface EtapaFase {
  id: number;
  rotulo: string;
  estado: EstadoEtapa;
  /** Texto curto do resumo (ex.: "RVX5G67 · Rodrigo Lima", "3 de 5 fotos"). */
  detalhe: string;
  /** Algo que ficou para depois (ex.: um dado a conferir depois). A etapa pode estar completa e ainda ter pendência. */
  pendencia?: string;
  bloqueada: boolean;
}

// ── Fase da OS a partir do status ─────────────────────────────────────────────
// Orçamento: em_orcamento · Aprovação: pendente_aprovacao, recusada · Execução: aprovada, em_execucao, aguardando ·
// Fechamento: finalizada. Antes disso (rascunho) a OS está na Entrada/Diagnóstico.

export const faseDoStatus = (status: string | null | undefined): FaseId => {
  switch (status) {
    case 'em_orcamento': return 'orcamento';
    case 'pendente_aprovacao':
    case 'recusada': return 'aprovacao';
    case 'aprovada':
    case 'em_execucao':
    case 'aguardando': return 'execucao';
    case 'finalizada': return 'fechamento';
    default: return 'entrada';
  }
};

export interface SituacaoFases {
  /** Fases que de fato terminaram (check no stepper). */
  concluidas: FaseId[];
  /** Fases já alcançadas (clicáveis para navegar), concluídas ou não. */
  alcancadas: FaseId[];
}

/**
 * Check só nas fases que terminaram: tudo antes da fase atual da OS; a própria fase atual só
 * conta no Fechamento, e só com `quitado` e entrega registrada (não existe status "paga").
 */
export function situacaoDasFases(status: string | null | undefined, extra: { quitado?: boolean; entregue?: boolean } = {}): SituacaoFases {
  const ids = FASES_OS.map((f) => f.id);
  const idx = ids.indexOf(faseDoStatus(status));
  const concluidas = ids.slice(0, idx);
  if (ids[idx] === 'fechamento' && extra.quitado && extra.entregue) concluidas.push('fechamento');
  return { concluidas, alcancadas: ids.slice(0, idx + 1) };
}
