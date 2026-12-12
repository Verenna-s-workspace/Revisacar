import { useMemo } from 'react';
import { useAtendimento } from '../../../hooks/useAtendimento';
import type { useAlertas } from '../../../hooks/useAlertas';
import type { AcaoAlerta } from '../../../utils/alertas';
import type { DestinoCard } from '../../../utils/destaque';
import type { NavPage, OrdemRow } from '../../../types/dashboard';
import type { VisaoGeral } from '../../../types/visao_geral';
import { contagemPatio, linhasDoPatio } from './visaoGeralUtils';

/** Props que VisaoGeralDesktop e VisaoGeralMobile recebem iguais da página (o desktop recebe mais algumas). */
export interface VisaoGeralProps {
  vg: VisaoGeral | null;
  vgLoading: boolean;
  vgErro: string | null;
  onRecarregarVg: () => void;
  alertas: ReturnType<typeof useAlertas>;
  onNav: (p: NavPage) => void;
  onNewOS: () => void;
  onAbrirOS: (o: OrdemRow) => void;
  onAcaoAlerta: (acao: AcaoAlerta) => void;
  onIrParaDestino: (d: DestinoCard) => void;
}

/**
 * "Na oficina agora": as OS do Atendimento, a contagem por grupo e as que aguardam aprovação.
 * `carregando` é só a primeira carga (como no Atendimento): nas seguintes a tela mantém os números.
 */
export function usePatioDaOficina() {
  const atendimento = useAtendimento();
  const { ordens, colunas, loading, erro } = atendimento;

  const carregando = loading && ordens.length === 0;
  const linhas = useMemo(() => linhasDoPatio(colunas), [colunas]);
  const contagem = useMemo(() => contagemPatio(linhas), [linhas]);
  const pendentesAprovacao = useMemo(() => ordens.filter(o => o.status === 'pendente_aprovacao'), [ordens]);

  return { ...atendimento, erro, carregando, linhas, contagem, pendentesAprovacao, naOficina: contagem.todas };
}
