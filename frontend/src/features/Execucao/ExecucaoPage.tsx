import { useState } from 'react';
import type { useOrdemServico } from '../../hooks/useOrdemServico';
import { useFechamento } from '../../hooks/useFechamento';
import { usePagamento } from '../../hooks/usePagamento';
import { usePermissions } from '../../hooks/usePermissions';
import { Button } from '../../components/system';
import { AvisoOS, PaginaFaseOS, PainelTotal, RodapeEtapa, SubEtapas } from '../../components/os';
import { formatBRL } from '../../utils/dashboard';
import { ETAPA_EXE, acoesDaExecucao, etapasDaExecucao, executavel, type AcaoExecucao } from '../../utils/execucao_os';
import { situacaoDasFases, type FaseId } from '../../utils/os_fases';
import type { FaltaAoConcluir } from '../../types/fechamento';
import { BlocoPagamento } from '../Pagamento/BlocoPagamento';
import { useRecebimentoForm } from '../Pagamento/useRecebimentoForm';
import { EtapaAndamento } from './EtapaAndamento';
import { EtapaPecas } from './EtapaPecas';
import { ModalConcluir } from './ModalConcluir';

interface Props {
  os: ReturnType<typeof useOrdemServico>;
  onBackToStart: () => void;
  onIrParaFase: (fase: FaseId) => void;
}

const ROTULO_ACAO: Record<AcaoExecucao, string> = {
  iniciar: 'Iniciar execução', pausar: 'Pausar (aguardando peças)', retomar: 'Retomar execução', concluir: 'Concluir serviço',
};

/**
 * Fase EXECUÇÃO. Sub-etapas: 1 Andamento · 2 Peças. A ação principal (iniciar, concluir ou retomar) fica no painel;
 * concluir baixa o estoque e leva a OS para o Fechamento. O sinal do cliente usa o bloco de Pagamento da OS.
 */
export default function ExecucaoPage({ os, onBackToStart, onIrParaFase }: Props) {
  const { can } = usePermissions();
  const podeEditar = can('ordens.editar');
  const podeVerFinanceiro = can('financeiro.ver');
  const podeEditarFinanceiro = can('financeiro.editar');

  const fech = useFechamento(os.orderId, os.setOrdemStatus);
  const pag = usePagamento(os.orderId, podeVerFinanceiro);
  const form = useRecebimentoForm(os.orderId, podeVerFinanceiro, pag);

  const [sub, setSub] = useState<number>(ETAPA_EXE.andamento);
  const [modal, setModal] = useState(false);
  const [faltas, setFaltas] = useState<FaltaAoConcluir[] | null>(null);
  const [erroModal, setErroModal] = useState<string | null>(null);

  const dados = fech.dados;
  const status = dados?.osStatus ?? os.ordemStatus;
  const ocupado = fech.acao !== null;
  const concluida = status === 'finalizada';
  const { principal, secundarias } = acoesDaExecucao(status, podeEditar);

  const abrirConcluir = () => { setErroModal(null); setFaltas(null); setModal(true); };
  const executar = (a: AcaoExecucao) => {
    if (a === 'iniciar') void fech.mudarStatus('em_execucao', 'iniciando');
    else if (a === 'retomar') void fech.mudarStatus('em_execucao', 'retomando');
    else if (a === 'pausar') void fech.mudarStatus('aguardando', 'pausando');
    else abrirConcluir();
  };
  const ocupadaPor = (a: AcaoExecucao) => (a === 'iniciar' && fech.acao === 'iniciando') || (a === 'retomar' && fech.acao === 'retomando') || (a === 'pausar' && fech.acao === 'pausando');

  const concluir = async (obs: string, ignorar: boolean) => {
    setErroModal(null);
    const r = await fech.concluir(obs, ignorar);
    if (r.ok) { setModal(false); setFaltas(null); onIrParaFase('fechamento'); }
    else if (r.faltas) setFaltas(r.faltas);
    else setErroModal(r.erro ?? 'Não foi possível concluir a OS.');
  };

  const painel = (
    <PainelTotal
      titulo="Resumo da execução" rotuloTotal="Total da OS" total={formatBRL(dados?.orcamento?.total ?? 0)}
      detalhe={dados?.orcamento ? `Orçamento v${dados.orcamento.versao}` : undefined}
      linhas={podeVerFinanceiro && pag.dados ? [
        { rotulo: 'Recebido', valor: formatBRL(pag.dados.pago) },
        { rotulo: 'Em aberto', valor: formatBRL(pag.dados.emAberto), tom: pag.dados.emAberto > 0 ? 'warn' : 'ok' },
      ] : []}
      acao={principal ? { rotulo: ROTULO_ACAO[principal], desabilitada: ocupado, ocupada: ocupadaPor(principal), onClick: () => executar(principal) } : undefined}
      secundarias={secundarias.map((a) => (
        <Button key={a} variant="secondary" disabled={ocupado} loading={ocupadaPor(a)} onClick={() => executar(a)}>{ROTULO_ACAO[a]}</Button>
      ))}
      ajuda={concluida ? 'Serviço concluído. O fechamento cuida do pagamento e da entrega.' : !principal && executavel(status) && !podeEditar ? 'Seu cargo pode consultar, mas não alterar a execução.' : undefined}
    >
      {concluida && <Button variant="secondary" onClick={() => onIrParaFase('fechamento')}>Ir para o fechamento</Button>}
    </PainelTotal>
  );

  let conteudo: React.ReactNode;
  if (!os.orderId) {
    conteudo = <div className="osf-vazio"><AvisoOS tom="warn">Abra uma OS salva para ver a execução.</AvisoOS><Button variant="secondary" onClick={() => onIrParaFase('entrada')}>Ir para a entrada</Button></div>;
  } else if (fech.carregando && !dados) {
    conteudo = <div className="osf-carregando" role="status">Carregando execução…</div>;
  } else if (!dados) {
    conteudo = <div className="osf-vazio"><AvisoOS tom="crit">{fech.erro ?? 'Não foi possível carregar a OS.'}</AvisoOS><Button variant="secondary" onClick={fech.recarregar}>Tentar de novo</Button></div>;
  } else {
    conteudo = (
      <>
        {fech.erro && <AvisoOS tom="crit">{fech.erro}</AvisoOS>}
        {fech.erroAcao && <AvisoOS tom="crit">{fech.erroAcao}</AvisoOS>}
        {sub === ETAPA_EXE.andamento ? (
          <EtapaAndamento
            status={status} dados={dados} podeEditar={podeEditar} onIrParaAprovacao={() => onIrParaFase('aprovacao')}
            pagamento={podeVerFinanceiro ? <BlocoPagamento pag={pag} form={form} podeEditar={podeEditarFinanceiro} botao="secundario" /> : undefined}
          />
        ) : (
          <EtapaPecas dados={dados} concluida={concluida} />
        )}
      </>
    );
  }

  return (
    <PaginaFaseOS
      os={os} fase="execucao" situacao={situacaoDasFases(status)}
      onIrParaFase={onIrParaFase} onBackToStart={onBackToStart}
      onVoltar={() => (sub > ETAPA_EXE.andamento ? setSub(sub - 1) : onIrParaFase('aprovacao'))}
      backAriaLabel={sub > ETAPA_EXE.andamento ? 'Voltar uma etapa' : 'Voltar para a Aprovação'}
      subetapas={<SubEtapas etapas={etapasDaExecucao(status, dados)} atual={sub} onSelecionar={setSub} rotuloNav="Etapas da Execução" />}
      resumo={painel}
      overlays={modal && (
        <ModalConcluir ocupado={fech.acao === 'concluindo'} faltas={faltas} erro={erroModal} onFechar={() => setModal(false)} onConfirmar={concluir} />
      )}
    >
      <main className="osf-card" aria-live="polite">
        {conteudo}
        <RodapeEtapa
          onVoltar={() => (sub > ETAPA_EXE.andamento ? setSub(sub - 1) : onIrParaFase('aprovacao'))}
          onContinuar={sub < ETAPA_EXE.pecas ? () => setSub(ETAPA_EXE.pecas) : undefined} continuarRotulo="Peças"
        />
      </main>
    </PaginaFaseOS>
  );
}
