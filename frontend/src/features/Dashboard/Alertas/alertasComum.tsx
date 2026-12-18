// Partes compartilhadas por AlertasDesktop e AlertasMobile (padrão <tela>Comum).

import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '../../../components/system';
import { api } from '../../../utils/api';
import { limparOpcionais, mensagemDoErro } from '../../../utils/api_erro';
import { telefoneParaWhatsApp } from '../../../utils/orcamento_link_utils';
import type { EstoqueItem, NovoEstoqueItemInput } from '../../../types/estoque';
import type { OrdemRow } from '../../../types/dashboard';
import { formatarDiaMesHora } from '../../../utils/formato';
import type { AcaoAlerta, AlertaEscondido, AlertaItem, FonteAlertaId, GrupoAlertas, SeveridadeAlerta } from '../../../utils/alertas';

/**
 * OS e itens de estoque em cache para as ações dos alertas (WhatsApp, modais), recarregados quando a
 * lista de alertas muda.
 * - Falha nas OS vira `erroOrdens`: sem ele o WhatsApp abria sem número e ninguém ficava sabendo.
 * - Falha no estoque não precisa de aviso: as ações buscam o item direto (`api.obterItemEstoque`)
 *   quando ele não está no mapa.
 */
export function useMapasAlertas(alertas: AlertaItem[]) {
  const [ordensMapa, setOrdensMapa] = useState<Map<string, OrdemRow>>(new Map());
  const [estoqueMapa, setEstoqueMapa] = useState<Map<string, EstoqueItem>>(new Map());
  const [erroOrdens, setErroOrdens] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;
    api.listarOrdens()
      .then((lista: OrdemRow[]) => {
        if (!ativo || !Array.isArray(lista)) return;
        setOrdensMapa(new Map(lista.map(o => [o.id, o])));
        setErroOrdens(null);
      })
      .catch((e: unknown) => {
        if (ativo) setErroOrdens(mensagemDoErro(e, 'Não foi possível carregar as ordens de serviço.'));
      });

    api.listarEstoque()
      .then((lista: EstoqueItem[]) => {
        if (!ativo || !Array.isArray(lista)) return;
        setEstoqueMapa(new Map(lista.map(i => [i.id, i])));
      })
      .catch(() => { /* sem aviso: as ações buscam o item direto (ver comentário acima) */ });

    return () => { ativo = false; };
  }, [alertas]);

  return { ordensMapa, estoqueMapa, erroOrdens };
}

export type Filtro = 'todos' | SeveridadeAlerta;

export const LIMITE_POR_GRUPO = 2;

export function idObjetoDoAlerta(alertaId: string): string {
  const pos = alertaId.indexOf(':');
  return pos >= 0 ? alertaId.slice(pos + 1) : alertaId;
}

export function textoVerMais(fonte: FonteAlertaId, ocultos: AlertaItem[]): string {
  const n = ocultos.length;
  const exemplos = ocultos
    .slice(0, 2)
    .map(i => i.titulo.split(' · ')[0].split(' — ')[0].toLowerCase())
    .join(', ');
  const substantivo =
    fonte === 'estoque_baixo' || fonte === 'reserva_sem_estoque' || fonte === 'estoque_quarentena'
      ? n === 1 ? 'peça' : 'peças'
      : n === 1 ? 'alerta' : 'alertas';
  return exemplos ? `Ver mais ${n} ${substantivo} (${exemplos})` : `Ver mais ${n} ${substantivo}`;
}

function telefoneDaOrdem(ordem?: OrdemRow): string | null {
  if (!ordem) return null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let pl: any = ordem.payload;
  if (typeof pl === 'string') {
    try { pl = JSON.parse(pl); } catch { pl = {}; }
  }
  const tel = pl?.cliente?.tel;
  return typeof tel === 'string' ? telefoneParaWhatsApp(tel) : null;
}

export interface OpcoesVistaAlertas {
  grupos: GrupoAlertas[];
  alertas: AlertaItem[];
  onRecarregar: () => void;
  onAdiar: (alertaId: string, dias: number) => Promise<boolean>;
  onDispensar: (alertaId: string) => Promise<boolean>;
  onRestaurar: (alertaId: string) => Promise<boolean>;
}

/**
 * Estado e ações compartilhados por AlertasDesktop e AlertasMobile: filtro, grupos visíveis, "desfazer",
 * modais (ajustar mínimo, registrar compra, pagamento) e WhatsApp. Cada lado só cuida da apresentação
 * (popover no desktop, bottom sheet no mobile) e fecha o seu menu antes de chamar adiar/dispensar.
 */
export function useVistaAlertas({ grupos, alertas, onRecarregar, onAdiar, onDispensar, onRestaurar }: OpcoesVistaAlertas) {
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const [expandidos, setExpandidos] = useState<Record<string, boolean>>({});
  const [mostrarEscondidos, setMostrarEscondidos] = useState(false);
  const [desfazer, setDesfazer] = useState<{ id: string; texto: string } | null>(null);

  // Dados auxiliares para abrir modais específicos e redirecionar WhatsApp sem bloquear popup
  const { ordensMapa, estoqueMapa, erroOrdens } = useMapasAlertas(alertas);

  // Estado dos modais específicos
  const [modalAjustarMinimo, setModalAjustarMinimo] = useState<EstoqueItem | null>(null);
  const [modalCompra, setModalCompra] = useState<EstoqueItem | null>(null);
  const [modalPagamento, setModalPagamento] = useState<{ ordemId: string } | null>(null);
  const [salvandoModal, setSalvandoModal] = useState(false);
  const [erroModal, setErroModal] = useState<string | null>(null);
  const [avisoLocal, setAvisoLocal] = useState<string | null>(null);

  const timerDesfazer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timerDesfazer.current) clearTimeout(timerDesfazer.current); }, []);

  const qtd = useMemo(() => ({
    todos: alertas.length,
    crit: alertas.filter(a => a.severidade === 'crit').length,
    warn: alertas.filter(a => a.severidade === 'warn').length,
    info: alertas.filter(a => a.severidade === 'info').length,
  }), [alertas]);

  const gruposVisiveis = useMemo(
    () =>
      grupos
        .map(g => ({
          ...g,
          itens: filtro === 'todos' ? g.itens : g.itens.filter(i => i.severidade === filtro),
        }))
        .filter(g => g.itens.length > 0),
    [grupos, filtro],
  );

  const totalVisiveis = useMemo(
    () => gruposVisiveis.reduce((s, g) => s + g.itens.length, 0),
    [gruposVisiveis],
  );

  const filtros: { id: Filtro; rotulo: string; n: number }[] = [
    { id: 'todos', rotulo: 'Todos', n: qtd.todos },
    { id: 'crit', rotulo: 'Urgentes', n: qtd.crit },
    { id: 'warn', rotulo: 'Atenção', n: qtd.warn },
    ...(qtd.info > 0 ? [{ id: 'info' as const, rotulo: 'Informativos', n: qtd.info }] : []),
  ];

  const avisarDesfazer = (id: string, texto: string) => {
    setDesfazer({ id, texto });
    if (timerDesfazer.current) clearTimeout(timerDesfazer.current);
    timerDesfazer.current = setTimeout(() => setDesfazer(null), 8000);
  };

  const handleAdiar = async (alertaId: string, dias: number) => {
    if (await onAdiar(alertaId, dias)) {
      avisarDesfazer(alertaId, `Alerta adiado por ${dias === 1 ? '1 dia' : `${dias} dias`}.`);
    }
  };

  const handleDispensar = async (alertaId: string) => {
    if (await onDispensar(alertaId)) {
      avisarDesfazer(alertaId, 'Alerta dispensado.');
    }
  };

  const handleRestaurar = async (alertaId: string) => {
    setDesfazer(null);
    await onRestaurar(alertaId);
  };

  // ── Ações específicas dos modais / WhatsApp ─────────────────────────────────

  const abrirAjustarMinimo = async (alerta: AlertaItem) => {
    const itemId = idObjetoDoAlerta(alerta.id);
    setErroModal(null);
    setAvisoLocal(null);
    const local = estoqueMapa.get(itemId);
    if (local) {
      setModalAjustarMinimo(local);
      return;
    }
    try {
      const item = (await api.obterItemEstoque(itemId)) as EstoqueItem;
      setModalAjustarMinimo(item);
    } catch (e) {
      setAvisoLocal(mensagemDoErro(e, 'Não foi possível carregar o item do estoque.'));
    }
  };

  const abrirRegistrarCompra = async (alerta: AlertaItem) => {
    const itemId = idObjetoDoAlerta(alerta.id);
    setErroModal(null);
    setAvisoLocal(null);
    const local = estoqueMapa.get(itemId);
    if (local) {
      setModalCompra(local);
      return;
    }
    try {
      const item = (await api.obterItemEstoque(itemId)) as EstoqueItem;
      setModalCompra(item);
    } catch (e) {
      setAvisoLocal(mensagemDoErro(e, 'Não foi possível carregar o item do estoque.'));
    }
  };

  // O pagamento é lançado no bloco de Pagamento da OS (mesmo das fases Execução e Fechamento).
  const abrirRegistrarPagamento = (alerta: AlertaItem) => {
    setErroModal(null);
    setAvisoLocal(null);
    setModalPagamento({ ordemId: idObjetoDoAlerta(alerta.id) });
  };

  const abrirWhatsApp = (alerta: AlertaItem) => {
    const ordemId = alerta.acao.destino.tipo === 'ordem' ? alerta.acao.destino.ordemId : idObjetoDoAlerta(alerta.id);
    const ordem = ordensMapa.get(ordemId);
    if (!ordem && erroOrdens) { setAvisoLocal(`${erroOrdens} Sem ela não dá para saber o telefone do cliente.`); return; }
    const numero = telefoneDaOrdem(ordem);
    const url = numero ? `https://wa.me/${numero}` : 'https://wa.me/';
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleSalvarProdutoMinimo = async (input: NovoEstoqueItemInput) => {
    if (!modalAjustarMinimo) return;
    setSalvandoModal(true);
    setErroModal(null);
    try {
      await api.atualizarItemEstoque(modalAjustarMinimo.id, limparOpcionais(input, ['fotoDataUrl']));
      setModalAjustarMinimo(null);
      onRecarregar();
    } catch (e) {
      setErroModal(mensagemDoErro(e, 'Não foi possível atualizar o item no estoque.'));
    } finally {
      setSalvandoModal(false);
    }
  };

  const handleConfirmarCompra = async (quantidadeComprada: number, novoPreco?: number) => {
    if (!modalCompra) return;
    setSalvandoModal(true);
    setErroModal(null);
    try {
      await api.atualizarItemEstoque(modalCompra.id, {
        quantidade: modalCompra.quantidade + quantidadeComprada,
        ...(novoPreco !== undefined ? { preco: novoPreco } : {}),
      });
      setModalCompra(null);
      onRecarregar();
    } catch (e) {
      setErroModal(mensagemDoErro(e, 'Não foi possível registrar a entrada no estoque.'));
    } finally {
      setSalvandoModal(false);
    }
  };

  return {
    filtro, setFiltro, expandidos, setExpandidos, mostrarEscondidos, setMostrarEscondidos,
    desfazer, setDesfazer,
    modalAjustarMinimo, setModalAjustarMinimo, modalCompra, setModalCompra, modalPagamento, setModalPagamento,
    salvandoModal, erroModal, setErroModal, avisoLocal, setAvisoLocal,
    qtd, gruposVisiveis, totalVisiveis, filtros,
    handleAdiar, handleDispensar, handleRestaurar,
    abrirAjustarMinimo, abrirRegistrarCompra, abrirRegistrarPagamento, abrirWhatsApp,
    handleSalvarProdutoMinimo, handleConfirmarCompra,
  };
}

// ── Ícones ──────────────────────────────────────────────────────────────────

export const svgBase = {
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

const ICONE_WALLET = (
  <svg {...svgBase}>
    <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" />
    <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
  </svg>
);

const ICONE_CLOCK = (
  <svg {...svgBase}>
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const ICONE_PACKAGE = (
  <svg {...svgBase}>
    <path d="M16.5 9.4 7.55 4.24" />
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    <polyline points="3.29 7 12 12 20.71 7" />
    <line x1="12" y1="22" x2="12" y2="12" />
  </svg>
);

const ICONE_ALERT = (
  <svg {...svgBase}>
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
    <path d="M12 9v4" />
    <path d="M12 17h.01" />
  </svg>
);

export const ICONE_CHECK = (
  <svg {...svgBase}>
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const ICONE_BELL = (
  <svg {...svgBase}>
    <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
    <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
  </svg>
);

// O tamanho muda por vista: 16 no desktop, 18 no mobile.
export const iconeMaisAcoes = (tamanho: number) => (
  <svg {...svgBase} width={tamanho} height={tamanho}>
    <circle cx="12" cy="12" r="1" />
    <circle cx="19" cy="12" r="1" />
    <circle cx="5" cy="12" r="1" />
  </svg>
);

export function iconeDaFonte(fonte: FonteAlertaId) {
  switch (fonte) {
    case 'os_sem_pagamento':
      return ICONE_WALLET;
    case 'orcamento_sem_resposta':
    case 'os_aprovada_parada':
      return ICONE_CLOCK;
    case 'estoque_baixo':
    case 'reserva_sem_estoque':
    case 'estoque_quarentena':
      return ICONE_PACKAGE;
    case 'orcamento_respondido':
      return ICONE_CHECK;
    case 'cliente_nao_avisado':
      return ICONE_BELL;
    case 'os_bloqueada':
    default:
      return ICONE_ALERT;
  }
}

// ── Ações e textos das linhas ───────────────────────────────────────────────

export interface AcoesDosBotoes {
  onAcao: (acao: AcaoAlerta) => void;
  handleAdiar: (alertaId: string, dias: number) => Promise<unknown>;
  abrirRegistrarPagamento: (alerta: AlertaItem) => void;
  abrirWhatsApp: (alerta: AlertaItem) => void;
  abrirAjustarMinimo: (alerta: AlertaItem) => Promise<unknown>;
  abrirRegistrarCompra: (alerta: AlertaItem) => Promise<unknown>;
}

/** Botões de ação de um alerta, por fonte. Cada vista passa o tamanho do `Button` (desktop `sm`, mobile `lg`) e, se precisar, uma classe. */
export function botoesDoAlerta(
  alerta: AlertaItem,
  visual: { size: 'sm' | 'lg'; className?: string },
  { onAcao, handleAdiar, abrirRegistrarPagamento, abrirWhatsApp, abrirAjustarMinimo, abrirRegistrarCompra }: AcoesDosBotoes,
) {
  if (alerta.fonte === 'os_sem_pagamento') {
    return (
      <>
        <Button variant="ghost" size={visual.size} className={visual.className} onClick={() => void handleAdiar(alerta.id, 3)}>
          Adiar 3 dias
        </Button>
        <Button size={visual.size} className={visual.className} onClick={() => abrirRegistrarPagamento(alerta)}>
          Registrar pagamento
        </Button>
      </>
    );
  }

  if (alerta.fonte === 'orcamento_sem_resposta') {
    return (
      <>
        <Button variant="ghost" size={visual.size} className={visual.className} onClick={() => onAcao(alerta.acao)}>
          Abrir OS
        </Button>
        <Button size={visual.size} className={visual.className} onClick={() => abrirWhatsApp(alerta)}>
          Lembrar pelo WhatsApp
        </Button>
      </>
    );
  }

  if (alerta.fonte === 'estoque_baixo') {
    return (
      <>
        <Button variant="ghost" size={visual.size} className={visual.className} onClick={() => void abrirAjustarMinimo(alerta)}>
          Ajustar mínimo
        </Button>
        <Button size={visual.size} className={visual.className} onClick={() => void abrirRegistrarCompra(alerta)}>
          Registrar compra
        </Button>
      </>
    );
  }

  if (alerta.fonte === 'reserva_sem_estoque') {
    return (
      <>
        <Button variant="ghost" size={visual.size} className={visual.className} onClick={() => onAcao(alerta.acao)}>
          {alerta.acao.rotulo}
        </Button>
        <Button size={visual.size} className={visual.className} onClick={() => void abrirRegistrarCompra(alerta)}>
          Registrar compra
        </Button>
      </>
    );
  }

  return (
    <>
      {alerta.acaoSecundaria && (
        <Button variant="ghost" size={visual.size} className={visual.className} onClick={() => onAcao(alerta.acaoSecundaria!)}>
          {alerta.acaoSecundaria.rotulo}
        </Button>
      )}
      <Button size={visual.size} className={visual.className} onClick={() => onAcao(alerta.acao)}>
        {alerta.acao.rotulo}
      </Button>
    </>
  );
}

/** Título e texto do estado vazio, conforme haja ou não alertas escondidos. */
export function textosDoVazio(escondidos: number, filtro: Filtro) {
  if (escondidos > 0 && filtro === 'todos') {
    const frase = escondidos === 1 ? '1 alerta está adiado ou dispensado' : `${escondidos} alertas estão adiados ou dispensados`;
    return { titulo: 'Nenhum alerta à vista', texto: `${frase} por você.` };
  }
  return { titulo: 'Tudo em dia', texto: 'Nenhum alerta pendente para este filtro no momento.' };
}

export const textoDoEscondido = (a: AlertaEscondido) =>
  a.ate ? `Adiado até ${formatarDiaMesHora(a.ate)}` : 'Dispensado — volta se o problema reaparecer';

export const textoBotaoEscondidos = (mostrando: boolean, quantidade: number) =>
  mostrando ? 'Ocultar adiados e dispensados' : `Adiados e dispensados (${quantidade})`;

export interface AlertasVistaProps extends OpcoesVistaAlertas {
  escondidos: AlertaEscondido[];
  loading: boolean;
  erro: string | null;
  avisos: string[];
  erroAcao: string | null;
  onLimparErroAcao: () => void;
  onAcao: (acao: AcaoAlerta) => void;
}
