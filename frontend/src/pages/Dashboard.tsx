import { useEffect, useRef, useState } from 'react';
import '../styles/dashboard.css';
import { tokens } from '../constants';
import { useResponsive } from '../hooks/useResponsive';
import { useOrdens } from '../hooks/useOrdens';
import { useVisaoGeral } from '../hooks/useVisaoGeral';
import { useAlertas } from '../hooks/useAlertas';
import { useNavegacaoDashboard } from '../hooks/useNavegacaoDashboard';

import { useAuth } from '../context/AuthContext';
import { podeEditarConfiguracoes, sincronizarOficinaConfig } from '../utils/oficina_config';
import { preCarregarQuandoOcioso, telaSobDemanda } from '../utils/telaSobDemanda';
import { PrivacidadeProvider } from '../context/PrivacidadeContext';
import { BuscaGlobalProvider } from '../context/BuscaGlobalContext';
import { BotaoPrivacidade } from '../components/Privacidade';
import { DESTINOS_ALERTAS } from '../utils/destaque';

// Components
import { MobileSafeTop, MobileNav, NAV_ITEMS, TELAS_COM_PRIVACIDADE } from '../components/layout/Navigation';
import { DesktopShell } from '../components/DesktopShell';
import { OSModal, OrdensPage } from '../features/Dashboard/OrdensPage';
import { VisaoGeralDesktop } from '../features/Dashboard/VisaoGeral/VisaoGeralDesktop';
import { VisaoGeralMobile } from '../features/Dashboard/VisaoGeral/VisaoGeralMobile';

// High-fidelity Sub-pages — cada uma num arquivo à parte, baixado quando abre ou em segundo plano
// depois que a Visão Geral aparece (ver utils/telaSobDemanda.ts).
const ClientesPage = telaSobDemanda(() => import('../features/Dashboard/Clientes/ClientesPage').then((m) => m.ClientesPage));
const VeiculosPage = telaSobDemanda(() => import('../features/Dashboard/Veiculos/VeiculosPage').then((m) => m.VeiculosPage));
const EstoquePage = telaSobDemanda(() => import('../features/Dashboard/EstoquePage').then((m) => m.EstoquePage));
const FinanceiroPage = telaSobDemanda(() => import('../features/Dashboard/FinanceiroPage').then((m) => m.FinanceiroPage));
const ConfiguracoesPage = telaSobDemanda(() => import('../features/Dashboard/ConfiguracoesPage').then((m) => m.ConfiguracoesPage));
const AgendamentosPage = telaSobDemanda(() => import('../features/Dashboard/Agendamentos/AgendamentosPage').then((m) => m.AgendamentosPage));
const ServicosPage = telaSobDemanda(() => import('../features/Dashboard/ServicosPage').then((m) => m.ServicosPage));
const RelatoriosPage = telaSobDemanda(() => import('../features/Dashboard/Relatorios/RelatoriosPage').then((m) => m.RelatoriosPage));
const AtendimentoPage = telaSobDemanda(() => import('../features/Dashboard/Atendimento/AtendimentoPage').then((m) => m.AtendimentoPage));
const AlertasPage = telaSobDemanda(() => import('../features/Dashboard/Alertas/AlertasPage').then((m) => m.AlertasPage));
const MaisPage = telaSobDemanda(() => import('../features/Dashboard/Mais/MaisPage').then((m) => m.MaisPage));
const SUBPAGINAS = [AtendimentoPage, AgendamentosPage, AlertasPage, ClientesPage, VeiculosPage, EstoquePage,
  ServicosPage, FinanceiroPage, RelatoriosPage, ConfiguracoesPage, MaisPage];

// Types
import type { NavPage, OrdemRow } from '../types/dashboard';
import type { OSPrefillInput } from '../types/atendimento';

// ── PlaceholderPage ───────────────────────────────────────────────────────────

function PlaceholderPage({ page, onNav, isMobile, onNewOS }: { page: NavPage; onNav: (p: NavPage) => void; isMobile: boolean; onNewOS: () => void }) {
  const nav = NAV_ITEMS.find(n => n.id === page);
  const content = (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, padding: 40 }}>
      <div style={{ width: 72, height: 72, borderRadius: 20, background: 'rgba(204,20,0,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#CC1400' }}>{nav?.icon}</div>
      <div style={{ fontWeight: 700, fontSize: '1.1rem', color: tokens.color.text }}>{nav?.label}</div>
      <div style={{ color: tokens.color.muted, fontSize: '0.87rem', textAlign: 'center', maxWidth: 280 }}>Esta tela está em desenvolvimento.</div>
      <button onClick={() => onNav('dashboard')} style={{ padding: '10px 22px', background: '#CC1400', color: 'white', border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: '0.875rem', fontWeight: 600 }}>← Dashboard</button>
    </div>
  );
  if (isMobile) return (
    <div style={{ background: tokens.color.bg, minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <MobileSafeTop />{content}<MobileNav active={page} onNav={onNav} onNewOS={onNewOS} />
    </div>
  );
  return (
    <DesktopShell page={page} onNav={onNav} onNewOS={onNewOS}>
      {content}
    </DesktopShell>
  );
}

// ── ShellPage ──────────────────────────────────────────────────────────────
// Pra páginas "sem chrome própria" (FinanceiroPage, ConfiguracoesPage — só
// devolvem o conteúdo interno, sem Sidebar/topbar). Reaproveita a mesma casca
// da PlaceholderPage, mas com o conteúdo real no lugar do placeholder.

function ShellPage({ page, onNav, isMobile, onNewOS, semCabecalho = false, mobileSemRecuo = false, children }: { page: NavPage; onNav: (p: NavPage) => void; isMobile: boolean; onNewOS: () => void; /** Desktop: a tela traz o próprio cabeçalho (sem o "Olá, …" nem o respiro padrão). */ semCabecalho?: boolean; /** Celular: a tela é de borda a borda e traz o próprio topo (incluindo o olhinho da privacidade), como Clientes. */ mobileSemRecuo?: boolean; children: React.ReactNode }) {
  if (isMobile && mobileSemRecuo) return (
    <div style={{ background: tokens.color.bg, minHeight: '100dvh', paddingBottom: 'var(--mobile-bottom-nav-h)', display: 'flex', flexDirection: 'column' }}>
      <MobileSafeTop />
      {children}
      <MobileNav active={page} onNav={onNav} onNewOS={onNewOS} />
    </div>
  );
  if (isMobile) return (
    <div style={{ background: tokens.color.bg, minHeight: '100dvh', paddingBottom: 'var(--mobile-bottom-nav-h)' }}>
      <MobileSafeTop />
      {TELAS_COM_PRIVACIDADE.includes(page) && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '4px 4px 0' }}><BotaoPrivacidade variante="mobile" /></div>
      )}
      <div style={{ padding: '8px 14px 32px' }}>{children}</div>
      <MobileNav active={page} onNav={onNav} onNewOS={onNewOS} />
    </div>
  );
  return (
    <DesktopShell page={page} onNav={onNav} onNewOS={onNewOS} recuo={!semCabecalho}>
      {children}
    </DesktopShell>
  );
}

// ── Dashboard ─────────────────────────────────────────────────────────────────

interface DashboardProps { onNewOS: () => void; onLoadOS?: (id: string) => void; onNewOSComPrefill?: (prefill: OSPrefillInput) => void; onOpenLearningCenter?: () => void }

// O Modo Privacidade vale pro painel todo (Visão Geral, Financeiro e Relatórios),
// por isso o Provider fica aqui, acima das telas.
export function Dashboard(props: DashboardProps) {
  return (
    <PrivacidadeProvider>
      <BuscaGlobalProvider>
        <DashboardConteudo {...props} />
      </BuscaGlobalProvider>
    </PrivacidadeProvider>
  );
}

function DashboardConteudo({ onNewOS, onLoadOS, onNewOSComPrefill, onOpenLearningCenter }: DashboardProps) {
  const { user } = useAuth();
  // isCompact (< 980px): celular, celular deitado, tablet e dobrável usam o
  // layout mobile. Antes só < 640px — o resto ganhava a sidebar de 240px.
  const { isCompact: isMobile } = useResponsive();
  const { ordens, loading: ordensLoading, erro: ordensErro } = useOrdens();
  const { dados: vg, loading, erro: vgErro, recarregar: recarregarVg, salvarMeta } = useVisaoGeral();
  const alertasResumo = useAlertas();
  const {
    page, handleNav, handleAgendar, irParaDestino, handleGoToAgendamentos, handleGoToEstoque, handleAcaoAlerta,
    agendaFocus, agendaNovo, estoqueFocus, abrirRegistro, registroAberto, destaque, concluirDestaque,
  } = useNavegacaoDashboard({ onLoadOS, onOpenLearningCenter });
  // Esta tela fica montada enquanto se navega pelas outras páginas: sem isto,
  // lançamentos feitos no Financeiro (ou OS criadas) não apareciam aqui até
  // recarregar o navegador. Ao VOLTAR pra Visão Geral, busca de novo.
  const jaMontou = useRef(false);
  useEffect(() => {
    if (!jaMontou.current) { jaMontou.current = true; return; }
    if (page === 'dashboard') recarregarVg();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);
  // Dados da oficina (horário da Agenda) vêm do servidor: atualiza a cópia local uma vez por
  // abertura, pra outro aparelho ver o que foi salvo em Configurações.
  useEffect(() => {
    void sincronizarOficinaConfig(podeEditarConfiguracoes(user));
    preCarregarQuandoOcioso(SUBPAGINAS);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [sel, setSel] = useState<OrdemRow | null>(null);
  if (page === 'mais') {
    if (!isMobile) {
      return (
        <ShellPage page={page} onNav={handleNav} isMobile={false} onNewOS={onNewOS} semCabecalho>
          <MaisPage onNav={handleNav} />
        </ShellPage>
      );
    }
    return (
      <div style={{ background: tokens.color.bg, minHeight: '100dvh', paddingBottom: 'var(--mobile-bottom-nav-h)', display: 'flex', flexDirection: 'column' }}>
        <MaisPage onNav={handleNav} />
        <MobileNav active="mais" onNav={handleNav} onNewOS={onNewOS} />
      </div>
    );
  }
  if (page === 'alertas') {
    return <AlertasPage onNav={handleNav} isMobile={isMobile} onNewOS={onNewOS} onAcao={handleAcaoAlerta} destaque={destaque} onDestaqueConcluido={concluirDestaque} />;
  }
  if (page === 'ordens') {
    return <OrdensPage ordens={ordens} loading={ordensLoading} onNewOS={onNewOS} onLoadOS={onLoadOS} onNav={handleNav} isMobile={isMobile} abrirRegistro={abrirRegistro} onRegistroAberto={registroAberto} />;
  }
  if (page === 'atendimento') {
    return (
      <AtendimentoPage
        onNav={handleNav}
        isMobile={isMobile}
        onNewOS={onNewOS}
        onLoadOS={onLoadOS}
        onNewOSComPrefill={onNewOSComPrefill}
        onVerClientesNaoAvisados={() => irParaDestino(DESTINOS_ALERTAS.clientesParaAvisar)}
      />
    );
  }
  if (page === 'agendamentos') {
    return (
      <AgendamentosPage
        onNav={handleNav}
        isMobile={isMobile}
        onNewOS={onNewOS}
        initialSearch={agendaFocus?.search}
        initialHighlightId={agendaFocus?.highlightId}
        initialNovo={agendaNovo}
      />
    );
  }
  if (page === 'veiculos') {
    return <VeiculosPage onNav={handleNav} isMobile={isMobile} onNewOS={onNewOS} onNewOSComPrefill={onNewOSComPrefill} abrirRegistro={abrirRegistro} onRegistroAberto={registroAberto} />;
  }
  if (page === 'estoque') {
    return (
      <EstoquePage
        onNav={handleNav}
        isMobile={isMobile}
        onNewOS={onNewOS}
        initialSearch={estoqueFocus?.search}
      />
    );
  }
  if (page === 'clientes') {
    return (
      <ClientesPage
        onNav={handleNav}
        isMobile={isMobile}
        onNewOS={onNewOS}
        onNewOSComPrefill={onNewOSComPrefill}
        onLoadOS={onLoadOS}
        onGoToAgendamentos={handleGoToAgendamentos}
        abrirRegistro={abrirRegistro}
        onRegistroAberto={registroAberto}
      />
    );
  }
  if (page === 'servicos') {
    return <ServicosPage onNav={handleNav} isMobile={isMobile} onNewOS={onNewOS} />;
  }
  if (page === 'relatorios') {
    return (
      <RelatoriosPage
        onNav={handleNav}
        isMobile={isMobile}
        onNewOS={onNewOS}
        onGoToEstoque={handleGoToEstoque}
        destaque={destaque}
        onDestaqueConcluido={concluirDestaque}
      />
    );
  }
  if (page === 'financeiro') {
    return (
      <ShellPage page={page} onNav={handleNav} isMobile={isMobile} onNewOS={onNewOS} semCabecalho mobileSemRecuo>
        <FinanceiroPage isMobile={isMobile} destaque={destaque} onDestaqueConcluido={concluirDestaque} />
      </ShellPage>
    );
  }
  if (page === 'configuracoes') {
    return (
      <ShellPage page={page} onNav={handleNav} isMobile={isMobile} onNewOS={onNewOS} semCabecalho>
        <ConfiguracoesPage isMobile={isMobile} />
      </ShellPage>
    );
  }
  if (page !== 'dashboard') {
    return <PlaceholderPage page={page} onNav={handleNav} isMobile={isMobile} onNewOS={onNewOS} />;
  }

  // ── MOBILE ─────────────────────────────────────────────────────────────────
  // Redesign "Hoje" (VisaoGeral/VisaoGeralMobile), sem top-bar.
  if (isMobile) return (
    <>
      <MobileSafeTop />
      <VisaoGeralMobile
        vg={vg}
        vgLoading={loading}
        vgErro={vgErro}
        onRecarregarVg={recarregarVg}
        alertas={alertasResumo}
        onNav={handleNav}
        onNewOS={onNewOS}
        onAbrirOS={setSel}
        onAcaoAlerta={handleAcaoAlerta}
        onIrParaDestino={irParaDestino}
      />
      <MobileNav active={page} onNav={handleNav} onNewOS={onNewOS} />
      {sel && <OSModal ordem={sel} onClose={() => setSel(null)} onEdit={() => { onLoadOS?.(sel.id); setSel(null); }} />}
    </>
  );

  // ── DESKTOP ────────────────────────────────────────────────────────────────
  // Redesign "Hoje" (VisaoGeral/VisaoGeralDesktop).
  return (
    <>
      <DesktopShell page={page} onNav={handleNav} onNewOS={onNewOS}>
        <VisaoGeralDesktop
          vg={vg}
          vgLoading={loading}
          vgErro={vgErro}
          onRecarregarVg={recarregarVg}
          onSalvarMeta={salvarMeta}
          alertas={alertasResumo}
          onNav={handleNav}
          onNewOS={onNewOS}
          onAgendar={handleAgendar}
          onAbrirOS={setSel}
          onAcaoAlerta={handleAcaoAlerta}
          onIrParaDestino={irParaDestino}
        />
      </DesktopShell>
      {sel && <OSModal ordem={sel} onClose={() => setSel(null)} onEdit={() => { onLoadOS?.(sel.id); setSel(null); }} />}
    </>
  );
}

