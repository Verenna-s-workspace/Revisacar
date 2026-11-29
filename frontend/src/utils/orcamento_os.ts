// Regras da fase ORÇAMENTO da OS (sem React): estado das sub-etapas e quando dá para enviar.
// Os dados e as operações continuam no hook useOrcamento; aqui só leitura.
import type { EtapaFase } from './os_fases';
import type { ItemRascunho, Orcamento, OrcamentoItem } from '../types/orcamento';
import { lerNumero, subtotalDoItem } from './orcamento_utils';

export const ETAPA_ORC = { itens: 1, condicoes: 2, revisar: 3 } as const;
export const ROTULOS_ORC = ['Itens', 'Condições', 'Revisar'] as const;

const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

export interface EntradaOrcamento {
  /** sem = ainda não há orçamento · editando = rascunho na tela · leitura = versão enviada/aprovada/recusada/substituída. */
  situacao: 'sem' | 'editando' | 'leitura';
  nItens: number;
  /** Itens com erro de validação (quantidade, preço…). */
  nErros: number;
  semPreco: number;
  diasValidos: boolean;
  observacoesLongas: boolean;
  validadeDias?: number;
}

export function etapasDoOrcamento(i: EntradaOrcamento): EtapaFase[] {
  const sem = i.situacao === 'sem';
  const leitura = i.situacao === 'leitura';
  const itensOk = i.nItens > 0 && i.nErros === 0;
  const condOk = i.diasValidos && !i.observacoesLongas;
  return [
    {
      id: ETAPA_ORC.itens, rotulo: ROTULOS_ORC[0], bloqueada: false,
      estado: itensOk ? 'completa' : 'pendente',
      detalhe: sem ? 'Orçamento ainda não criado' : i.nItens > 0 ? plural(i.nItens, 'item', 'itens') : 'Nenhum item',
      pendencia: i.nErros > 0 ? `${plural(i.nErros, 'item com erro', 'itens com erro')}` : i.semPreco > 0 ? `${plural(i.semPreco, 'item sem preço', 'itens sem preço')}` : undefined,
    },
    {
      id: ETAPA_ORC.condicoes, rotulo: ROTULOS_ORC[1], bloqueada: sem,
      estado: !sem && condOk ? 'completa' : 'pendente',
      detalhe: sem ? '—' : condOk ? `Validade de ${plural(i.validadeDias ?? 0, 'dia', 'dias')}` : 'Confira a validade',
    },
    {
      id: ETAPA_ORC.revisar, rotulo: ROTULOS_ORC[2], bloqueada: sem,
      estado: leitura ? 'completa' : 'pendente',
      detalhe: leitura ? 'Versão enviada' : 'Confira e envie ao cliente',
    },
  ];
}

export interface ResumoEnvio { podeEnviar: boolean; falta: string[]; ajuda: string }

export function resumoDoEnvio(i: EntradaOrcamento): ResumoEnvio {
  const falta: string[] = [];
  if (i.nItens === 0) falta.push('Itens');
  else if (i.nErros > 0) falta.push('corrigir os itens destacados');
  if (!i.diasValidos) falta.push('validade de 1 a 90 dias');
  if (i.observacoesLongas) falta.push('observações menores');
  const podeEnviar = falta.length === 0;
  return {
    podeEnviar, falta,
    ajuda: podeEnviar
      ? 'Tudo certo. Enviar passa a OS para a Aprovação, e o cliente responde pelo link ou você registra a resposta.'
      : `Falta: ${falta.join(', ')}.`,
  };
}

/** Rascunho (texto digitado) → linhas de leitura, para revisar o que está na tela antes de enviar. */
export function itensParaLeitura(itens: ItemRascunho[]): OrcamentoItem[] {
  return itens.map((i) => ({
    id: i.chave, tipo: i.tipo, descricao: i.descricao || '(sem descrição)', marca: i.marca,
    quantidade: lerNumero(i.quantidade) ?? 0, precoUnitario: lerNumero(i.precoUnitario) ?? 0,
    subtotal: subtotalDoItem(i), motivo: i.motivo,
    custoUnitario: lerNumero(i.custoUnitario) ?? undefined,
  }));
}

/** Linhas de histórico do orçamento para a gaveta da OS (só o que o servidor registrou). */
export function eventosDosOrcamentos(versoes: Orcamento[]): { id: string; texto: string; quando?: string; por?: string; ms: number }[] {
  const ms = (iso?: string) => { const t = iso ? new Date(iso).getTime() : NaN; return Number.isNaN(t) ? 0 : t; };
  const out: { id: string; texto: string; quando?: string; por?: string; ms: number }[] = [];
  for (const v of versoes) {
    if (v.enviadoEm) out.push({ id: `orc-env-${v.id}`, texto: `Orçamento v${v.versao} enviado`, quando: v.enviadoEm, por: v.criadoPorNome, ms: ms(v.enviadoEm) });
    if (v.aprovadoEm) out.push({ id: `orc-apr-${v.id}`, texto: `Orçamento v${v.versao} aprovado`, quando: v.aprovadoEm, por: v.aprovadoPorNome, ms: ms(v.aprovadoEm) });
    if (v.recusadoEm) out.push({ id: `orc-rec-${v.id}`, texto: `Orçamento v${v.versao} recusado`, quando: v.recusadoEm, ms: ms(v.recusadoEm) });
  }
  return out;
}
