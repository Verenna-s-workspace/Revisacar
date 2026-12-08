import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../utils/api';
import { mensagemDoErro } from '../utils/api_erro';
import { novaChaveDeRecebimento } from '../utils/pagamento_utils';
import type { Pagamento, PreviaPagamento, RecebimentoInput } from '../types/pagamento';

type Acao = 'registrando' | 'desfazendo';

/**
 * Pagamento da OS (bloco reutilizável: Aprovação, Execução, Fechamento e Alertas).
 * - `ativo` = financeiro.ver. Sem ele o hook não chama nenhuma rota.
 * - Rota ausente/erro: `erro` traz a mensagem real (sem dados fictícios).
 * - A `chave` de idempotência é gerada por tentativa e REPETIDA no reenvio do mesmo recebimento;
 *   muda quando os dados mudam ou quando o recebimento foi aceito.
 */
export function usePagamento(ordemId: string | null, ativo: boolean) {
  const [dados, setDados] = useState<Pagamento | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [acao, setAcao] = useState<Acao | null>(null);
  const [erroAcao, setErroAcao] = useState<string | null>(null);
  const ultimaCarga = useRef(0);
  const tentativa = useRef<{ chave: string; assinatura: string } | null>(null);

  const carregar = useCallback(async () => {
    if (!ordemId || !ativo) { setDados(null); setErro(null); return; }
    const carga = ++ultimaCarga.current;
    setCarregando(true);
    setErro(null);
    try {
      const d = (await api.obterPagamento(ordemId)) as Pagamento;
      if (carga === ultimaCarga.current) setDados(d);
    } catch (e) {
      if (carga !== ultimaCarga.current) return;
      setDados(null);
      setErro(mensagemDoErro(e, 'Não foi possível carregar o pagamento.'));
    } finally {
      if (carga === ultimaCarga.current) setCarregando(false);
    }
  }, [ordemId, ativo]);

  useEffect(() => { void carregar(); }, [carregar]);

  /** Lança um recebimento. Devolve o pagamento atualizado ou null (mensagem em `erroAcao`). */
  const registrar = useCallback(async (input: RecebimentoInput): Promise<Pagamento | null> => {
    if (!ordemId || !ativo) return null;
    const assinatura = JSON.stringify(input);
    if (tentativa.current?.assinatura !== assinatura) tentativa.current = { chave: novaChaveDeRecebimento(), assinatura };
    setAcao('registrando');
    setErroAcao(null);
    try {
      const d = (await api.registrarPagamento(ordemId, { ...input, chave: tentativa.current.chave })) as Pagamento;
      tentativa.current = null;
      setDados(d);
      return d;
    } catch (e) {
      setErroAcao(mensagemDoErro(e, 'Não foi possível registrar o pagamento.'));
      return null;
    } finally {
      setAcao(null);
    }
  }, [ordemId, ativo]);

  const desfazer = useCallback(async (recebimentoId: string): Promise<Pagamento | null> => {
    if (!ordemId || !ativo) return null;
    setAcao('desfazendo');
    setErroAcao(null);
    try {
      const d = (await api.desfazerPagamento(ordemId, recebimentoId)) as Pagamento;
      setDados(d);
      return d;
    } catch (e) {
      setErroAcao(mensagemDoErro(e, 'Não foi possível desfazer o recebimento.'));
      return null;
    } finally {
      setAcao(null);
    }
  }, [ordemId, ativo]);

  return { dados, carregando, erro, acao, erroAcao, setErroAcao, recarregar: carregar, registrar, desfazer };
}

/** Prévia (líquido, saldo e reserva) vinda da API, com espera de 350 ms ao digitar. A reserva nunca é calculada aqui. */
export function usePreviaPagamento(ordemId: string | null, ativo: boolean, valor: number, taxa: number) {
  const [previa, setPrevia] = useState<PreviaPagamento | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!ordemId || !ativo || !(valor > 0)) { setPrevia(null); setErro(null); setCarregando(false); return; }
    let vivo = true;
    setCarregando(true);
    const t = setTimeout(async () => {
      try {
        const p = (await api.previaPagamento(ordemId, valor, taxa)) as PreviaPagamento;
        if (vivo) { setPrevia(p); setErro(null); }
      } catch (e) {
        if (vivo) { setPrevia(null); setErro(mensagemDoErro(e, 'Não foi possível calcular a prévia do recebimento.')); }
      } finally {
        if (vivo) setCarregando(false);
      }
    }, 350);
    return () => { vivo = false; clearTimeout(t); };
  }, [ordemId, ativo, valor, taxa]);

  return { previa, carregando, erro };
}
