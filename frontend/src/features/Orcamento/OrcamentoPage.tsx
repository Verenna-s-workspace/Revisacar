import { useMemo, useState } from 'react';
import type { useOrdemServico } from '../../hooks/useOrdemServico';
import { useOrcamento } from '../../hooks/useOrcamento';
import { usePdfOrcamento } from '../../hooks/usePdfOrcamento';
import { usePermissions } from '../../hooks/usePermissions';
import { Button, useConfirm } from '../../components/system';
import { AvisoOS, PaginaFaseOS, PainelTotal, RodapeEtapa, SubEtapas } from '../../components/os';
import { formatBRL } from '../../utils/dashboard';
import {
  apontamentosDoDiagnostico, custoDosItens, dadosDoPayload, itensSemPreco, mesclarPecasDoDiagnostico,
  pecasDoDiagnostico, totalDosItens,
} from '../../utils/orcamento_utils';
import { ETAPA_ORC, eventosDosOrcamentos, etapasDoOrcamento, resumoDoEnvio, type EntradaOrcamento } from '../../utils/orcamento_os';
import { situacaoDasFases, type FaseId } from '../../utils/os_fases';
import { EtapaItens } from './EtapaItens';
import { EtapaCondicoes } from './EtapaCondicoes';
import { EtapaRevisar } from './EtapaRevisar';
import './orcamento.css';

interface Props {
  /** Estado da OS compartilhado com as outras fases (vive no App). */
  os: ReturnType<typeof useOrdemServico>;
  onBackToStart: () => void;
  /** Vai para outra fase (stepper, "Ir para a aprovação"…). */
  onIrParaFase: (fase: FaseId) => void;
}

/**
 * Fase ORÇAMENTO da OS. Sub-etapas: 1 Itens · 2 Condições · 3 Revisar.
 * Mesma estrutura da Entrada e do Diagnóstico (components/os); dados e operações no hook useOrcamento;
 * o envio leva a OS para a fase Aprovação (link do cliente, aprovar, recusar).
 */
export default function OrcamentoPage({ os, onBackToStart, onIrParaFase }: Props) {
  const { can } = usePermissions();
  const pedirConfirmacao = useConfirm();
  const podeEditar = can('ordens.editar');
  const podeVerCusto = can('financeiro.ver_margem');

  const orc = useOrcamento({ ordemId: os.orderId, podeVerCusto, podeEditar });
  const pdf = usePdfOrcamento(os.osHeader.os_num);
  const [sub, setSub] = useState<number>(ETAPA_ORC.itens);
  const [verId, setVerId] = useState<string | null>(null);

  const dados = useMemo(() => dadosDoPayload({ tabela_pecas: os.tabelaPecas, checklist: os.checklist }), [os.tabelaPecas, os.checklist]);
  const pecasDiag = useMemo(() => pecasDoDiagnostico(dados, orc.estoque), [dados, orc.estoque]);
  const pecasQueFaltam = useMemo(
    () => mesclarPecasDoDiagnostico(orc.itens, pecasDiag).length - orc.itens.length,
    [orc.itens, pecasDiag],
  );
  const apontamentos = useMemo(() => apontamentosDoDiagnostico(dados, orc.itens), [dados, orc.itens]);

  const visto = (verId ? orc.versoes.find((v) => v.id === verId) : null) ?? orc.atual;
  const emEdicao = !!visto && visto.status === 'rascunho' && visto.id === orc.rascunho?.id && podeEditar;
  const ehAtual = !!visto && visto.id === orc.atual?.id;
  const ocupado = orc.acao !== null;
  const status = os.ordemStatus;

  // ── Valores do painel ──────────────────────────────────────────────────────
  const itensDaTela = emEdicao ? orc.itens.length : visto?.itens.length ?? 0;
  const totalExibido = emEdicao ? totalDosItens(orc.itens) : visto?.total ?? 0;
  const totalPecas = emEdicao
    ? totalDosItens(orc.itens.filter((i) => i.tipo === 'peca'))
    : (visto?.itens ?? []).filter((i) => i.tipo === 'peca').reduce((s, i) => s + i.subtotal, 0);
  const totalServicos = Math.round((totalExibido - totalPecas) * 100) / 100;
  const custoVisivel = podeVerCusto && (emEdicao ? orc.itens.some((i) => i.custoUnitario.trim() !== '') : visto?.custoTotal != null);
  const custoTotal = emEdicao ? custoDosItens(orc.itens) : visto?.custoTotal ?? 0;
  const margem = Math.round((totalExibido - custoTotal) * 100) / 100;
  const margemPct = totalExibido > 0 ? Math.round((margem / totalExibido) * 1000) / 10 : null;

  // ── Estado das sub-etapas ──────────────────────────────────────────────────
  const entrada: EntradaOrcamento = {
    situacao: !visto ? 'sem' : emEdicao ? 'editando' : 'leitura',
    nItens: itensDaTela,
    nErros: emEdicao ? Object.keys(orc.errosItens).filter((k) => k !== '_geral').length : 0,
    semPreco: emEdicao ? itensSemPreco(orc.itens).length : 0,
    diasValidos: emEdicao ? orc.diasValidos != null : true,
    observacoesLongas: emEdicao ? orc.observacoesLongas : false,
    validadeDias: emEdicao ? orc.diasValidos ?? undefined : visto?.validadeDias,
  };
  const etapas = etapasDoOrcamento(entrada);
  const envio = resumoDoEnvio(entrada);

  // ── Navegação ──────────────────────────────────────────────────────────────
  // Sair com alterações não salvas: pergunta antes (o que está na tela não é perdido ao trocar de sub-etapa).
  const sairPara = async (fn: () => void) => {
    if (orc.sujo) {
      const ok = await pedirConfirmacao({
        title: 'Sair sem salvar?', description: 'Há alterações não salvas neste orçamento. Se sair agora, elas serão descartadas.',
        confirmLabel: 'Sair e descartar', tone: 'danger',
      });
      if (!ok) return;
    }
    fn();
  };
  const irPara = (id: number) => setSub(id);
  const voltar = () => { if (sub > ETAPA_ORC.itens) setSub(sub - 1); else void sairPara(() => onIrParaFase('diagnostico')); };
  const avancar = () => setSub((s) => Math.min(s + 1, ETAPA_ORC.revisar));

  // ── Operações ──────────────────────────────────────────────────────────────
  const sincronizarOS = (statusNovo: string | null) => { if (statusNovo) os.setOrdemStatus(statusNovo); };

  const montarPrimeiro = async () => {
    const criado = await orc.criarRascunho(pecasDiag);
    if (criado) { setVerId(null); setSub(ETAPA_ORC.itens); sincronizarOS(criado.osStatus ?? null); }
  };

  const novaVersao = async () => {
    // Revisar um orçamento aprovado desfaz a aprovação: avisa antes.
    if (orc.atual?.status === 'aprovado') {
      const ok = await pedirConfirmacao({
        title: 'Revisar o orçamento aprovado?',
        description: 'A OS volta para a Aprovação: o cliente precisará aprovar a nova versão e a execução terá de ser iniciada de novo.',
        confirmLabel: 'Criar nova versão',
      });
      if (!ok) return;
    }
    const criado = await orc.criarRascunho();
    if (criado) { setVerId(null); setSub(ETAPA_ORC.itens); sincronizarOS(criado.osStatus ?? null); }
  };

  const enviar = async () => {
    const semPreco = itensSemPreco(orc.itens);
    if (semPreco.length > 0) {
      const ok = await pedirConfirmacao({
        title: 'Enviar com itens sem preço?',
        description: `${semPreco.length === 1 ? '1 item está' : `${semPreco.length} itens estão`} sem preço (R$ 0,00).`,
        confirmLabel: 'Enviar mesmo assim',
      });
      if (!ok) return;
    }
    const statusOS = await orc.enviar();
    if (statusOS) { setVerId(null); sincronizarOS(statusOS); onIrParaFase('aprovacao'); }
  };

  const baixarPdf = () => { if (visto) void pdf.baixar(visto.id, visto.versao); };

  // ── Ação principal do painel ───────────────────────────────────────────────
  let acao: { rotulo: string; desabilitada?: boolean; ocupada?: boolean; onClick: () => void } | undefined;
  let ajuda: string | undefined;
  if (!visto) {
    if (podeEditar) acao = { rotulo: 'Montar orçamento', desabilitada: ocupado || !os.orderId, ocupada: orc.acao === 'criando', onClick: () => void montarPrimeiro() };
    else ajuda = 'Seu cargo pode consultar orçamentos, mas não criá-los.';
  } else if (emEdicao) {
    if (sub === ETAPA_ORC.itens) {
      acao = { rotulo: 'Continuar para as condições', desabilitada: orc.itens.length === 0, onClick: () => irPara(ETAPA_ORC.condicoes) };
      ajuda = orc.itens.length === 0 ? 'Adicione ao menos um item para continuar.' : undefined;
    } else if (sub === ETAPA_ORC.condicoes) {
      acao = { rotulo: 'Revisar o orçamento', onClick: () => irPara(ETAPA_ORC.revisar) };
    } else {
      acao = { rotulo: 'Enviar para aprovação', desabilitada: ocupado || !envio.podeEnviar, ocupada: orc.acao === 'enviando' || orc.acao === 'salvando', onClick: () => void enviar() };
      ajuda = envio.ajuda;
    }
  } else if (ehAtual) {
    if (visto.status === 'enviado') acao = { rotulo: 'Ir para a aprovação', onClick: () => void sairPara(() => onIrParaFase('aprovacao')) };
    else if (visto.status === 'aprovado') acao = { rotulo: 'Ir para a execução', onClick: () => void sairPara(() => onIrParaFase('execucao')) };
    else if (visto.status === 'recusado' && podeEditar) acao = { rotulo: 'Refazer orçamento', desabilitada: ocupado, ocupada: orc.acao === 'criando', onClick: () => void novaVersao() };
  } else {
    ajuda = 'Você está vendo uma versão anterior. A versão atual está na lista de versões.';
  }

  const secundarias = visto ? (
    <>
      {emEdicao && (
        <Button variant="secondary" disabled={ocupado || !orc.sujo} loading={orc.acao === 'salvando'} onClick={() => void orc.salvar()}>Salvar rascunho</Button>
      )}
      {emEdicao && orc.sujo && <Button variant="ghost" disabled={ocupado} onClick={orc.descartarAlteracoes}>Descartar alterações</Button>}
      {!emEdicao && podeEditar && ehAtual && (visto.status === 'enviado' || visto.status === 'aprovado') && (
        <Button variant="secondary" disabled={ocupado} loading={orc.acao === 'criando'} onClick={() => void novaVersao()}>Revisar (nova versão)</Button>
      )}
      {visto.itens.length > 0 && !(emEdicao && orc.sujo) && (
        <Button variant="ghost" disabled={pdf.baixando} loading={pdf.baixando} onClick={baixarPdf}
          title={visto.status === 'rascunho' ? 'Pré-visualização com marca d\'água' : 'PDF para o cliente (só preço cobrado)'}>
          {visto.status === 'rascunho' ? 'Pré-visualizar PDF' : 'Baixar PDF'}
        </Button>
      )}
    </>
  ) : undefined;

  const painel = (
    <PainelTotal
      titulo="Resumo do orçamento" rotuloTotal="Total do orçamento" total={formatBRL(totalExibido)}
      detalhe={visto ? `${itensDaTela} ${itensDaTela === 1 ? 'item' : 'itens'} · peças ${formatBRL(totalPecas)} · serviços ${formatBRL(totalServicos)}` : undefined}
      linhas={[
        ...(custoVisivel ? [
          { rotulo: 'Custo', valor: formatBRL(custoTotal) },
          { rotulo: 'Margem', valor: `${formatBRL(margem)}${margemPct != null ? ` (${margemPct.toLocaleString('pt-BR')}%)` : ''}`, tom: (margem >= 0 ? 'ok' : 'crit') as 'ok' | 'crit' },
        ] : []),
      ]}
      acao={acao} secundarias={secundarias} ajuda={ajuda}
    >
      {custoVisivel && <p className="osf-nota">Visível só para quem acompanha a margem; não vai no PDF.</p>}
    </PainelTotal>
  );

  // ── Conteúdo do card ───────────────────────────────────────────────────────
  let conteudo: React.ReactNode;
  if (!os.orderId) {
    conteudo = (
      <div className="osf-vazio">
        <AvisoOS tom="warn">A OS ainda não foi salva. Preencha e salve a entrada (cliente, veículo e técnico) e o diagnóstico antes de montar o orçamento.</AvisoOS>
        <Button variant="secondary" onClick={() => onIrParaFase('entrada')}>Ir para a entrada</Button>
      </div>
    );
  } else if (orc.carregando && orc.versoes.length === 0) {
    conteudo = <div className="osf-carregando" role="status">Carregando orçamento…</div>;
  } else if (orc.erro) {
    conteudo = (
      <div className="osf-vazio">
        <AvisoOS tom="crit">{orc.erro}</AvisoOS>
        <Button variant="secondary" onClick={orc.recarregar}>Tentar de novo</Button>
      </div>
    );
  } else if (!visto) {
    conteudo = (
      <div className="osf-vazio">
        <h2 className="osf-vazio__t">Ainda não há orçamento para esta OS</h2>
        <p className="osf-card__sub">
          {pecasDiag.length > 0
            ? `O diagnóstico lista ${pecasDiag.length} ${pecasDiag.length === 1 ? 'peça' : 'peças'} para trocar. Elas entram no orçamento já preenchidas (com o preço do estoque, quando a peça é encontrada).`
            : 'O diagnóstico não tem peças na tabela. Você pode montar o orçamento do zero.'}
        </p>
        {status === 'rascunho' && (
          <AvisoOS tom="warn">A OS ainda está como rascunho: complete a entrada (cliente, telefone, veículo e técnico responsável) e salve para liberar o orçamento.</AvisoOS>
        )}
        {orc.erroAcao && <AvisoOS tom="crit">{orc.erroAcao}</AvisoOS>}
      </div>
    );
  } else if (sub === ETAPA_ORC.itens) {
    conteudo = (
      <>
        {orc.erroAcao && <AvisoOS tom="crit">{orc.erroAcao}</AvisoOS>}
        <EtapaItens
          orc={orc} visto={visto} emEdicao={emEdicao} pecasQueFaltam={pecasQueFaltam} apontamentos={apontamentos}
          onTrazerPecas={() => orc.substituirItens(mesclarPecasDoDiagnostico(orc.itens, pecasDiag))}
        />
      </>
    );
  } else if (sub === ETAPA_ORC.condicoes) {
    conteudo = (
      <>
        {orc.erroAcao && <AvisoOS tom="crit">{orc.erroAcao}</AvisoOS>}
        <EtapaCondicoes orc={orc} visto={visto} emEdicao={emEdicao} />
      </>
    );
  } else {
    conteudo = (
      <EtapaRevisar orc={orc} visto={visto} emEdicao={emEdicao} podeEditar={podeEditar} erroPdf={pdf.erroPdf} onSelecionarVersao={setVerId} />
    );
  }

  const temOrcamento = !!visto;
  return (
    <PaginaFaseOS
      os={os} fase="orcamento" situacao={situacaoDasFases(status)}
      onIrParaFase={(f) => void sairPara(() => onIrParaFase(f))} onBackToStart={() => void sairPara(onBackToStart)}
      onVoltar={voltar}
      backAriaLabel={sub > ETAPA_ORC.itens ? 'Voltar uma etapa' : 'Voltar para o Diagnóstico'}
      subetapas={<SubEtapas etapas={etapas} atual={sub} onSelecionar={irPara} rotuloNav="Etapas do Orçamento" />}
      resumo={painel}
      eventosExtras={eventosDosOrcamentos(orc.versoes)}
    >
      <main className="osf-card" aria-live="polite">
        {conteudo}
        <RodapeEtapa
          onVoltar={voltar}
          onContinuar={temOrcamento && sub < ETAPA_ORC.revisar ? avancar : undefined}
          continuarRotulo={sub === ETAPA_ORC.itens ? 'Condições' : 'Revisar'}
        />
      </main>
    </PaginaFaseOS>
  );
}
