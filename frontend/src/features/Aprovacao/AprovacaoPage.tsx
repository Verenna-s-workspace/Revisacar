import { useState } from 'react';
import type { useOrdemServico } from '../../hooks/useOrdemServico';
import { useOrcamento } from '../../hooks/useOrcamento';
import { usePdfOrcamento } from '../../hooks/usePdfOrcamento';
import { usePermissions } from '../../hooks/usePermissions';
import { Button, useConfirm } from '../../components/system';
import { AvisoOS, PaginaFaseOS, PainelTotal, RodapeEtapa } from '../../components/os';
import { formatBRL } from '../../utils/dashboard';
import { ROTULO_STATUS_ORCAMENTO } from '../../utils/orcamento_utils';
import { eventosDosOrcamentos } from '../../utils/orcamento_os';
import { situacaoDaAprovacao, TITULO_APROVACAO } from '../../utils/aprovacao_os';
import { situacaoDasFases, type FaseId } from '../../utils/os_fases';
import { AprovarModal, RecusarModal } from '../Orcamento/DecisaoModais';
import { FaixaVersao } from '../Orcamento/FaixaVersao';
import { ItensLeitura } from '../Orcamento/ItensLeitura';
import { LinkCliente } from '../Orcamento/LinkCliente';
import { SeloStatusOrcamento } from '../Orcamento/VersoesLista';
import { resumoEfeitos } from '../../utils/orcamento_utils';
import { dataBR } from '../../utils/formato';
import '../Orcamento/orcamento.css';

interface Props {
  os: ReturnType<typeof useOrdemServico>;
  onBackToStart: () => void;
  onIrParaFase: (fase: FaseId) => void;
}

/**
 * Fase APROVAÇÃO (tela única): a decisão do cliente sobre a versão atual do orçamento — link para o cliente,
 * registrar aprovação ou recusa, ou voltar ao orçamento para uma nova versão. Aprovar libera a Execução.
 */
export function AprovacaoPage({ os, onBackToStart, onIrParaFase }: Props) {
  const { can } = usePermissions();
  const pedirConfirmacao = useConfirm();
  const podeEditar = can('ordens.editar');
  const podeVerCusto = can('financeiro.ver_margem');

  const orc = useOrcamento({ ordemId: os.orderId, podeVerCusto, podeEditar });
  const pdf = usePdfOrcamento(os.osHeader.os_num);
  const [modal, setModal] = useState<'aprovar' | 'recusar' | null>(null);

  const atual = orc.atual;
  const situacao = situacaoDaAprovacao(atual);
  const ocupado = orc.acao !== null;
  const sincronizarOS = (statusNovo: string | null) => { if (statusNovo) os.setOrdemStatus(statusNovo); };

  const aprovar = async (canal: Parameters<typeof orc.aprovar>[0], obs: string, assinatura: string | null) => {
    const statusOS = await orc.aprovar(canal, obs, assinatura);
    if (statusOS) { setModal(null); sincronizarOS(statusOS); }
  };
  const recusar = async (motivo: string) => {
    const statusOS = await orc.recusar(motivo);
    if (statusOS) { setModal(null); sincronizarOS(statusOS); }
  };

  /** Nova versão (revisar ou refazer): o rascunho nasce com os itens atuais e a OS volta para o Orçamento. */
  const novaVersao = async () => {
    if (atual?.status === 'aprovado') {
      const ok = await pedirConfirmacao({
        title: 'Revisar o orçamento aprovado?',
        description: 'A OS volta para a Aprovação: o cliente precisará aprovar a nova versão e a execução terá de ser iniciada de novo.',
        confirmLabel: 'Criar nova versão',
      });
      if (!ok) return;
    }
    const criado = await orc.criarRascunho();
    if (criado) { sincronizarOS(criado.osStatus ?? null); onIrParaFase('orcamento'); }
  };

  // ── Ação principal do painel (uma só) ──────────────────────────────────────
  let acao: { rotulo: string; desabilitada?: boolean; ocupada?: boolean; onClick: () => void } | undefined;
  if (situacao === 'aguardando' && podeEditar) acao = { rotulo: 'Registrar aprovação', desabilitada: ocupado, onClick: () => { orc.setErroAcao(null); setModal('aprovar'); } };
  else if (situacao === 'recusada' && podeEditar) acao = { rotulo: 'Refazer orçamento', desabilitada: ocupado, ocupada: orc.acao === 'criando', onClick: () => void novaVersao() };
  else if (situacao === 'vencido' && podeEditar) acao = { rotulo: 'Criar nova versão', desabilitada: ocupado, ocupada: orc.acao === 'criando', onClick: () => void novaVersao() };
  else if (situacao === 'aprovada') acao = { rotulo: 'Ir para a execução', onClick: () => onIrParaFase('execucao') };
  else if (situacao === 'sem_envio') acao = { rotulo: 'Ir para o orçamento', onClick: () => onIrParaFase('orcamento') };

  const secundarias = atual ? (
    <>
      {situacao === 'aguardando' && podeEditar && (
        <Button variant="secondary" disabled={ocupado} onClick={() => { orc.setErroAcao(null); setModal('recusar'); }}>Registrar recusa</Button>
      )}
      {(situacao === 'aguardando' || situacao === 'aprovada') && podeEditar && (
        <Button variant="secondary" disabled={ocupado} loading={orc.acao === 'criando'} onClick={() => void novaVersao()}>Revisar (nova versão)</Button>
      )}
      {situacao === 'aprovada' && podeEditar && (
        <Button variant="ghost" disabled={ocupado} onClick={() => { orc.setErroAcao(null); setModal('recusar'); }}>Cancelar orçamento</Button>
      )}
      {atual.itens.length > 0 && situacao !== 'sem_envio' && (
        <Button variant="ghost" disabled={pdf.baixando} loading={pdf.baixando} onClick={() => void pdf.baixar(atual.id, atual.versao)}>Baixar PDF</Button>
      )}
    </>
  ) : undefined;

  const painel = (
    <PainelTotal
      titulo="Resumo da aprovação" rotuloTotal="Total do orçamento" total={formatBRL(atual?.total ?? 0)}
      detalhe={atual ? `Versão ${atual.versao} · ${atual.itens.length} ${atual.itens.length === 1 ? 'item' : 'itens'}` : undefined}
      linhas={atual && situacao !== 'sem_envio' ? [
        { rotulo: 'Situação', valor: atual.vencido ? 'Vencido' : ROTULO_STATUS_ORCAMENTO[atual.status], tom: atual.status === 'aprovado' ? 'ok' : atual.status === 'recusado' || atual.vencido ? 'crit' : 'warn' },
        ...(atual.validadeAte ? [{ rotulo: 'Validade', valor: `até ${dataBR(atual.validadeAte)}` }] : []),
      ] : []}
      acao={acao} secundarias={secundarias}
      ajuda={!podeEditar && situacao === 'aguardando' ? 'Seu cargo pode consultar, mas não registrar a decisão do cliente.' : undefined}
    />
  );

  // ── Conteúdo ───────────────────────────────────────────────────────────────
  const fx = resumoEfeitos(orc.efeitos);
  let conteudo: React.ReactNode;
  if (!os.orderId) {
    conteudo = (
      <div className="osf-vazio">
        <AvisoOS tom="warn">Abra uma OS salva para ver a aprovação.</AvisoOS>
        <Button variant="secondary" onClick={() => onIrParaFase('entrada')}>Ir para a entrada</Button>
      </div>
    );
  } else if (orc.carregando && orc.versoes.length === 0) {
    conteudo = <div className="osf-carregando" role="status">Carregando aprovação…</div>;
  } else if (orc.erro) {
    conteudo = (
      <div className="osf-vazio">
        <AvisoOS tom="crit">{orc.erro}</AvisoOS>
        <Button variant="secondary" onClick={orc.recarregar}>Tentar de novo</Button>
      </div>
    );
  } else {
    conteudo = (
      <section className="osf-sec" aria-labelledby="apr-t">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
          <h2 id="apr-t" className="osf-card__titulo">{TITULO_APROVACAO[situacao]}</h2>
          {atual && situacao !== 'sem_envio' && <SeloStatusOrcamento status={atual.status} vencido={atual.vencido} />}
        </div>

        {situacao === 'sem_envio' ? (
          <p className="osf-card__sub">O orçamento ainda não foi enviado ao cliente. Monte e envie na fase Orçamento; a decisão do cliente aparece aqui.</p>
        ) : atual && (
          <>
            <FaixaVersao v={atual} podeEditar={podeEditar} />
            {situacao === 'aguardando' && (
              <LinkCliente
                orcamentoId={atual.id} podeEditar={podeEditar} clienteNome={os.cliente.nome} clienteTel={os.cliente.tel}
                veiculo={[os.veiculo.modelo, os.veiculo.placa].filter(Boolean).join(' ')} onAtualizar={orc.recarregar}
              />
            )}
            {orc.erroAcao && modal === null && <AvisoOS tom="crit">{orc.erroAcao}</AvisoOS>}
            {fx && <AvisoOS tom={fx.tom}>{fx.linhas.map((l) => <div key={l}>{l}</div>)}</AvisoOS>}
            {orc.avisoPdf && <AvisoOS tom="warn">{orc.avisoPdf}</AvisoOS>}
            {pdf.erroPdf && <AvisoOS tom="crit">{pdf.erroPdf}</AvisoOS>}
            <ItensLeitura itens={atual.itens} />
            {atual.observacoes && <dl className="osf-kv"><div className="osf-kv__linha"><dt>Observações</dt><dd style={{ whiteSpace: 'pre-wrap' }}>{atual.observacoes}</dd></div></dl>}
          </>
        )}

        <RodapeEtapa onVoltar={() => onIrParaFase('orcamento')} />
      </section>
    );
  }

  return (
    <PaginaFaseOS
      os={os} fase="aprovacao" situacao={situacaoDasFases(os.ordemStatus)}
      onIrParaFase={onIrParaFase} onBackToStart={onBackToStart}
      onVoltar={() => onIrParaFase('orcamento')} backAriaLabel="Voltar para o Orçamento"
      resumo={painel} eventosExtras={eventosDosOrcamentos(orc.versoes)}
      overlays={
        <>
          {modal === 'aprovar' && atual && (
            <AprovarModal
              versao={atual.versao} total={formatBRL(atual.total)} ocupado={orc.acao === 'aprovando'} erro={orc.erroAcao}
              onFechar={() => setModal(null)} onConfirmar={aprovar}
            />
          )}
          {modal === 'recusar' && atual && (
            <RecusarModal
              versao={atual.versao} aprovado={atual.status === 'aprovado'} ocupado={orc.acao === 'recusando'} erro={orc.erroAcao}
              onFechar={() => setModal(null)} onConfirmar={recusar}
            />
          )}
        </>
      }
    >
      <main className="osf-card" aria-live="polite">{conteudo}</main>
    </PaginaFaseOS>
  );
}
