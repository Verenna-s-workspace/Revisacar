import { startTransition, useEffect, useState } from 'react';
import { useAoEscolherResultadoDaBusca } from '../context/BuscaGlobalContext';
import type { AbrirRegistro } from '../types/busca';
import type { NavPage } from '../types/dashboard';
import type { AcaoAlerta } from '../utils/alertas';
import type { Destaque, DestinoCard } from '../utils/destaque';

interface OpcoesNavegacao {
  onLoadOS?: (id: string) => void;
  onOpenLearningCenter?: () => void;
}

/**
 * Tela atual do painel, o que a tela de destino deve focar ao abrir e os caminhos para navegar.
 * Quem decide qual tela desenhar é o roteador, em pages/Dashboard.tsx.
 */
export function useNavegacaoDashboard({ onLoadOS, onOpenLearningCenter }: OpcoesNavegacao) {
  const [page, setPagina] = useState<NavPage>('dashboard');
  // Em transição: se o arquivo da próxima tela ainda não chegou, a tela atual continua à mostra
  // (em vez de piscar "Carregando...") até ele chegar.
  const setPage = (p: NavPage) => startTransition(() => setPagina(p));
  // Foco pendente para a tela de Agendamentos (definido ao navegar a partir da
  // badge "Agendado" ou da aba Agendamentos no perfil de um cliente). Qualquer
  // navegação "normal" (sidebar, menu mobile, botão voltar) passa por
  // `handleNav` e limpa esse foco, para que ele nunca "vaze" para uma visita
  // posterior e não relacionada à tela de Agendamentos.
  const [agendaFocus, setAgendaFocus] = useState<{ search?: string; highlightId?: string } | null>(null);
  // "Agendar" na Visão Geral: abre a Agenda já com o modal de novo agendamento.
  const [agendaNovo, setAgendaNovo] = useState(false);
  // Mesmo mecanismo, agora para o Estoque — usado pelo card "Destaque do Período"
  // em Relatórios pra abrir o Estoque já com a busca preenchida no item clicado.
  const [estoqueFocus, setEstoqueFocus] = useState<{ search?: string } | null>(null);
  // Resultado da busca global (⌘K): a tela de destino abre esse registro assim que a lista dela carrega.
  // Limpo por `handleNav` e consumido pela própria tela (useAbrirRegistro).
  const [abrirRegistro, setAbrirRegistro] = useState<AbrirRegistro | null>(null);
  const registroAberto = () => setAbrirRegistro(null);
  // Destaque de chegada: elemento(s) da tela de destino que pulsam ~4s depois de
  // clicar num card da Visão Geral. Limpo por qualquer navegação "normal".
  const [destaque, setDestaque] = useState<Destaque | null>(null);
  const concluirDestaque = () => setDestaque(null);

  // Trocar de tela começa do topo: a rolagem é da página inteira (a sidebar é
  // sticky), então sem isto a tela nova abria no meio, na altura da anterior.
  useEffect(() => { window.scrollTo(0, 0); }, [page]);

  const handleNav = (p: NavPage) => {
    if (p === 'dicas') { onOpenLearningCenter?.(); return; }
    setAgendaFocus(null); setAgendaNovo(false); setEstoqueFocus(null); setDestaque(null); setAbrirRegistro(null); setPage(p);
  };
  const handleAgendar = () => { setAgendaFocus(null); setAgendaNovo(true); setPage('agendamentos'); };
  // Clique num card da Visão Geral: vai pra tela certa e marca o que deve pulsar lá.
  const irParaDestino = (d: DestinoCard) => {
    setAgendaFocus(null); setEstoqueFocus(null);
    setDestaque({ alvos: [...d.alvos], nonce: Date.now() });
    setPage(d.page);
  };
  const handleGoToAgendamentos = (focus: { search?: string; highlightId?: string }) => {
    setAgendaFocus(focus);
    setPage('agendamentos');
  };
  const handleGoToEstoque = (focus: { search?: string }) => {
    setEstoqueFocus(focus);
    setPage('estoque');
  };

  // Resultado da busca global: vai para a tela do registro e pede para abri-lo (cliente → Clientes, veículo → Veículos,
  // OS → Ordens, no modal de resumo).
  useAoEscolherResultadoDaBusca(r => {
    setAgendaFocus(null); setAgendaNovo(false); setEstoqueFocus(null); setDestaque(null);
    setAbrirRegistro({ tipo: r.tipo, id: r.id, nonce: Date.now() });
    setPage(r.tipo === 'cliente' ? 'clientes' : r.tipo === 'veiculo' ? 'veiculos' : 'ordens');
  });

  // Clique num alerta: abre a tela de destino (Estoque já com a busca no item) ou a OS.
  const handleAcaoAlerta = (acao: AcaoAlerta) => {
    const d = acao.destino;
    if (d.tipo === 'ordem') { onLoadOS?.(d.ordemId); return; }
    if (d.page === 'estoque' && d.busca) { handleGoToEstoque({ search: d.busca }); return; }
    handleNav(d.page);
  };

  return {
    page, setPage, handleNav, handleAgendar, irParaDestino, handleGoToAgendamentos, handleGoToEstoque, handleAcaoAlerta,
    agendaFocus, agendaNovo, estoqueFocus, abrirRegistro, registroAberto, destaque, concluirDestaque,
  };
}
