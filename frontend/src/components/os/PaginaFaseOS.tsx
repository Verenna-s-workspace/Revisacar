import { useMemo, useState, type ReactNode } from 'react';
import type { useOrdemServico } from '../../hooks/useOrdemServico';
import { Topbar } from '../Topbar';
import { BarraTopoDesktop } from '../BarraTopoDesktop';
import { Lightbox } from '../Lightbox';
import { useResponsive } from '../../hooks/useResponsive';
import { montarCabecalhoOS } from '../../utils/cabecalho_os';
import { eventosDaOS, type EventoOS } from '../../utils/historico_os';
import type { FaseId, SituacaoFases } from '../../utils/os_fases';
import { CabecalhoOS, type AcaoMais } from './CabecalhoOS';
import { GavetaOS } from './GavetaOS';
import { LayoutFaseOS } from './LayoutFaseOS';
import { StepperFases } from './StepperFases';
import { formatarQuando } from '../../utils/formato';
import './os-fase.css';

interface PaginaFaseOSProps {
  os: ReturnType<typeof useOrdemServico>;
  fase: FaseId;
  situacao: SituacaoFases;
  /** Clique numa fase já alcançada do stepper. */
  onIrParaFase: (fase: FaseId) => void;
  onBackToStart: () => void;
  /** Seta "voltar" da barra do celular (uma etapa). */
  onVoltar: () => void;
  backAriaLabel: string;
  /** <SubEtapas …/> — ausente em fases de tela única (Aprovação). */
  subetapas?: ReactNode;
  /** Painel lateral "Resumo da fase". */
  resumo?: ReactNode;
  acoesMais?: AcaoMais[];
  /** Eventos da fase (orçamento enviado, aprovado…) somados ao histórico da OS. */
  eventosExtras?: EventoOS[];
  /** Modais e gavetas da fase. */
  overlays?: ReactNode;
  /** O card da etapa (use <main className="osf-card">). */
  children: ReactNode;
}

/**
 * Casca das fases depois do Diagnóstico (Orçamento, Aprovação, Execução, Fechamento): top bar,
 * cabeçalho da OS, stepper de fases, histórico em gaveta e o layout card + resumo. Cada fase só
 * entrega as sub-etapas, o card e o painel de resumo — o resto é o mesmo de Entrada e Diagnóstico.
 */
export function PaginaFaseOS({
  os, fase, situacao, onIrParaFase, onBackToStart, onVoltar, backAriaLabel,
  subetapas, resumo, acoesMais, eventosExtras = [], overlays, children,
}: PaginaFaseOSProps) {
  const { isDesktop } = useResponsive();
  const [historicoAberto, setHistoricoAberto] = useState(false);

  const { osHeader, veiculo, cliente } = os;
  const { titulo, meta } = montarCabecalhoOS(osHeader, veiculo, cliente);
  const eventos = useMemo(
    () => [...eventosDaOS({ orderId: os.orderId, osHeader, fotos: os.fotosObrig.resumo.itens }), ...eventosExtras].sort((a, b) => b.ms - a.ms),
    [os.orderId, osHeader, os.fotosObrig.resumo.itens, eventosExtras],
  );

  return (
    <div style={{ fontFamily: 'var(--font-sans)', background: 'var(--os-bg-canvas)', minHeight: '100dvh', paddingBottom: 'var(--mobile-bottom-nav-h)' }}>
      {isDesktop ? (
        <BarraTopoDesktop
          page="ordens"
          onNav={() => onBackToStart()}
          trilha={[
            { rotulo: 'Operação', onClick: onBackToStart },
            { rotulo: 'Ordens', onClick: onBackToStart },
            { rotulo: `OS #${osHeader.os_num}` },
          ]}
        />
      ) : (
        <Topbar saveStatus="" savedAt={null} onBackToStart={onBackToStart} onBackStep={onVoltar} backAriaLabel={backAriaLabel} />
      )}

      <LayoutFaseOS
        cabecalho={
          <CabecalhoOS
            identificado placa={veiculo.placa} titulo={titulo} status={os.ordemStatus} meta={meta}
            onHistorico={() => setHistoricoAberto(true)} acoesMais={acoesMais}
          />
        }
        stepper={<StepperFases atual={fase} concluidas={situacao.concluidas} alcancadas={situacao.alcancadas} onSelecionar={onIrParaFase} />}
        subetapas={subetapas ?? null}
        resumo={resumo ?? null}
      >
        {children}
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
          <p className="osf-nota">Mostra o que já foi registrado na OS (criação, fotos e orçamento).</p>
        </GavetaOS>
      )}

      {overlays}
      <Lightbox src={os.lightbox} onClose={() => os.setLightbox(null)} />
    </div>
  );
}
