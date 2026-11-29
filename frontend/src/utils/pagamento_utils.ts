// Regras do bloco de Pagamento (sem React). Valores e reserva vêm da API; aqui só validação de formulário e rótulos.
import type { FormaPagamento } from '../types/pagamento';

export const FORMAS: readonly FormaPagamento[] = ['pix', 'dinheiro', 'debito', 'credito', 'boleto', 'transferencia'];

export const ROTULO_FORMA: Record<FormaPagamento, string> = {
  pix: 'Pix', dinheiro: 'Dinheiro', debito: 'Cartão de débito', credito: 'Cartão de crédito',
  boleto: 'Boleto', transferencia: 'Transferência',
};

/** Taxa de maquininha/instituição: só nestas formas (o servidor também confere). */
export const FORMAS_COM_TAXA: readonly FormaPagamento[] = ['pix', 'debito', 'credito'];
export const aceitaTaxa = (f: FormaPagamento) => FORMAS_COM_TAXA.includes(f);

/** "890.00" (valor cru do <Input type="currency">) → 890. Vazio ou inválido → 0. */
export function numeroDoCampo(cru: string): number {
  const n = Number(cru);
  return Number.isFinite(n) ? n : 0;
}

export interface ErrosRecebimento { valor?: string; taxa?: string; data?: string }

/** Valida antes de enviar. `emAberto` é o saldo que a API informou; parcial é permitido, acima do saldo não. */
export function validarRecebimento(i: { valor: string; taxa: string; forma: FormaPagamento; data: string; emAberto: number }): ErrosRecebimento {
  const erros: ErrosRecebimento = {};
  const valor = numeroDoCampo(i.valor);
  const taxa = aceitaTaxa(i.forma) ? numeroDoCampo(i.taxa) : 0;
  if (valor <= 0) erros.valor = 'Informe o valor recebido.';
  else if (valor > i.emAberto + 0.005) erros.valor = 'O valor passa do que está em aberto.';
  if (taxa < 0) erros.taxa = 'A taxa não pode ser negativa.';
  else if (valor > 0 && taxa >= valor) erros.taxa = 'A taxa precisa ser menor que o valor.';
  if (!i.data) erros.data = 'Informe a data do recebimento.';
  return erros;
}

/** Chave de idempotência da tentativa (repetida no reenvio). */
export function novaChaveDeRecebimento(): string {
  const c = globalThis.crypto as Crypto | undefined;
  if (c?.randomUUID) return c.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => {
    const r = (Math.random() * 16) | 0;
    return (ch === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

export { hojeISO } from './campos_checklist';
