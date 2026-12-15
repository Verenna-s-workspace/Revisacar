import { Input } from '../../components/inputs/Input';
import { Textarea } from '../../components/inputs/Textarea';
import { LIMITES } from '../../utils/orcamento_utils';
import { dataBR } from '../../utils/formato';
import type { useOrcamento } from '../../hooks/useOrcamento';
import type { Orcamento } from '../../types/orcamento';

interface Props {
  orc: ReturnType<typeof useOrcamento>;
  visto: Orcamento;
  emEdicao: boolean;
}

/** Sub-etapa 2: validade e observações (aparecem para o cliente no PDF e no link). */
export function EtapaCondicoes({ orc, visto, emEdicao }: Props) {
  const dias = emEdicao ? orc.diasValidos : visto.validadeDias;
  return (
    <section className="osf-sec" aria-labelledby="orc-cond-t">
      <div>
        <h2 id="orc-cond-t" className="osf-card__titulo">Condições</h2>
        <p className="osf-card__sub">Validade da proposta e observações para o cliente.</p>
      </div>

      {emEdicao ? (
        <>
          <div className="osf-grid osf-grid--2">
            <Input
              name="orc-validade" type="digits" label="Validade (dias)" required maxLength={2} value={orc.validadeDias}
              onChangeValue={orc.setValidadeDias}
              error={orc.mostrarErros && orc.diasValidos == null ? 'Use de 1 a 90 dias.' : undefined}
              hint="Conta a partir do envio ao cliente."
            />
          </div>
          <Textarea
            name="orc-obs" label="Observações" rows={5} maxLength={LIMITES.observacoes} value={orc.observacoes}
            placeholder="Condições, prazo estimado, garantia…" onChangeValue={orc.setObservacoes}
            error={orc.observacoesLongas ? `Máximo de ${LIMITES.observacoes} caracteres.` : undefined}
          />
        </>
      ) : (
        <dl className="osf-kv">
          <div className="osf-kv__linha">
            <dt>Validade</dt>
            <dd>{dias} {dias === 1 ? 'dia' : 'dias'}{visto.validadeAte ? ` · até ${dataBR(visto.validadeAte)}` : ''}</dd>
          </div>
          <div className="osf-kv__linha">
            <dt>Observações</dt>
            <dd style={{ whiteSpace: 'pre-wrap' }}>{visto.observacoes || '—'}</dd>
          </div>
        </dl>
      )}
    </section>
  );
}
