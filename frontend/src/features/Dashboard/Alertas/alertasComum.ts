// Partes compartilhadas por AlertasDesktop e AlertasMobile (padrão <tela>Comum).

import { useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../../../utils/api';
import { limparOpcionais, mensagemDoErro } from '../../../utils/api_erro';
import { telefoneParaWhatsApp } from '../../../utils/orcamento_link_utils';
import type { EstoqueItem, NovoEstoqueItemInput } from '../../../types/estoque';
import type { OrdemRow } from '../../../types/dashboard';
import type { AlertaItem, FonteAlertaId, GrupoAlertas, SeveridadeAlerta } from '../../../utils/alertas';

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
