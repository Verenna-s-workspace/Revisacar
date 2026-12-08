// Regras da fase FECHAMENTO da OS (sem React): estado das sub-etapas, validação da entrega e mensagem ao cliente.
import type { EtapaFase } from './os_fases';
import { dataBR } from './orcamento_utils';
import { onlyDigits } from '../components/inputs/masks';
import { validarData, validarKm } from './campos_checklist';
import type { Entrega, Pagamento } from '../types/pagamento';

export const ETAPA_FEC = { resumo: 1, pagamento: 2, entrega: 3 } as const;
export const ROTULOS_FEC = ['Resumo', 'Pagamento', 'Entrega'] as const;

export interface EntradaFechamento {
  concluida: boolean;
  /** Sem financeiro.ver não há dados de pagamento (e as rotas nem são chamadas). */
  podeVerFinanceiro: boolean;
  pagamento: Pagamento | null;
  /** `quitado` do pagamento ou, sem acesso aos valores, o do fechamento. */
  quitado: boolean;
  entrega: Entrega | null | undefined;
}

export function etapasDoFechamento(i: EntradaFechamento): EtapaFase[] {
  const entregue = !!i.entrega;
  return [
    { id: ETAPA_FEC.resumo, rotulo: ROTULOS_FEC[0], bloqueada: false, estado: i.concluida ? 'completa' : 'pendente', detalhe: i.concluida ? 'Serviço concluído' : 'Serviço ainda não concluído' },
    {
      id: ETAPA_FEC.pagamento, rotulo: ROTULOS_FEC[1], bloqueada: false,
      estado: i.quitado ? 'completa' : i.podeVerFinanceiro ? 'pendente' : 'opcional',
      detalhe: i.quitado ? 'Quitado' : !i.podeVerFinanceiro ? 'Sem acesso aos valores' : !i.pagamento ? '—' : i.pagamento.total > 0 ? 'Há saldo em aberto' : 'Sem cobrança',
    },
    {
      id: ETAPA_FEC.entrega, rotulo: ROTULOS_FEC[2], bloqueada: !i.concluida,
      estado: entregue ? 'completa' : 'pendente',
      detalhe: entregue ? `${dataBR(i.entrega!.data)} às ${i.entrega!.hora}` : i.concluida ? 'Registrar a saída do veículo' : 'Depois de concluir o serviço',
    },
  ];
}

export interface CamposEntrega { data: string; hora: string; km: string }
export interface ErrosEntrega { data?: string; hora?: string; km?: string }

/** Km rodado entre entrada e saída acima disso é quase sempre dígito a mais (teste de rodagem é curto). */
const KM_RODADO_MAX = 5000;

/** Km de saída comparado com o de entrada (só quando os dois foram preenchidos). */
function validarKmSaida(kmEntrada: string | undefined, kmSaida: string): string | undefined {
  const formato = validarKm(kmSaida);
  if (formato) return formato;
  const e = onlyDigits(kmEntrada ?? ''), s = onlyDigits(kmSaida);
  if (!e || !s) return undefined;
  const rodado = Number(s) - Number(e);
  if (rodado < 0) return 'Menor que o km de entrada.';
  if (rodado > KM_RODADO_MAX) return `${rodado.toLocaleString('pt-BR')} km a mais que na entrada: confira os números.`;
  return undefined;
}

/** Data e hora são obrigatórias; o km de saída é opcional, mas se vier precisa ser válido e coerente com o de entrada. */
export function validarEntrega(c: CamposEntrega, entrada?: string, kmEntrada?: string): ErrosEntrega {
  const e: ErrosEntrega = {};
  if (!c.data) e.data = 'Informe a data da saída.';
  else {
    const d = validarData(c.data);
    if (d) e.data = d;
    else if (entrada && c.data < entrada) e.data = 'Anterior à data de entrada.';
  }
  if (!c.hora) e.hora = 'Informe a hora da saída.';
  const k = validarKmSaida(kmEntrada, c.km);
  if (k) e.km = k;
  return e;
}

export const horaAgora = (d: Date = new Date()) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

/** "152.345" ou "152345" → "152.345 km" (só para exibir). */
export function kmParaExibir(km: string | undefined): string {
  const d = (km ?? '').replace(/\D/g, '');
  return d ? `${Number(d).toLocaleString('pt-BR')} km` : '—';
}

export function mensagemCarroPronto(p: { cliente?: string; veiculo?: string }): string {
  const nome = (p.cliente ?? '').trim().split(/\s+/)[0];
  const carro = p.veiculo ? `seu ${p.veiculo}` : 'seu veículo';
  return `${nome ? `Olá, ${nome}!` : 'Olá!'} O serviço no ${carro} foi concluído e ele já está pronto para retirada.`;
}
