import { useMemo, useState } from 'react';
import type { ServicoItem } from '../../../types/servico';

export type StatusFiltro = 'todos' | 'ativos' | 'inativos';

/** Props que ServicosDesktop e ServicosMobile recebem iguais da ServicosPage. */
export interface ServicosProps {
  servicos: ServicoItem[];
  loading: boolean;
  erro: string | null;
  erroAcao: string | null;
  onLimparErroAcao: () => void;
  kitPorServicoId: Map<string, string>;
  onNovo: () => void;
  onEditar: (servico: ServicoItem) => void;
  onToggleAtivo: (id: string) => void;
  onExcluir: (servico: ServicoItem) => void;
}

/**
 * Filtros e busca do catálogo, iguais nas duas telas: status, categoria, texto,
 * contagens e categorias ordenadas. Paginação fica em cada tela.
 */
export function useVistaServicos(servicos: ServicoItem[]) {
  const [statusFiltro, setStatusFiltro] = useState<StatusFiltro>('todos');
  const [categoria, setCategoria] = useState<string>('todas');
  const [busca, setBusca] = useState('');

  // Contagens e categorias (as categorias aparecem no popover/folha de Filtros)
  const { ativosCount, inativosCount, categoriasOrdenadas } = useMemo(() => {
    let ativos = 0;
    let inativos = 0;
    const porCat = new Map<string, number>();

    for (const s of servicos) {
      if (s.ativo) ativos++;
      else inativos++;
      porCat.set(s.categoria, (porCat.get(s.categoria) ?? 0) + 1);
    }

    const cats = Array.from(porCat.entries())
      .map(([nome, qtd]) => ({ nome, qtd }))
      .sort((a, b) => b.qtd - a.qtd || a.nome.localeCompare(b.nome, 'pt-BR'));

    return { ativosCount: ativos, inativosCount: inativos, categoriasOrdenadas: cats };
  }, [servicos]);

  const filtrados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return servicos.filter(s => {
      if (statusFiltro === 'ativos' && !s.ativo) return false;
      if (statusFiltro === 'inativos' && s.ativo) return false;
      if (categoria !== 'todas' && s.categoria !== categoria) return false;
      if (!q) return true;
      return s.nome.toLowerCase().includes(q) || s.categoria.toLowerCase().includes(q) || (s.descricao ?? '').toLowerCase().includes(q);
    });
  }, [servicos, statusFiltro, categoria, busca]);

  const filtrosAtivosCount = (categoria !== 'todas' ? 1 : 0) + (statusFiltro !== 'todos' ? 1 : 0);

  return {
    statusFiltro,
    setStatusFiltro,
    categoria,
    setCategoria,
    busca,
    setBusca,
    ativosCount,
    inativosCount,
    categoriasOrdenadas,
    filtrados,
    filtrosAtivosCount,
  };
}
