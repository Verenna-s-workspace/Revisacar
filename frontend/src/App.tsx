import { mensagemDoErro } from './utils/api_erro';
import { startTransition, Suspense, useEffect, useState } from 'react';
import { useOrdemServico } from './hooks/useOrdemServico';
import { api } from './utils/api';
import type { AuthResult } from './types';
import type { OSPrefillInput } from './types/atendimento';
import { useAuth } from './context/AuthContext';
import { DEVICE_OFICINA_KEY } from './utils/acesso_equipe_utils';
import { preCarregarQuandoOcioso, telaSobDemanda } from './utils/telaSobDemanda';
import { faseDoStatus, type FaseId } from './utils/os_fases';

// Cada tela é um arquivo à parte, baixado quando abre (ver utils/telaSobDemanda.ts).
const ChecklistEntradaPage = telaSobDemanda(() => import('./pages/ChecklistEntradaPage').then((m) => m.ChecklistEntradaPage));
const ChecklistDiagnosticoPage = telaSobDemanda(() => import('./pages/ChecklistDiagnosticoPage').then((m) => m.ChecklistDiagnosticoPage));
const OrcamentoPage = telaSobDemanda(() => import('./features/Orcamento/OrcamentoPage').then((m) => m.OrcamentoPage));
const AprovacaoPage = telaSobDemanda(() => import('./features/Aprovacao/AprovacaoPage').then((m) => m.AprovacaoPage));
const ExecucaoPage = telaSobDemanda(() => import('./features/Execucao/ExecucaoPage').then((m) => m.ExecucaoPage));
const FechamentoPage = telaSobDemanda(() => import('./features/Fechamento/FechamentoPage').then((m) => m.FechamentoPage));
const Dashboard = telaSobDemanda(() => import('./pages/Dashboard').then((m) => m.Dashboard));
const AuthPage = telaSobDemanda(() => import('./pages/AuthPage').then((m) => m.AuthPage));
const ResetPasswordScreen = telaSobDemanda(() => import('./pages/ResetPasswordScreen').then((m) => m.ResetPasswordScreen));
const CentroAprendizadoModal = telaSobDemanda(
  () => import('./features/Dashboard/LearningCenter/CentroAprendizadoModal').then((m) => m.CentroAprendizadoModal));

type View = 'dashboard' | 'os' | 'os2' | 'orcamento' | 'aprovacao' | 'execucao' | 'fechamento' | 'login' | 'reset-password';

function TelaCarregando() {
  return (
    <div style={{
      minHeight: '100dvh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--os-bg-canvas)'
    }}>
      <div style={{
        padding: '20px',
        borderRadius: 'var(--radius-md)',
        background: 'var(--color-surface)',
        boxShadow: 'var(--shadow-md)'
      }}>
        <p>Carregando...</p>
      </div>
    </div>
  );
}

export function App() {
  const { user, loading, login, logout } = useAuth();

  const [view, setViewAgora]            = useState<View>('dashboard');
  // Em transição: se o arquivo da próxima tela ainda não chegou, a atual continua à mostra.
  const setView = (v: View) => startTransition(() => setViewAgora(v));
  // UMA instância do estado da OS, compartilhada por entrada (os), diagnóstico (os2) e
  // orçamento: sem isso cada tela começava uma OS em branco e salvar criava OS duplicada.
  const os = useOrdemServico();
  const [prefillOS, setPrefillOS]       = useState<OSPrefillInput | null>(null);
  // Link do e-mail de "esqueci a senha": /reset-password?token=...  Abre direto a tela de nova
  // senha. O token fica só em memória (a tela tira ele da barra de endereço ao abrir).
  const abriuLinkDeRedefinicao = window.location.pathname === '/reset-password';
  const [resetToken]                   = useState<string | null>(() =>
    abriuLinkDeRedefinicao ? new URLSearchParams(window.location.search).get('token') : null);
  const [authMode, setAuthMode]         = useState<'login' | 'reset-password'>(
    abriuLinkDeRedefinicao ? 'reset-password' : 'login');
  // Central de Aprendizado — vive aqui (acima de Dashboard) porque o botão
  // "Dicas" está disponível em qualquer página do painel, e Dashboard só
  // renderiza uma página por vez internamente.
  const [showLearningCenter, setShowLearningCenter] = useState(false);

  // Sem login: enquanto a pessoa digita, o painel já vai baixando. Logado: as telas da OS vêm em
  // segundo plano, pra "Nova OS" e "Abrir OS" abrirem na hora.
  const logado = !!user;
  useEffect(() => {
    if (loading) return;
    preCarregarQuandoOcioso(logado
      ? [ChecklistEntradaPage, ChecklistDiagnosticoPage, OrcamentoPage, AprovacaoPage, ExecucaoPage, FechamentoPage]
      : [Dashboard]);
  }, [loading, logado]);

  // Show loading indicator while checking auth status
  if (loading) {
    return <TelaCarregando />;
  }

  // ── Navegação ──────────────────────────────────────────────────────────────
  const handleStartNew = () => {
    os.novaOrdem();
    setPrefillOS(null);
    setView('os');            // sempre abre o checklist de entrada (fluxo de entrada)
  };

  // Igual a handleStartNew, mas pré-preenchendo cliente/veículo (usado pelo
  // botão "Iniciar Atendimento" da tela de Atendimento — ver Seção 8 do prompt).
  const handleStartNewComPrefill = (prefill: OSPrefillInput) => {
    os.novaOrdem();
    setPrefillOS(prefill);
    setView('os');
  };

  // Abre uma OS existente. Rascunho volta pro checklist; depois o status decide a fase:
  // em_orcamento → Orçamento · pendente_aprovacao/recusada → Aprovação · aprovada/em_execucao/aguardando → Execução ·
  // finalizada → Fechamento. (As etapas anteriores continuam a um clique, pelo stepper.)
  const handleLoadRascunho = async (ordem: { id: string; status?: string }) => {
    await os.loadOrder(ordem);
    setPrefillOS(null);
    if (!ordem.status || ordem.status === 'rascunho') { setView('os'); return; }
    const fase = faseDoStatus(ordem.status);
    setView(fase === 'aprovacao' ? 'aprovacao' : fase === 'execucao' ? 'execucao' : fase === 'fechamento' ? 'fechamento' : 'orcamento');
  };

  const handleBackToDashboard = () => {
    setView('dashboard');
    setPrefillOS(null);
  };

  // As etapas começam sempre na primeira aba: o `step` é do hook compartilhado.
  const handleGoToCheck2 = () => {
    os.goStep(1);
    setView('os2');           // chamado pelo botão "Próxima etapa" do Step3
  };

  const handleGoToEntrada = () => {
    os.goStep(1);
    setView('os');
  };

  // "Voltar" na primeira etapa do diagnóstico: cai na última etapa da Entrada (Encerramento).
  const handleBackToEntradaFim = () => {
    os.goStep(4);       // última sub-etapa da Entrada (Assinatura)
    setView('os');
  };

  const handleGoToOrcamento = () => {
    setView('orcamento');
    window.scrollTo({ top: 0 });
  };

  // Navegação entre as fases (stepper e botões das telas de fase).
  const handleIrParaFase = (fase: FaseId) => {
    if (fase === 'entrada') return handleGoToEntrada();
    if (fase === 'diagnostico') return handleGoToCheck2();
    setView(fase);
    window.scrollTo({ top: 0 });
  };

  const handleLoadOS = async (id: string) => {
    try {
      const ordem = await api.obterOrdem(id);
      await handleLoadRascunho(ordem);
    } catch (e) {
      console.error('Erro ao carregar OS:', e);
      window.alert(mensagemDoErro(e, 'Não foi possível abrir essa OS. Verifique a internet e tente de novo.'));
    }
  };

  const handleBackToLogin = () => {
    // Sai de /reset-password: sem isso, recarregar a página reabriria a tela de redefinição.
    if (window.location.pathname !== '/app/') window.history.replaceState(null, '', '/app/');
    setAuthMode('login');
  };

  // ── Render ─────────────────────────────────────────────────────────────────

  // Barreira de login — o AuthPage cuida do dono (CNPJ+senha) e do funcionário
  // (nome + PIN) no mesmo layout: o painel da marca desliza de um lado pro
  // outro, então os dois precisam viver no mesmo componente (não desmontar).
  if (!user) {
    return <Suspense fallback={<TelaCarregando />}>{telaDeEntrada()}</Suspense>;
  }

  return <Suspense fallback={<TelaCarregando />}>{painel()}</Suspense>;

  function telaDeEntrada() {
    if (authMode === 'reset-password') {
      return (
        <ResetPasswordScreen token={resetToken} onVoltar={handleBackToLogin} />
      );
    }

    return (
      <AuthPage
        onAuthenticated={(result, role) => {
          login(result);
          // Guarda o CNPJ neste dispositivo — é o que permite a tela de
          // login de funcionário já abrir direto no seletor de nomes,
          // sem pedir CNPJ de novo (ver FuncionarioLoginScreen).
          if (role === 'dono' && result.doc) localStorage.setItem(DEVICE_OFICINA_KEY, result.doc);
          // depois do login vai pro dash
          setView('dashboard');
        }}
      />
    );
  }

  function painel() {
    return (
      <div style={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column'
      }}>

        {/* Main content */}
        <div style={{ flex: 1 }}>
          {view === 'dashboard' ? (
            <Dashboard
              onNewOS={handleStartNew}
              onLoadOS={handleLoadOS}
              onNewOSComPrefill={handleStartNewComPrefill}
              onOpenLearningCenter={() => setShowLearningCenter(true)}
            />
          ) : view === 'fechamento' ? (
            <FechamentoPage
              os={os}
              onBackToStart={handleBackToDashboard}
              onIrParaFase={handleIrParaFase}
            />
          ) : view === 'execucao' ? (
            <ExecucaoPage
              os={os}
              onBackToStart={handleBackToDashboard}
              onIrParaFase={handleIrParaFase}
            />
          ) : view === 'aprovacao' ? (
            <AprovacaoPage
              os={os}
              onBackToStart={handleBackToDashboard}
              onIrParaFase={handleIrParaFase}
            />
          ) : view === 'orcamento' ? (
            <OrcamentoPage
              os={os}
              onBackToStart={handleBackToDashboard}
              onIrParaFase={handleIrParaFase}
            />
          ) : view === 'os2' ? (
            <ChecklistDiagnosticoPage
              os={os}
              onBackToStart={handleBackToDashboard}
              onNextChecklist={handleGoToOrcamento}
              onPrevChecklist={handleBackToEntradaFim}
            />
          ) : view === 'os' ? (
            <ChecklistEntradaPage
              os={os}
              prefill={prefillOS}
              onBackToStart={handleBackToDashboard}
              onNextChecklist={handleGoToCheck2}   // ← permite ir para ChecklistDiagnosticoPage
            />
          ) : (
            // Fallback (shouldn't reach here)
            <Dashboard
              onNewOS={handleStartNew}
              onLoadOS={handleLoadOS}
              onNewOSComPrefill={handleStartNewComPrefill}
              onOpenLearningCenter={() => setShowLearningCenter(true)}
            />
          )}
        </div>

        {showLearningCenter && (
          <Suspense fallback={null}>
            <CentroAprendizadoModal onClose={() => setShowLearningCenter(false)} />
          </Suspense>
        )}
      </div>
    );
  }
}