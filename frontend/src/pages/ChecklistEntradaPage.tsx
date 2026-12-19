import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { useOrdemServico } from '../hooks/useOrdemServico';
import { Topbar } from '../components/Topbar';
import { BarraTopoDesktop } from '../components/BarraTopoDesktop';
import { Lightbox } from '../components/Lightbox';
import { useResponsive } from '../hooks/useResponsive';
import { useConfirm, Button } from '../components/system';
import {
  CabecalhoOS, GavetaOS, LayoutFaseOS, PainelResumo, RodapeEtapa, StepperFases, SubEtapas,
} from '../components/os';
import { EtapaClienteVeiculo } from '../features/Checklist/Entrada/EtapaClienteVeiculo';
import { EtapaRelato } from '../features/Checklist/Entrada/EtapaRelato';
import { EtapaFotos } from '../features/Checklist/Entrada/EtapaFotos';
import { EtapaAssinatura } from '../features/Checklist/Entrada/EtapaAssinatura';
import { tokens } from '../constants';
import { api } from '../utils/api';
import { mensagemDeErro } from '../utils/erros';
import { exportPDF } from '../utils/exportPDF';
import { useAuth } from '../context/AuthContext';
import { salvarOverlay } from '../utils/atendimento_utils';
import type { OSPrefillInput } from '../types/atendimento';
import { sanitizarPrefill } from '../utils/campos_checklist';
import { nomeSugeridoParaTecnico } from '../utils/tecnico_sugerido';
import { AvisoCadastro } from '../features/Checklist/Entrada/CadastroExistente';
import { ETAPA, clienteVeiculoCompleto, etapasDaEntrada, resumoDaEntrada } from '../utils/entrada_os';
import { eventosDaOS } from '../utils/historico_os';
import { montarCabecalhoOS } from '../utils/cabecalho_os';
import { formatarQuando } from '../utils/formato';

interface ChecklistEntradaProps {
  /** Estado da OS — vive no App e é compartilhado entre as fases (entrada, diagnóstico, orçamento). */
  os: ReturnType<typeof useOrdemServico>;
  /** Pré-preenchimento opcional de cliente/veículo pra uma OS NOVA (ex.: "Iniciar Atendimento" a partir de
   *  um agendamento, ou "Fazer OS" a partir de um veículo). Não carrega rascunho existente (isso é do App). */
  prefill?: OSPrefillInput | null;
  onBackToStart?: () => void;
  onNextChecklist?: () => void;
}

/**
 * Fase ENTRADA da OS. Sub-etapas (os.step): 1 Cliente e veículo · 2 Relato e avarias · 3 Fotos · 4 Responsável e assinatura (do técnico, só para o PDF).
 * Estrutura compartilhada com as próximas fases em components/os; as regras estão em utils/entrada_os.ts.
 */
export function ChecklistEntradaPage({ os, prefill, onBackToStart, onNextChecklist }: ChecklistEntradaProps) {
  const { isDesktop } = useResponsive();
  const { user } = useAuth();
  const pedirConfirmacao = useConfirm();

  const step = Math.min(Math.max(os.step, 1), 4);
  const [identificado, setIdentificado] = useState<boolean>(() => !!os.orderId);
  const [historicoAberto, setHistoricoAberto] = useState(false);
  const [destacarFaltas, setDestacarFaltas] = useState(false);
  const [concluindo, setConcluindo] = useState(false);
  const [falhaRascunho, setFalhaRascunho] = useState(false);
  const [falhaVinculo, setFalhaVinculo] = useState<string | null>(null);   // agendamento → OS não gravou

  // ── Pré-preenchimento (Atendimento / veículo) — mesma lógica de antes, só com o salvamento "manter" ────────
  const limpo = useMemo(() => (prefill ? sanitizarPrefill(prefill) : null), [prefill]);
  const prefillAplicado = useRef(false);
  const rascunhoDisparado = useRef(false);   // um só salvamento de criação (dois criariam duas OS)
  const prefillVinculado = useRef(false);

  useEffect(() => {
    if (!prefill || !limpo || prefillAplicado.current) return;
    prefillAplicado.current = true;
    if (limpo.clienteNome) {
      os.setCliente((prev) => ({
        ...prev,
        nome: limpo.clienteNome,
        ...(limpo.clienteDoc ? { doc: limpo.clienteDoc } : {}),
        ...(limpo.clienteTel ? { tel: limpo.clienteTel } : {}),
        ...(limpo.clienteEmail ? { email: limpo.clienteEmail } : {}),
      }));
    }
    os.setVeiculo((prev) => ({
      ...prev,
      modelo: limpo.veiculoModelo,
      placa: limpo.veiculoPlaca,
      ...(limpo.veiculoAno ? { ano: limpo.veiculoAno } : {}),
      ...(limpo.veiculoCor ? { cor: limpo.veiculoCor } : {}),
      ...(limpo.veiculoCombustivel ? { combustivel: limpo.veiculoCombustivel } : {}),
      ...(limpo.veiculoChassi ? { chassi: limpo.veiculoChassi } : {}),
    }));
    // A OS já nasceu de um veículo/cliente cadastrado: o cabeçalho monta direto.
    if (limpo.veiculoPlaca && limpo.veiculoModelo) setIdentificado(true);
  }, [prefill, limpo, os]);

  useEffect(() => { if (os.orderId) setIdentificado(true); }, [os.orderId]);

  // O rascunho é criado ao identificar o veículo (as fotos sobem uma a uma e precisam da OS).
  const cadastroCompleto = clienteVeiculoCompleto(os.cliente, os.veiculo, os.osHeader);
  const criarRascunho = useCallback(() => {
    rascunhoDisparado.current = true;
    setFalhaRascunho(false);
    void os.saveOrder({ manter: true }).then((ok) => { if (!ok) { setFalhaRascunho(true); rascunhoDisparado.current = false; } });
  }, [os]);
  useEffect(() => {
    if (identificado && cadastroCompleto && !os.orderId && !rascunhoDisparado.current && !falhaRascunho) criarRascunho();
  }, [identificado, cadastroCompleto, os.orderId, falhaRascunho, criarRascunho]);

  // Liga o agendamento de origem à OS. Se falhar, a OS continua valendo, mas o agendamento ficaria
  // sem OS em silêncio: avisa e deixa tentar de novo.
  const vincularAgendamento = useCallback((agendamentoId: string, orderId: string) => {
    setFalhaVinculo(null);
    api.atualizarAgendamento(agendamentoId, { ordemServicoId: orderId }).catch((e) => {
      setFalhaVinculo(mensagemDeErro(e, 'Não foi possível ligar o agendamento a esta OS.'));
    });
  }, []);

  useEffect(() => {
    if (!prefill || prefill.apenasPreencher || !os.orderId || prefillVinculado.current || !prefillAplicado.current) return;
    prefillVinculado.current = true;
    salvarOverlay(os.orderId, { iniciadoEm: new Date().toISOString() });
    if (prefill.agendamentoId) vincularAgendamento(prefill.agendamentoId, os.orderId);
  }, [prefill, os.orderId, vincularAgendamento]);

  // Sugere o técnico logado como responsável pela entrada (uma vez; dá para trocar). Não sugere
  // para cargo que não executa serviço (Atendente): ver utils/tecnico_sugerido.
  const tecnicoSugerido = useRef(false);
  useEffect(() => {
    if (!identificado || tecnicoSugerido.current) return;
    tecnicoSugerido.current = true;
    const sugestao = nomeSugeridoParaTecnico(user);
    if (sugestao && !os.tecnico.nome.trim()) os.setTecnico((p) => (p.nome.trim() ? p : { ...p, nome: sugestao }));
  }, [identificado, user, os]);

  // ── Estado de cada sub-etapa / resumo ──────────────────────────────────────
  const { resumo: fotos, liberado } = os.fotosObrig;
  const entrada = {
    identificado, cliente: os.cliente, veiculo: os.veiculo, tecnico: os.tecnico, osHeader: os.osHeader,
    fotos: { resolvidas: fotos.resolvidas, total: fotos.total, liberado },
  };
  const etapas = etapasDaEntrada(entrada);
  const resumo = resumoDaEntrada(etapas, entrada);

  // ── Navegação entre sub-etapas ─────────────────────────────────────────────
  const irPara = (id: number) => {
    // Não dá para pular as 5 fotos (nem pelo resumo): volta para a tela de fotos e realça o que falta.
    if (id > ETAPA.fotos && !liberado) { os.goStep(ETAPA.fotos); setDestacarFaltas(true); return; }
    if (os.orderId) void os.saveOrder({ manter: true });
    os.goStep(id);
  };
  useEffect(() => { if (liberado) setDestacarFaltas(false); }, [liberado]);

  // PDF do checklist de entrada: o gerador de sempre. A assinatura é a do técnico (só na memória); sem ela, linha em branco.
  const gerarPDF = () => {
    exportPDF(os.osHeader, os.cliente, os.veiculo, os.tecnico, [...os.fotosObrig.fotosParaPdf, ...os.photos], os.assinaturaTecnico);
  };

  const concluir = async () => {
    if (!resumo.podeConcluir || concluindo) return;
    setConcluindo(true);
    const ok = await os.saveOrder();
    setConcluindo(false);
    if (ok) onNextChecklist?.();
  };

  const trocarVeiculo = async () => {
    if (os.orderId) {
      const ok = await pedirConfirmacao({
        title: 'Trocar o veículo desta OS?',
        description: 'Os dados do cliente e do veículo serão limpos para você identificar outro. As fotos já registradas continuam na OS.',
        confirmLabel: 'Trocar veículo', tone: 'danger',
      });
      if (!ok) return;
    }
    os.setCliente({ nome: '', doc: '', tel: '', email: '' });
    os.setVeiculo((p) => ({ ...p, id: undefined, placa: '', modelo: '', ano: '', cor: '', combustivel: '', chassi: '' }));
    setIdentificado(false);
    os.goStep(ETAPA.cliente);
  };

  const limparOS = async () => {
    const ok = await pedirConfirmacao({
      title: 'Limpar toda a OS e começar do zero?', description: 'O que foi preenchido nesta tela será descartado.',
      confirmLabel: 'Limpar OS', tone: 'danger',
    });
    if (!ok) return;
    os.novaOrdem();
    setIdentificado(false);
    rascunhoDisparado.current = false;
    tecnicoSugerido.current = false;
  };

  // ── Cabeçalho ──────────────────────────────────────────────────────────────
  const { osHeader, veiculo, cliente } = os;
  const { titulo, meta } = montarCabecalhoOS(osHeader, veiculo, cliente);
  const eventos = eventosDaOS({ orderId: os.orderId, osHeader, fotos: fotos.itens });

  const salvoTxt = os.saveStatus === 'error' ? undefined : os.savedAt ? `Salvo automaticamente às ${os.savedAt}` : undefined;
  const ultima = step === ETAPA.assinatura;

  return (
    <div style={{ fontFamily: tokens.fontSans, background: 'var(--os-bg-canvas)', minHeight: '100dvh', paddingBottom: 'var(--mobile-bottom-nav-h)' }}>
      {isDesktop ? (
        <BarraTopoDesktop
          page="ordens"
          onNav={() => onBackToStart?.()}
          trilha={[
            { rotulo: 'Operação', onClick: onBackToStart },
            { rotulo: 'Ordens', onClick: onBackToStart },
            { rotulo: identificado ? `OS #${osHeader.os_num}` : 'Nova OS' },
          ]}
        />
      ) : (
        <Topbar
          saveStatus={os.saveStatus} savedAt={os.savedAt} onReset={limparOS} onBackToStart={onBackToStart}
          onExportPDF={gerarPDF}
          onBackStep={() => (step > 1 ? irPara(step - 1) : onBackToStart?.())}
          backAriaLabel={step > 1 ? 'Voltar uma etapa' : 'Voltar para a visão geral'}
        />
      )}

      <AvisoCadastro info={os.cadastroInfo} onFechar={() => os.setCadastroInfo(null)} px={isDesktop ? 40 : 16} />

      <LayoutFaseOS
        cabecalho={
          <CabecalhoOS
            identificado={identificado} placa={veiculo.placa} titulo={titulo} status={os.ordemStatus} meta={meta}
            onHistorico={() => setHistoricoAberto(true)}
            acoesMais={[
              { rotulo: 'Gerar PDF da entrada', onClick: gerarPDF },
              { rotulo: 'Limpar OS e recomeçar', perigo: true, onClick: () => void limparOS() },
            ]}
          />
        }
        stepper={<StepperFases atual="entrada" />}
        subetapas={<SubEtapas etapas={etapas} atual={step} onSelecionar={irPara} rotuloNav="Etapas da Entrada" />}
        resumo={
          <PainelResumo
            titulo="Resumo da entrada" etapas={etapas} atual={step} onSelecionar={irPara}
            concluidas={resumo.concluidas} total={resumo.total}
            acao={{ rotulo: 'Concluir entrada e diagnosticar', desabilitada: !resumo.podeConcluir, ocupada: concluindo, onClick: () => void concluir() }}
            ajuda={resumo.ajuda} salvo={salvoTxt}
          />
        }
      >
        <main className="osf-card" aria-live="polite">
          {falhaRascunho && !os.orderId && (
            <div className="osf-aviso" data-tom="crit" role="alert">
              {os.saveError ?? 'Não foi possível criar o rascunho da OS.'}
              <div style={{ marginTop: 10 }}>
                <Button variant="link" size="lg" className="osf-link" onClick={criarRascunho}>Tentar salvar de novo</Button>
              </div>
            </div>
          )}
          {falhaVinculo && prefill?.agendamentoId && os.orderId && (
            <div className="osf-aviso" data-tom="crit" role="alert">
              {falhaVinculo} A OS foi criada, mas o agendamento ainda aparece sem OS.
              <div style={{ marginTop: 10 }}>
                <Button variant="link" size="lg" className="osf-link" onClick={() => vincularAgendamento(prefill.agendamentoId!, os.orderId!)}>Tentar ligar de novo</Button>
              </div>
            </div>
          )}
          {os.saveStatus === 'error' && os.orderId && os.saveError && <div className="osf-aviso" data-tom="crit" role="alert">{os.saveError}</div>}

          {step === ETAPA.cliente && (
            <EtapaClienteVeiculo os={os} identificado={identificado} onIdentificar={() => setIdentificado(true)} onTrocarVeiculo={() => void trocarVeiculo()} />
          )}
          {step === ETAPA.relato && <EtapaRelato os={os} />}
          {step === ETAPA.fotos && <EtapaFotos os={os} destacarFaltas={destacarFaltas} />}
          {step === ETAPA.assinatura && <EtapaAssinatura os={os} onExportPDF={gerarPDF} />}

          <RodapeEtapa
            onVoltar={() => irPara(step - 1)} voltarDesabilitado={step === 1}
            onContinuar={ultima ? undefined : () => irPara(step + 1)}
            continuarRotulo={step === ETAPA.fotos ? 'Continuar para assinatura' : 'Continuar'}
            continuarDesabilitado={!identificado || (step === ETAPA.cliente && !cadastroCompleto)}
          />
        </main>
      </LayoutFaseOS>

      {historicoAberto && (
        <GavetaOS titulo="Histórico da OS" onFechar={() => setHistoricoAberto(false)}>
          {eventos.length === 0 ? (
            <p className="osf-nota">Ainda não há eventos registrados nesta OS.</p>
          ) : (
            <ul className="osf-linha">
              {eventos.map((e) => (
                <li key={e.id}>
                  <span className="osf-linha__ponto" aria-hidden="true" />
                  <div className="osf-linha__txt">
                    <span className="osf-linha__t">{e.texto}</span>
                    <span className="osf-linha__m">{[formatarQuando(e.quando) || (e.quando ?? '').replace('T', ' '), e.por].filter(Boolean).join(' · ')}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <p className="osf-nota">Mostra o que já foi registrado na OS (criação, fotos e assinatura).</p>
        </GavetaOS>
      )}

      <Lightbox src={os.lightbox} onClose={() => os.setLightbox(null)} />
    </div>
  );
}
