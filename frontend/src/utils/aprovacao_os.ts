// Regras da fase APROVAÇÃO da OS (sem React): em que ponto da decisão do cliente a OS está.
import type { Orcamento } from '../types/orcamento';

export type SituacaoAprovacao = 'sem_envio' | 'aguardando' | 'vencido' | 'aprovada' | 'recusada';

/** Situação da decisão a partir da versão atual do orçamento (a que vale). */
export function situacaoDaAprovacao(atual: Orcamento | null): SituacaoAprovacao {
  if (!atual || atual.status === 'rascunho') return 'sem_envio';
  if (atual.status === 'aprovado') return 'aprovada';
  if (atual.status === 'recusado') return 'recusada';
  if (atual.status === 'enviado') return atual.vencido ? 'vencido' : 'aguardando';
  return 'sem_envio'; // substituído nunca é a versão atual
}

export const TITULO_APROVACAO: Record<SituacaoAprovacao, string> = {
  sem_envio: 'Orçamento ainda não enviado',
  aguardando: 'Aguardando a resposta do cliente',
  vencido: 'Orçamento vencido',
  aprovada: 'Orçamento aprovado',
  recusada: 'Orçamento recusado',
};
