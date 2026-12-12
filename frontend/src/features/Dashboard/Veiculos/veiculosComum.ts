import { useMemo } from 'react';
import { formatPlaca } from '../../../components/inputs/masks';
import type { VeiculoStats } from '../../../hooks/useVeiculos';
import type { OrdemRow } from '../../../types/dashboard';
import type { VeiculoCadastrado, VeiculoFiltros, VeiculoStatus } from '../../../types/veiculo';
import { filtrosAtivos } from '../../../utils/veiculos_utils';

/** Props que VeiculosDesktop e VeiculosMobile recebem iguais da VeiculosPage. */
export interface VeiculosProps {
  veiculos: VeiculoCadastrado[];
  totalVeiculos: number;
  stats: VeiculoStats;
  ordens: OrdemRow[];
  loading: boolean;
  erro: string | null;
  search: string;
  filtros: VeiculoFiltros;
  onSearch: (v: string) => void;
  onFiltros: (f: VeiculoFiltros) => void;
  onOpenFilters: () => void;
  onClearFilters: () => void;
  onRecarregar: () => void;
  onNovoVeiculo: () => void;
  onView: (v: VeiculoCadastrado) => void;
  onEdit: (v: VeiculoCadastrado) => void;
  onChangeOwner: (v: VeiculoCadastrado) => void;
  onUnlinkOwner: (v: VeiculoCadastrado) => void;
  onDelete: (v: VeiculoCadastrado) => void;
  onNovaOS: (v: VeiculoCadastrado) => void;
}

/** Mapeia o status operacional do veículo para a paleta de Status.css. */
export const CLASSE_STATUS: Record<VeiculoStatus, string> = {
  disponivel: '',
  na_oficina: 'os-status--em_execucao',
  aguardando_aprovacao: 'os-status--pendente_aprovacao',
  pronto_entrega: 'os-status--finalizada',
};

export const ROTULO_STATUS: Record<VeiculoStatus, string> = {
  disponivel: 'Disponível',
  na_oficina: 'Em serviço',
  aguardando_aprovacao: 'Aguardando aprovação',
  pronto_entrega: 'Pronto p/ entrega',
};

function contarFiltrosAvancados(f: VeiculoFiltros): number {
  let n = 0;
  if (f.marca) n++;
  if (f.modelo) n++;
  if (f.categoria !== 'todas') n++;
  if (f.anoDe || f.anoAte) n++;
  if (f.cor) n++;
  if (f.proprietario) n++;
  if (f.status !== 'todos') n++;
  if (f.vinculo !== 'todos') n++;
  return n;
}

export function formatarDataOS(iso: string | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('pt-BR');
}

/** Filtros ativos (com ou sem busca) e quantos são avançados (os do modal de filtros). */
export function resumoFiltros(filtros: VeiculoFiltros, search: string) {
  return {
    hasActiveFilters: filtrosAtivos(filtros) || search.trim().length > 0,
    qtdFiltros: contarFiltrosAvancados(filtros),
  };
}

/** Última OS de cada veículo: pelo id gravado no veículo ou, na falta, a mais recente com a mesma placa. */
export function useUltimaOSPorVeiculo(ordens: OrdemRow[]) {
  return useMemo(() => {
    const porId = new Map<string, OrdemRow>();
    const porPlaca = new Map<string, OrdemRow>();

    for (const o of ordens) {
      porId.set(o.id, o);
      const placaNorm = formatPlaca(o.placa);
      if (!placaNorm) continue;
      const atual = porPlaca.get(placaNorm);
      if (!atual || new Date(o.created_at).getTime() > new Date(atual.created_at).getTime()) {
        porPlaca.set(placaNorm, o);
      }
    }

    return (v: VeiculoCadastrado): OrdemRow | undefined => {
      if (v.ultimaOSId && porId.has(v.ultimaOSId)) return porId.get(v.ultimaOSId);
      const placaNorm = formatPlaca(v.placa);
      return placaNorm ? porPlaca.get(placaNorm) : undefined;
    };
  }, [ordens]);
}
