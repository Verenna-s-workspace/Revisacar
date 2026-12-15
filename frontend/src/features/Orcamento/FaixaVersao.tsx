import { AvisoOS } from '../../components/os';
import { ROTULO_CANAL } from '../../utils/orcamento_utils';
import { dataBR } from '../../utils/formato';
import type { Orcamento } from '../../types/orcamento';

/** Situação da versão em foco (aguardando, aprovada, recusada…) — a mesma frase nas fases Orçamento e Aprovação. */
export function FaixaVersao({ v, podeEditar }: { v: Orcamento; podeEditar: boolean }) {
  if (v.status === 'enviado') {
    return v.vencido ? (
      <AvisoOS tom="crit">Este orçamento <strong>venceu em {dataBR(v.validadeAte)}</strong> e não pode mais ser aprovado. Crie uma nova versão (ela parte dos mesmos itens) e envie de novo.</AvisoOS>
    ) : (
      <AvisoOS tom="warn">Aguardando a resposta do cliente{v.validadeAte ? ` · vale até ${dataBR(v.validadeAte)}` : ''}. Quando ele responder, registre a aprovação ou a recusa.</AvisoOS>
    );
  }
  if (v.status === 'aprovado') {
    const quando = v.aprovadoEm ? ` · ${dataBR(v.aprovadoEm)}` : '';
    const obs = v.aprovacaoObs ? ` “${v.aprovacaoObs}”` : '';
    return v.aprovacaoCanal === 'link' ? (
      <AvisoOS tom="ok"><strong>Aprovado pelo cliente</strong>{v.aprovadoPorNome ? ` (${v.aprovadoPorNome})` : ''} pelo link do orçamento{quando}.{obs}</AvisoOS>
    ) : (
      <AvisoOS tom="ok">Aprovado{v.aprovadoPorNome ? ` (registrado por ${v.aprovadoPorNome})` : ''}{v.aprovacaoCanal ? ` · ${ROTULO_CANAL[v.aprovacaoCanal]}` : ''}{quando}.{obs}</AvisoOS>
    );
  }
  if (v.status === 'recusado') {
    return <AvisoOS tom="crit">Recusado{v.recusadoEm ? ` em ${dataBR(v.recusadoEm)}` : ''}.{v.motivoRecusa ? ` Motivo: ${v.motivoRecusa}` : ' Sem motivo registrado.'}</AvisoOS>;
  }
  if (v.status === 'substituido') return <AvisoOS>Esta versão foi substituída por uma mais nova e fica aqui só como histórico.</AvisoOS>;
  if (!podeEditar) return <AvisoOS>Rascunho em preparação — seu cargo pode consultar, mas não editar.</AvisoOS>;
  return null;
}
