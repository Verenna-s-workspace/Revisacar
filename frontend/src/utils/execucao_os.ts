// Regras da fase EXECUÇÃO da OS (sem React): estado das sub-etapas e quais ações cada status permite.
import type { EtapaFase } from './os_fases';
import { ROTULO_STATUS, type StatusOrdem } from './ordem_status';
import type { Fechamento } from '../types/fechamento';

export const ETAPA_EXE = { andamento: 1, pecas: 2 } as const;
export const ROTULOS_EXE = ['Andamento', 'Peças'] as const;

const un = (n: number) => String(n).replace('.', ',');

export type AcaoExecucao = 'iniciar' | 'pausar' | 'retomar' | 'concluir';

/** Antes da aprovação (ou recusada) a execução não existe: só dá para voltar ao orçamento/aprovação. */
export const executavel = (status: string | null | undefined) =>
  status === 'aprovada' || status === 'em_execucao' || status === 'aguardando' || status === 'finalizada';

/**
 * Ações por status: a principal vai para o painel (um só primário) e as demais ficam como secundárias.
 * aprovada: iniciar · em_execucao: concluir (+ pausar) · aguardando: retomar (+ concluir).
 */
export function acoesDaExecucao(status: string | null | undefined, podeEditar: boolean): { principal?: AcaoExecucao; secundarias: AcaoExecucao[] } {
  if (!podeEditar) return { secundarias: [] };
  if (status === 'aprovada') return { principal: 'iniciar', secundarias: [] };
  if (status === 'em_execucao') return { principal: 'concluir', secundarias: ['pausar'] };
  if (status === 'aguardando') return { principal: 'retomar', secundarias: ['concluir'] };
  return { secundarias: [] };
}

export function etapasDaExecucao(status: string | null | undefined, dados: Fechamento | null): EtapaFase[] {
  const concluida = status === 'finalizada';
  const reservas = dados?.reservas.length ?? 0;
  const faltas = dados?.reservas.filter((r) => r.falta).length ?? 0;
  const baixas = dados?.baixas.length ?? 0;
  return [
    {
      id: ETAPA_EXE.andamento, rotulo: ROTULOS_EXE[0], bloqueada: false,
      estado: concluida ? 'completa' : 'pendente',
      detalhe: status && status in ROTULO_STATUS ? ROTULO_STATUS[status as StatusOrdem] : '—',
    },
    {
      id: ETAPA_EXE.pecas, rotulo: ROTULOS_EXE[1], bloqueada: false,
      estado: concluida ? 'completa' : reservas === 0 ? 'opcional' : 'pendente',
      detalhe: concluida && baixas > 0 ? `${baixas} ${baixas === 1 ? 'item baixado' : 'itens baixados'}` : reservas > 0 ? `${reservas} ${reservas === 1 ? 'item reservado' : 'itens reservados'}` : 'Sem peças reservadas',
      pendencia: faltas > 0 && !concluida ? `${faltas} em falta no estoque` : undefined,
    },
  ];
}

export const textoFalta = (f: { necessario: number; disponivel: number }) => `precisa de ${un(f.necessario)}, há ${un(f.disponivel)}`;
