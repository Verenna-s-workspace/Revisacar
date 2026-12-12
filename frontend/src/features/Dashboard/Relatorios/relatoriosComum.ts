// Tipos compartilhados pelas duas apresentações de Relatórios (Desktop e Mobile).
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
