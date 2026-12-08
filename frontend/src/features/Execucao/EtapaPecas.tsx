import { AvisoOS } from '../../components/os';
import type { Fechamento } from '../../types/fechamento';

const un = (n: number) => String(n).replace('.', ',');

/** Sub-etapa 2: peças reservadas para esta OS (saem do estoque ao concluir) e o que já foi baixado. */
export function EtapaPecas({ dados, concluida }: { dados: Fechamento; concluida: boolean }) {
  const comFalta = dados.reservas.filter((r) => r.falta);
  const vazio = dados.reservas.length === 0 && dados.baixas.length === 0;
  return (
    <section className="osf-sec" aria-labelledby="exe-pec-t">
      <div>
        <h2 id="exe-pec-t" className="osf-card__titulo">Peças</h2>
        <p className="osf-card__sub">Peças do orçamento reservadas no estoque para esta OS.</p>
      </div>

      {vazio && <p className="osf-nota">Esta OS não tem peças ligadas ao estoque.</p>}

      {dados.reservas.length > 0 && (
        <div className="osf-sec" style={{ gap: 8 }}>
          <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>Reservado para esta OS</h3>
          <dl className="osf-kv">
            {dados.reservas.map((r) => (
              <div key={r.itemId} className="osf-kv__linha">
                <dt>{r.nome}</dt>
                <dd data-tom={r.falta ? 'crit' : undefined}>{un(r.reservado)} reservado · {un(r.disponivel)} em estoque{r.falta ? ' — falta' : ''}</dd>
              </div>
            ))}
          </dl>
          {comFalta.length > 0 && !concluida && (
            <AvisoOS tom="warn">Há peça reservada que não está toda em estoque. Dê entrada no Estoque antes de concluir, ou conclua baixando só o que existe.</AvisoOS>
          )}
        </div>
      )}

      {dados.baixas.length > 0 && (
        <div className="osf-sec" style={{ gap: 8 }}>
          <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>Baixado do estoque</h3>
          <dl className="osf-kv">
            {dados.baixas.map((b) => (
              <div key={b.itemId} className="osf-kv__linha"><dt>{b.nome}</dt><dd>−{un(b.quantidade)} un.</dd></div>
            ))}
          </dl>
        </div>
      )}
    </section>
  );
}
