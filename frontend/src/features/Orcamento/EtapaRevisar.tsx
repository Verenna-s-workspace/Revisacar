import { AvisoOS } from '../../components/os';
import { resumoEfeitos } from '../../utils/orcamento_utils';
import { itensParaLeitura } from '../../utils/orcamento_os';
import type { useOrcamento } from '../../hooks/useOrcamento';
import type { Orcamento } from '../../types/orcamento';
import { FaixaVersao } from './FaixaVersao';
import { ItensLeitura } from './ItensLeitura';
import { SeloStatusOrcamento, VersoesLista } from './VersoesLista';
import { dataBR } from '../../utils/formato';

interface Props {
  orc: ReturnType<typeof useOrcamento>;
  visto: Orcamento;
  emEdicao: boolean;
  podeEditar: boolean;
  erroPdf: string | null;
  onSelecionarVersao: (id: string) => void;
}

/** Sub-etapa 3: conferir o que o cliente vai ver. O envio é a ação principal do painel ao lado. */
export function EtapaRevisar({ orc, visto, emEdicao, podeEditar, erroPdf, onSelecionarVersao }: Props) {
  const fx = resumoEfeitos(orc.efeitos);
  const itens = emEdicao ? itensParaLeitura(orc.itens) : visto.itens;
  const dias = emEdicao ? orc.diasValidos : visto.validadeDias;
  const obs = emEdicao ? orc.observacoes.trim() : visto.observacoes;

  return (
    <section className="osf-sec" aria-labelledby="orc-rev-t">
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
        <h2 id="orc-rev-t" className="osf-card__titulo">Revisar · versão {visto.versao}</h2>
        <SeloStatusOrcamento status={visto.status} vencido={visto.vencido} />
        {emEdicao && orc.sujo && <span className="osf-nota">alterações não salvas</span>}
      </div>

      <FaixaVersao v={visto} podeEditar={podeEditar} />
      {orc.erroAcao && <AvisoOS tom="crit">{orc.erroAcao}</AvisoOS>}
      {fx && <AvisoOS tom={fx.tom}>{fx.linhas.map((l) => <div key={l}>{l}</div>)}</AvisoOS>}
      {orc.avisoPdf && <AvisoOS tom="warn">{orc.avisoPdf}</AvisoOS>}
      {erroPdf && <AvisoOS tom="crit">{erroPdf}</AvisoOS>}

      <ItensLeitura itens={itens} />

      <dl className="osf-kv">
        <div className="osf-kv__linha">
          <dt>Validade</dt>
          <dd>{dias != null ? `${dias} ${dias === 1 ? 'dia' : 'dias'}` : '—'}{!emEdicao && visto.validadeAte ? ` · até ${dataBR(visto.validadeAte)}` : ''}</dd>
        </div>
        {obs && (
          <div className="osf-kv__linha">
            <dt>Observações</dt>
            <dd style={{ whiteSpace: 'pre-wrap' }}>{obs}</dd>
          </div>
        )}
      </dl>

      <VersoesLista versoes={orc.versoes} selecionadaId={visto.id} onSelecionar={onSelecionarVersao} />
    </section>
  );
}
