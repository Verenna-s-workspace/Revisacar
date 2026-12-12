// Tipos compartilhados pelas duas apresentações do Financeiro (Desktop e Mobile).
import type { Dispatch, SetStateAction } from 'react';
import { formatBRL } from '../../../utils/dashboard';
import { formatarData } from '../../../utils/formato';
import { lancamentosParaCsv } from '../../../utils/financeiro_utils';
import type { FiltrosLancamentos, PeriodoSel } from '../../../utils/financeiro_utils';
import { labelCategoria, LABEL_FORMA_PAGAMENTO, LABEL_STATUS } from './categoriaLabels';
import type { ResumoFinanceiro } from './KpiCards';
import type { TipoContas } from './ContasWidget';
import type { Categorias, ReservaResumo, Transacao } from './types';

export interface FinanceiroProps {
  periodo: PeriodoSel;
  de: string;
  ate: string;
  onPeriodo: (sel: PeriodoSel) => void;
  resumo: ResumoFinanceiro | null;
  transacoes: Transacao[];
  pendentesReceber: Transacao[];
  pendentesPagar: Transacao[];
  categorias: Categorias;
  carregando: boolean;
  /** Erro de carga ou de ação (mensagem pronta). */
  erro: string | null;
  onRecarregar: () => void;
  reserva: ReservaResumo | null;
  erroReserva: string | null;
  podeEditar: boolean;
  podeVerMargem: boolean;
  podeRetirarReserva: boolean;
  onNovo: () => void;
  onEditar: (t: Transacao) => void;
  onMarcarPago: (id: string) => void;
  onCancelar: (t: Transacao) => void;
  onVerTodasContas: (tipo: TipoContas) => void;
  onRetirarReserva: (valor: number, descricao: string) => Promise<void>;
  onDesfazerRetirada: (id: string) => Promise<void>;
}

/** Gasto por categoria de saída, do maior para o menor, mais o total (donut e legenda dos gráficos). */
export function despesasPorCategoria(transacoes: Transacao[]) {
  const porCat = new Map<string, number>();
  for (const t of transacoes) if (t.tipo === 'saida') porCat.set(t.categoria, (porCat.get(t.categoria) ?? 0) + t.valor);
  const lista = Array.from(porCat, ([categoria, valor]) => ({ categoria, valor })).sort((a, b) => b.valor - a.valor);
  return { lista, total: lista.reduce((s, d) => s + d.valor, 0) };
}

/** Baixa o CSV dos lançamentos que estão na tela (já filtrados). */
export function exportarLancamentosCsv(filtrados: Transacao[], de: string, ate: string) {
  const csv = lancamentosParaCsv(
    filtrados,
    labelCategoria,
    f => LABEL_FORMA_PAGAMENTO[f] ?? f,
    s => LABEL_STATUS[s] ?? s,
  );
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `lancamentos_${de}_${ate}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export interface PilulaFiltro {
  chave: string;
  texto: string;
  remover: () => void;
}

/** Critérios ligados nos Filtros viram pílulas que se removem com um clique/toque. */
export function pilulasDosFiltros(filtros: FiltrosLancamentos, setFiltros: Dispatch<SetStateAction<FiltrosLancamentos>>): PilulaFiltro[] {
  const pilulas: PilulaFiltro[] = [];
  if (filtros.tipo !== 'todos')
    pilulas.push({
      chave: 'tipo',
      texto: filtros.tipo === 'entrada' ? 'Entradas' : 'Saídas',
      remover: () => setFiltros(f => ({ ...f, tipo: 'todos' })),
    });
  if (filtros.status !== 'todos')
    pilulas.push({
      chave: 'status',
      texto: `Status: ${filtros.status === 'pago' ? 'Pago' : filtros.status === 'pendente' ? 'Pendente' : 'Vencido'}`,
      remover: () => setFiltros(f => ({ ...f, status: 'todos' })),
    });
  if (filtros.origem !== 'todas')
    pilulas.push({
      chave: 'origem',
      texto: filtros.origem === 'os' ? 'Ordem de serviço' : 'Lançamento manual',
      remover: () => setFiltros(f => ({ ...f, origem: 'todas' })),
    });
  if (filtros.categorias.length) {
    const nomes = filtros.categorias.map(c => {
      const [tipo, cat] = c.split(':');
      return labelCategoria(tipo as 'entrada' | 'saida', cat);
    });
    pilulas.push({
      chave: 'categorias',
      texto: `Categoria: ${nomes.join(', ')}`,
      remover: () => setFiltros(f => ({ ...f, categorias: [] })),
    });
  }
  if (filtros.formas.length)
    pilulas.push({
      chave: 'formas',
      texto: `Pagamento: ${filtros.formas.map(x => LABEL_FORMA_PAGAMENTO[x] ?? x).join(', ')}`,
      remover: () => setFiltros(f => ({ ...f, formas: [] })),
    });
  if (filtros.de || filtros.ate) {
    const texto =
      filtros.de && filtros.ate
        ? `${formatarData(filtros.de, 'dia-mes')} a ${formatarData(filtros.ate, 'dia-mes')}`
        : filtros.de
          ? `a partir de ${formatarData(filtros.de, 'completa')}`
          : `até ${formatarData(filtros.ate, 'completa')}`;
    pilulas.push({ chave: 'data', texto: `Data: ${texto}`, remover: () => setFiltros(f => ({ ...f, de: '', ate: '' })) });
  }
  if (filtros.valorMin || filtros.valorMax) {
    const min = filtros.valorMin ? formatBRL(Number(filtros.valorMin)) : '';
    const max = filtros.valorMax ? formatBRL(Number(filtros.valorMax)) : '';
    pilulas.push({
      chave: 'valor',
      texto: `Valor: ${min && max ? `${min} a ${max}` : min ? `a partir de ${min}` : `até ${max}`}`,
      remover: () => setFiltros(f => ({ ...f, valorMin: '', valorMax: '' })),
    });
  }
  return pilulas;
}
