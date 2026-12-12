// Regras compartilhadas pelas duas apresentações do Atendimento (Desktop e Mobile).
import type { Agendamento } from '../../../../types/agendamento';
import type { ItemKanban } from '../../../../types/atendimento';
import { mecanicoDaOrdem } from '../../Ordens/ordensUtils';

export function primeiroNome(nome?: string | null): string | null {
  const n = (nome ?? '').trim();
  return n ? n.split(/\s+/)[0] : null;
}

/** Quem está com o carro: mecânico do agendamento ligado à OS, ou o técnico gravado na OS. */
export function mecanicoDoItem(item: ItemKanban, vinculado?: Agendamento): string | null {
  if (item.tipo === 'agendamento') return primeiroNome(item.agendamento.mecanico);
  return primeiroNome(vinculado?.mecanico) ?? mecanicoDaOrdem(item.ordem);
}
