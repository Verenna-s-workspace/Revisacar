import { useCallback, useState } from 'react';
import { api } from '../utils/api';
import { mensagemDoErro } from '../utils/api_erro';

/** Baixa o PDF de uma versão do orçamento (rascunho sai com marca d'água). Erro fica em `erroPdf`. */
export function usePdfOrcamento(osNum: string) {
  const [baixando, setBaixando] = useState(false);
  const [erroPdf, setErroPdf] = useState<string | null>(null);

  const baixar = useCallback(async (id: string, versao: number) => {
    setBaixando(true);
    setErroPdf(null);
    try {
      const blob = await api.baixarPdfOrcamento(id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `orcamento-${(osNum || 'OS').replace(/[^\w-]+/g, '_')}-v${versao}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch (e) {
      setErroPdf(mensagemDoErro(e, 'Não foi possível gerar o PDF.'));
    } finally {
      setBaixando(false);
    }
  }, [osNum]);

  return { baixando, erroPdf, baixar };
}
