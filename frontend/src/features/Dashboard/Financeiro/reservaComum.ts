import { useState } from 'react';
import { useConfirm } from '../../../components/system/ConfirmDialog';
import { formatBRL } from '../../../utils/dashboard';
import { mensagemDoErro } from '../../../utils/api_erro';
import { LABEL_CATEGORIA_RESERVA } from '../../../utils/reserva_utils';
import type { MovimentoReserva, ReservaResumo } from './types';

/** Props de ReservaDesktop e ReservaMobile (a mesma caixa de reserva, duas apresentações). */
export interface ReservaProps {
  reserva: ReservaResumo;
  /** Erro da última atualização: os números na tela podem estar desatualizados. */
  erro: string | null;
  podeRetirar: boolean;
  onRetirar: (valor: number, descricao: string) => Promise<void>;
  onDesfazer: (id: string) => Promise<void>;
}

export function dataCurta(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' });
}

export function textoDoMovimento(m: MovimentoReserva): string {
  if (m.tipo === 'retirada') return m.descricao || 'Retirada da reserva';
  const origem = LABEL_CATEGORIA_RESERVA[m.categoria ?? ''] ?? 'Pagamento';
  const regra =
    m.percentual !== undefined && m.baseValor !== undefined
      ? `${m.percentual}% de ${formatBRL(m.baseValor)}`
      : m.percentual !== undefined
        ? `${m.percentual}%`
        : '';
  return [origem, regra, m.ordemServicoId].filter(Boolean).join(' · ');
}

/** "Desfazer retirada": confirmação, estado de carregamento por movimento e erro da ação. */
export function useDesfazerRetirada(onDesfazer: (id: string) => Promise<void>) {
  const confirmar = useConfirm();
  const [erroAcao, setErroAcao] = useState('');
  const [desfazendo, setDesfazendo] = useState<string | null>(null);

  const desfazer = async (m: MovimentoReserva) => {
    const ok = await confirmar({
      title: 'Desfazer a retirada?',
      description: `A retirada de ${formatBRL(m.valor)} é desfeita e o valor volta para o saldo da reserva.`,
      confirmLabel: 'Desfazer retirada',
    });
    if (!ok) return;
    setErroAcao('');
    setDesfazendo(m.id);
    try {
      await onDesfazer(m.id);
    } catch (e) {
      setErroAcao(mensagemDoErro(e, 'Não foi possível desfazer a retirada. Tente de novo.'));
    } finally {
      setDesfazendo(null);
    }
  };

  return { desfazer, desfazendo, erroAcao };
}
