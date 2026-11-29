import { useState } from 'react';
import type { useOrdemServico } from '../../hooks/useOrdemServico';
import { useFechamento } from '../../hooks/useFechamento';
import { usePagamento } from '../../hooks/usePagamento';
import { usePermissions } from '../../hooks/usePermissions';
import { Button } from '../../components/system';
import { AvisoOS, PaginaFaseOS, PainelTotal, RodapeEtapa, SubEtapas } from '../../components/os';
import { formatBRL } from '../../utils/dashboard';
import { ETAPA_FEC, etapasDoFechamento } from '../../utils/fechamento_os';
import { situacaoDasFases, type FaseId } from '../../utils/os_fases';
import { useRecebimentoForm } from '../Pagamento/useRecebimentoForm';
import { AvisarCliente } from './AvisarCliente';
import { EtapaEntrega } from './EtapaEntrega';
import { EtapaPagamento } from './EtapaPagamento';
import { EtapaResumo } from './EtapaResumo';
import { useEntregaForm } from './useEntregaForm';

interface Props {
  os: ReturnType<typeof useOrdemServico>;
  onBackToStart: () => void;
  onIrParaFase: (fase: FaseId) => void;
}

/**
 * Fase FECHAMENTO. Sub-etapas: 1 Resumo · 2 Pagamento · 3 Entrega. A ação principal de cada uma fica no painel
 * (continuar, registrar pagamento, registrar entrega). O check da fase só vem com a OS quitada e a entrega registrada.
 */
export default function FechamentoPage({ os, onBackToStart, onIrParaFase }: Props) {
  const { can } = usePermissions();
  const podeEditar = can('ordens.editar');
  const podeMarcarAvisado = can('ordens.editar') || can('ordens.criar');
  const podeVerFinanceiro = can('financeiro.ver');
  const podeEditarFinanceiro = can('financeiro.editar');

  const fech = useFechamento(os.orderId, os.setOrdemStatus);
  const pag = usePagamento(os.orderId, podeVerFinanceiro);
  const recebimento = useRecebimentoForm(os.orderId, podeVerFinanceiro, pag);
  const entrega = useEntregaForm(os, fech);
  const [sub, setSub] = useState<number>(ETAPA_FEC.resumo);

  const dados = fech.dados;
  const status = dados?.osStatus ?? os.ordemStatus;
  const concluida = status === 'finalizada';
  const entregue = !!dados?.entrega;
  // O pagamento é o mais recente (muda ao receber); sem financeiro.ver, vale o sim/não do fechamento.
  const quitado = pag.dados?.quitado ?? !!dados?.quitado;
  const etapas = etapasDoFechamento({ concluida, podeVerFinanceiro, pagamento: pag.dados, quitado, entrega: dados?.entrega });
  const situacao = situacaoDasFases(status, { quitado, entregue });

  const proxima = podeVerFinanceiro ? ETAPA_FEC.pagamento : ETAPA_FEC.entrega;
  const voltar = () => (sub > ETAPA_FEC.resumo ? setSub(sub - 1) : onIrParaFase('execucao'));

  // ── Ação principal do painel (uma só por sub-etapa) ────────────────────────
  let acao: { rotulo: string; desabilitada?: boolean; ocupada?: boolean; onClick: () => void } | undefined;
  let ajuda: string | undefined;
  if (sub === ETAPA_FEC.resumo) {
    acao = { rotulo: podeVerFinanceiro ? 'Continuar para o pagamento' : 'Continuar para a entrega', onClick: () => setSub(proxima) };
  } else if (sub === ETAPA_FEC.pagamento) {
    if (podeVerFinanceiro && podeEditarFinanceiro && recebimento.podeReceber) {
      acao = { rotulo: recebimento.rotulo, desabilitada: !recebimento.podeEnviar, ocupada: recebimento.enviando, onClick: () => void recebimento.enviar() };
    } else {
      acao = { rotulo: 'Continuar para a entrega', onClick: () => setSub(ETAPA_FEC.entrega) };
    }
  } else if (!entregue) {
    acao = { rotulo: 'Registrar entrega', desabilitada: !concluida || !podeEditar || entrega.ocupado, ocupada: entrega.ocupado, onClick: () => void entrega.enviar() };
    ajuda = !concluida ? 'Conclua o serviço antes de registrar a entrega.' : !podeEditar ? 'Seu cargo pode consultar, mas não registrar a entrega.' : undefined;
  } else {
    ajuda = 'Entrega registrada.';
  }

  const total = pag.dados?.total ?? dados?.orcamento?.total ?? 0;
  const painel = (
    <PainelTotal
      titulo="Resumo do fechamento" rotuloTotal="Total da OS" total={formatBRL(total)}
      linhas={podeVerFinanceiro && pag.dados ? [
        { rotulo: 'Recebido', valor: formatBRL(pag.dados.pago) },
        { rotulo: 'Em aberto', valor: formatBRL(pag.dados.emAberto), tom: pag.dados.emAberto > 0 ? 'warn' : 'ok' },
      ] : []}
      acao={acao} ajuda={ajuda}
      secundarias={os.orderId ? (
        <AvisarCliente ordemId={os.orderId} clienteNome={os.cliente.nome} clienteTel={os.cliente.tel} veiculo={[os.veiculo.modelo, os.veiculo.placa].filter(Boolean).join(' ')} podeMarcar={podeMarcarAvisado && concluida} />
      ) : undefined}
    />
  );

  let conteudo: React.ReactNode;
  if (!os.orderId) {
    conteudo = <div className="osf-vazio"><AvisoOS tom="warn">Abra uma OS salva para ver o fechamento.</AvisoOS><Button variant="secondary" onClick={() => onIrParaFase('entrada')}>Ir para a entrada</Button></div>;
  } else if (fech.carregando && !dados) {
    conteudo = <div className="osf-carregando" role="status">Carregando fechamento…</div>;
  } else if (!dados) {
    conteudo = <div className="osf-vazio"><AvisoOS tom="crit">{fech.erro ?? 'Não foi possível carregar a OS.'}</AvisoOS><Button variant="secondary" onClick={fech.recarregar}>Tentar de novo</Button></div>;
  } else {
    conteudo = (
      <>
        {fech.erro && <AvisoOS tom="crit">{fech.erro}</AvisoOS>}
        {sub === ETAPA_FEC.resumo && <EtapaResumo dados={dados} ordemId={os.orderId} />}
        {sub === ETAPA_FEC.pagamento && <EtapaPagamento pag={pag} form={recebimento} podeVer={podeVerFinanceiro} podeEditar={podeEditarFinanceiro} />}
        {sub === ETAPA_FEC.entrega && <EtapaEntrega form={entrega} entrega={dados.entrega} concluida={concluida} podeEditar={podeEditar} dataEntrada={os.osHeader.os_date || undefined} />}
      </>
    );
  }

  return (
    <PaginaFaseOS
      os={os} fase="fechamento" situacao={situacao}
      onIrParaFase={onIrParaFase} onBackToStart={onBackToStart}
      onVoltar={voltar} backAriaLabel={sub > ETAPA_FEC.resumo ? 'Voltar uma etapa' : 'Voltar para a Execução'}
      subetapas={<SubEtapas etapas={etapas} atual={sub} onSelecionar={setSub} rotuloNav="Etapas do Fechamento" />}
      resumo={painel}
    >
      <main className="osf-card" aria-live="polite">
        {conteudo}
        <RodapeEtapa
          onVoltar={voltar}
          onContinuar={sub < ETAPA_FEC.entrega ? () => setSub(sub === ETAPA_FEC.resumo ? proxima : ETAPA_FEC.entrega) : undefined}
          continuarRotulo={sub === ETAPA_FEC.resumo && podeVerFinanceiro ? 'Pagamento' : 'Entrega'}
        />
      </main>
    </PaginaFaseOS>
  );
}
