// Tipos e cálculos de Relatórios, fora do componente visual (RelatoriosVista).
import type {
  FaturamentoOrigem,
  FiltroPeriodo,
  IntervaloDatas,
  KpisRelatorio,
  MediaDiaria,
  PontoSerieTemporal,
  ServicoRealizado,
} from '../../../types/relatorios';
import type { ItemEstoqueMovimentado } from '../../../types/estoque';

export interface RelatoriosProps {
  carregando: boolean;
  carregandoEstoque: boolean;
  erro: string | null;
  filtro: FiltroPeriodo;
  onFiltroChange: (filtro: FiltroPeriodo) => void;
  intervaloAtual: IntervaloDatas;
  kpis: KpisRelatorio;
  serieFaturamento: PontoSerieTemporal[];
  serieOrdens: PontoSerieTemporal[];
  servicosMaisRealizados: ServicoRealizado[];
  itensEstoqueMovimentados: ItemEstoqueMovimentado[];
  mediaDiaria: MediaDiaria | null;
  faturamentoOrigem: FaturamentoOrigem;
  temDadosNoPeriodo: boolean;
  onRecarregar: () => void;
  onGoToEstoque?: (focus: { search?: string }) => void;
}

export function formatarMedia(valor: number): string {
  return valor.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
}

/** "↑ 12,5%" / "↓ 3%": a variação em relação ao período anterior, como a tela mostra. */
export function textoVariacao(variacao: number): string {
  return `${variacao >= 0 ? '↑' : '↓'} ${Math.abs(variacao).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`;
}

/** Números derivados das séries (o celular mostra só parte deles). */
export function derivadosRelatorio({
  serieFaturamento,
  serieOrdens,
  servicosMaisRealizados,
  itensEstoqueMovimentados,
}: Pick<
  RelatoriosProps,
  'serieFaturamento' | 'serieOrdens' | 'servicosMaisRealizados' | 'itensEstoqueMovimentados'
>) {
  return {
    sparkFaturamento: serieFaturamento.map((p) => p.atual ?? 0),
    sparkOrdens: serieOrdens.map((p) => p.atual ?? 0),
    sparkTicket: serieFaturamento.map((p, i) => {
      const qtd = serieOrdens[i]?.atual ?? 0;
      return qtd > 0 ? (p.atual ?? 0) / qtd : 0;
    }),
    maiorServico: Math.max(...servicosMaisRealizados.map((s) => s.quantidade), 1),
    maiorEstoque: Math.max(...itensEstoqueMovimentados.map((i) => i.quantidade), 1),
    itensComId: itensEstoqueMovimentados.filter((i) => i.id),
  };
}
