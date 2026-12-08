// Partes compartilhadas por AlertasDesktop e AlertasMobile (padrão <tela>Comum).

import { useEffect, useState } from 'react';
import { api } from '../../../utils/api';
import { mensagemDoErro } from '../../../utils/api_erro';
import type { EstoqueItem } from '../../../types/estoque';
import type { OrdemRow } from '../../../types/dashboard';
import type { AlertaItem } from '../../../utils/alertas';

/**
 * OS e itens de estoque em cache para as ações dos alertas (WhatsApp, modais), recarregados quando a
 * lista de alertas muda.
 * - Falha nas OS vira `erroOrdens`: sem ele o WhatsApp abria sem número e ninguém ficava sabendo.
 * - Falha no estoque não precisa de aviso: as ações buscam o item direto (`api.obterItemEstoque`)
 *   quando ele não está no mapa.
 */
export function useMapasAlertas(alertas: AlertaItem[]) {
  const [ordensMapa, setOrdensMapa] = useState<Map<string, OrdemRow>>(new Map());
  const [estoqueMapa, setEstoqueMapa] = useState<Map<string, EstoqueItem>>(new Map());
  const [erroOrdens, setErroOrdens] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;
    api.listarOrdens()
      .then((lista: OrdemRow[]) => {
        if (!ativo || !Array.isArray(lista)) return;
        setOrdensMapa(new Map(lista.map(o => [o.id, o])));
        setErroOrdens(null);
      })
      .catch((e: unknown) => {
        if (ativo) setErroOrdens(mensagemDoErro(e, 'Não foi possível carregar as ordens de serviço.'));
      });

    api.listarEstoque()
      .then((lista: EstoqueItem[]) => {
        if (!ativo || !Array.isArray(lista)) return;
        setEstoqueMapa(new Map(lista.map(i => [i.id, i])));
      })
      .catch(() => { /* sem aviso: as ações buscam o item direto (ver comentário acima) */ });

    return () => { ativo = false; };
  }, [alertas]);

  return { ordensMapa, estoqueMapa, erroOrdens };
}
