import { useEffect, useMemo, useRef, useState } from 'react';
import type { usePagamento } from '../../hooks/usePagamento';
import { usePreviaPagamento } from '../../hooks/usePagamento';
import { aceitaTaxa, hojeISO, numeroDoCampo, validarRecebimento, type ErrosRecebimento } from '../../utils/pagamento_utils';
import { formatBRL } from '../../utils/dashboard';
import type { FormaPagamento } from '../../types/pagamento';

/**
 * Estado do formulário "Registrar pagamento". Fica fora do bloco visual para a ação principal poder viver
 * no painel de resumo (um só botão primário por tela). O valor sugerido é o que está em aberto; a prévia
 * (líquido, saldo e reserva de caixa) vem sempre da API.
 */
export function useRecebimentoForm(ordemId: string | null, ativo: boolean, pag: ReturnType<typeof usePagamento>) {
  const [forma, setForma] = useState<FormaPagamento>('pix');
  const [valor, setValorCru] = useState('');
  const [taxa, setTaxaCru] = useState('');
  const [data, setData] = useState(hojeISO());
  const [mostrarErros, setMostrarErros] = useState(false);
  const editou = useRef(false);

  const emAberto = pag.dados?.emAberto ?? 0;
  const podeReceber = !!pag.dados?.podeReceber && !pag.dados?.quitado && emAberto > 0;

  // Sugere o saldo em aberto enquanto a pessoa não digitou outro valor.
  useEffect(() => {
    if (!editou.current) setValorCru(emAberto > 0 ? emAberto.toFixed(2) : '');
  }, [emAberto]);

  const valorNum = numeroDoCampo(valor);
  const taxaNum = aceitaTaxa(forma) ? numeroDoCampo(taxa) : 0;
  const previa = usePreviaPagamento(ordemId, ativo && podeReceber, valorNum, taxaNum);

  const errosTodos: ErrosRecebimento = useMemo(
    () => validarRecebimento({ valor, taxa, forma, data, emAberto }),
    [valor, taxa, forma, data, emAberto],
  );
  const podeEnviar = podeReceber && Object.keys(errosTodos).length === 0 && pag.acao === null;

  const enviar = async (): Promise<boolean> => {
    if (!podeReceber) return false;
    if (Object.keys(errosTodos).length > 0) { setMostrarErros(true); return false; }
    const r = await pag.registrar({ valor: valorNum, taxa: taxaNum, formaPagamento: forma, data });
    if (!r) return false;
    editou.current = false;
    setTaxaCru('');
    setMostrarErros(false);
    setValorCru(r.emAberto > 0 ? r.emAberto.toFixed(2) : '');
    return true;
  };

  return {
    forma, setForma: (f: FormaPagamento) => { setForma(f); if (!aceitaTaxa(f)) setTaxaCru(''); },
    valor, setValor: (v: string) => { editou.current = true; setValorCru(v); },
    taxa, setTaxa: setTaxaCru, data, setData,
    erros: mostrarErros ? errosTodos : ({} as ErrosRecebimento),
    previa, podeReceber, podeEnviar, enviando: pag.acao === 'registrando', enviar,
    rotulo: valorNum > 0 ? `Registrar pagamento de ${formatBRL(valorNum)}` : 'Registrar pagamento',
  };
}

export type FormularioRecebimento = ReturnType<typeof useRecebimentoForm>;
