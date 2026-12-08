import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../utils/api';
import { corpoDoErro, mensagemDoErro } from '../utils/api_erro';
import type { EntregaInput } from '../types/pagamento';
import type { FaltaAoConcluir, Fechamento } from '../types/fechamento';

export type AcaoFechamento = 'iniciando' | 'pausando' | 'retomando' | 'concluindo' | 'entregando';

export type ResultadoConcluir = { ok: true } | { ok: false; faltas?: FaltaAoConcluir[]; erro?: string };
export type ResultadoEntrega = { ok: true } | { ok: false; saldoAberto?: boolean; erro?: string };

/**
 * Dados da OS do aprovado em diante (GET /ordens/<id>/fechamento) e as ações de Execução e Fechamento:
 * iniciar, pausar, retomar, concluir (baixa o estoque) e registrar a entrega. Usado pelas duas fases.
 * `aoMudarStatus` mantém o status da OS no App em dia (stepper, cabeçalho).
 */
export function useFechamento(ordemId: string | null, aoMudarStatus: (status: string) => void) {
  const [dados, setDados] = useState<Fechamento | null>(null);
  const [carregando, setCarregando] = useState(!!ordemId);
  const [erro, setErro] = useState<string | null>(null);
  const [acao, setAcao] = useState<AcaoFechamento | null>(null);
  const [erroAcao, setErroAcao] = useState<string | null>(null);
  const ultima = useRef(0);
  const aviso = useRef(aoMudarStatus);
  aviso.current = aoMudarStatus;

  const carregar = useCallback(async () => {
    if (!ordemId) { setCarregando(false); return; }
    const carga = ++ultima.current;
    setCarregando(true);
    try {
      const d = (await api.obterFechamento(ordemId)) as Fechamento;
      if (carga !== ultima.current) return;
      setDados(d);
      setErro(null);
      aviso.current(d.osStatus);
    } catch (e) {
      if (carga === ultima.current) setErro(mensagemDoErro(e, 'Não foi possível carregar a OS.'));
    } finally {
      if (carga === ultima.current) setCarregando(false);
    }
  }, [ordemId]);

  useEffect(() => { void carregar(); }, [carregar]);

  const mudarStatus = useCallback(async (novo: 'em_execucao' | 'aguardando', qual: AcaoFechamento): Promise<boolean> => {
    if (!ordemId) return false;
    setAcao(qual);
    setErroAcao(null);
    try {
      await api.definirStatusOrdem(ordemId, novo);
      aviso.current(novo);
      await carregar();
      return true;
    } catch (e) {
      setErroAcao(mensagemDoErro(e, 'Não foi possível mudar o status da OS.'));
      return false;
    } finally {
      setAcao(null);
    }
  }, [ordemId, carregar]);

  const concluir = useCallback(async (observacao: string, ignorarFaltas: boolean): Promise<ResultadoConcluir> => {
    if (!ordemId) return { ok: false };
    setAcao('concluindo');
    try {
      const d = (await api.concluirOrdem(ordemId, { observacao: observacao.trim(), ignorarFaltas })) as Fechamento;
      setDados(d);
      aviso.current(d.osStatus);
      return { ok: true };
    } catch (e) {
      const corpo = corpoDoErro<{ codigo?: string; faltas?: FaltaAoConcluir[] }>(e);
      if (corpo?.codigo === 'estoque_insuficiente' && corpo.faltas) return { ok: false, faltas: corpo.faltas };
      return { ok: false, erro: mensagemDoErro(e, 'Não foi possível concluir a OS.') };
    } finally {
      setAcao(null);
    }
  }, [ordemId]);

  /** Registra a entrega. Com saldo aberto o servidor pede confirmação (`saldoAberto`): reenvie com confirmarSaldoAberto. */
  const registrarEntrega = useCallback(async (input: EntregaInput): Promise<ResultadoEntrega> => {
    if (!ordemId) return { ok: false };
    setAcao('entregando');
    try {
      const d = (await api.registrarEntrega(ordemId, input)) as Fechamento;
      setDados(d);
      return { ok: true };
    } catch (e) {
      const corpo = corpoDoErro<{ codigo?: string }>(e);
      if (corpo?.codigo === 'saldo_em_aberto') return { ok: false, saldoAberto: true };
      return { ok: false, erro: mensagemDoErro(e, 'Não foi possível registrar a entrega.') };
    } finally {
      setAcao(null);
    }
  }, [ordemId]);

  return { dados, carregando, erro, acao, erroAcao, setErroAcao, recarregar: carregar, mudarStatus, concluir, registrarEntrega };
}
