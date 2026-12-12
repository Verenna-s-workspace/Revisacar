import { formatPhoneBR } from '../../../components/inputs/masks';
import type { ClienteComDados, ClienteFiltros } from '../../../types/cliente';
import { filtrosAtivos } from '../../../utils/clientes_utils';
import type { ClienteStats } from '../../../utils/clientes_utils';

/** Props que ClientesDesktop e ClientesMobile recebem iguais da ClientesPage. */
export interface ClientesProps {
  clientes: ClienteComDados[];
  totalClientes: number;
  stats: ClienteStats;
  loading: boolean;
  erro: string | null;
  search: string;
  filtros: ClienteFiltros;
  onSearch: (v: string) => void;
  onFiltros: (f: ClienteFiltros) => void;
  onOpenFilters: () => void;
  onClearFilters: () => void;
  onRecarregar: () => void;
  onNovoCliente: () => void;
  onView: (c: ClienteComDados) => void;
  onEdit: (c: ClienteComDados) => void;
  onSchedule: (c: ClienteComDados) => void;
  onDelete: (c: ClienteComDados) => void;
}

export function formatarTelefone(tel?: string): string | null {
  const bruto = (tel ?? '').trim();
  if (!bruto) return null;
  return formatPhoneBR(bruto) || bruto;
}

/** Filtros ativos (com ou sem busca) e quantos são avançados (os do modal de filtros). */
export function resumoFiltros(filtros: ClienteFiltros, search: string) {
  let qtdFiltros = 0;
  if (filtros.status !== 'todos') qtdFiltros++;
  if (filtros.semVeiculos) qtdFiltros++;
  return {
    hasActiveFilters: filtrosAtivos(filtros) || search.trim().length > 0,
    qtdFiltros,
  };
}
