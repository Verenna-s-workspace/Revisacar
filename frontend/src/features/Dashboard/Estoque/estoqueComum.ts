import { useMemo, useState } from 'react';
import { filtrarItensPorBusca, itemEstaBaixo, ordenarPorCriticidade } from '../../../utils/estoque_utils';
import type { EstoqueItem, EstoqueKit } from '../../../types/estoque';
import { agruparCategorias } from './categorias';

export type FiltroRapido = 'todos' | 'baixo' | 'kits';
export const FILTROS: FiltroRapido[] = ['todos', 'baixo', 'kits'];
export const ROTULO_FILTRO: Record<FiltroRapido, string> = {
  todos: 'Todos',
  baixo: 'Estoque baixo',
  kits: 'Kits',
};

/** Props que EstoqueDesktop e EstoqueMobile recebem iguais da EstoquePage. */
export interface EstoqueProps {
  itens: EstoqueItem[];
  kits: EstoqueKit[];
  carregando: boolean;
  erro: string | null;
  valorTotal: number;
  busca: string;
  onBusca: (texto: string) => void;
  erroExcluir: string | null;
  onFecharErroExcluir: () => void;
  onRecarregar: () => void;
  /** `categoria`: categoria filtrada no momento, pra já vir selecionada no modal. */
  onNovoProduto: (categoria?: string) => void;
  onNovoKit: () => void;
  disponibilidadeKit: (kit: EstoqueKit) => number;
}

/**
 * Recorte da lista que as duas telas compartilham: filtro rápido, categoria, busca e contagens.
 * Paginação (páginas no desktop, "ver mais" no mobile) fica em cada tela.
 */
export function useVistaEstoque({ itens, kits, busca }: Pick<EstoqueProps, 'itens' | 'kits' | 'busca'>) {
  const [filtro, setFiltro] = useState<FiltroRapido>('todos');
  const [categoria, setCategoria] = useState('');
  const [filtrosAbertos, setFiltrosAbertos] = useState(false);

  const emKits = filtro === 'kits';
  const qtdBaixos = useMemo(() => itens.filter(itemEstaBaixo).length, [itens]);
  const grupos = useMemo(() => agruparCategorias(itens), [itens]);

  const itensFiltrados = useMemo(() => {
    // "Estoque baixo": mais crítico primeiro. Busca e categoria combinam com qualquer filtro rápido.
    const base = filtro === 'baixo' ? ordenarPorCriticidade(itens.filter(itemEstaBaixo)) : itens;
    const porBusca = busca.trim() ? filtrarItensPorBusca(base, busca) : base;
    return categoria ? porBusca.filter(i => i.categoria === categoria) : porBusca;
  }, [itens, filtro, busca, categoria]);

  const kitsFiltrados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    if (!q) return kits;
    return kits.filter(k => k.nome.toLowerCase().includes(q) || (k.descricao ?? '').toLowerCase().includes(q));
  }, [kits, busca]);

  const contagem: Record<FiltroRapido, number> = { todos: itens.length, baixo: qtdBaixos, kits: kits.length };

  function escolherFiltro(f: FiltroRapido) {
    setFiltro(f);
    if (f === 'kits') setFiltrosAbertos(false); // categoria só vale pra itens
  }

  return {
    filtro,
    categoria,
    setCategoria,
    filtrosAbertos,
    setFiltrosAbertos,
    emKits,
    grupos,
    itensFiltrados,
    kitsFiltrados,
    contagem,
    escolherFiltro,
  };
}
