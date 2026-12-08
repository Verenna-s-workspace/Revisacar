import type { usePagamento } from '../../hooks/usePagamento';
import { AvisoOS } from '../../components/os';
import { BlocoPagamento } from '../Pagamento/BlocoPagamento';
import type { FormularioRecebimento } from '../Pagamento/useRecebimentoForm';

interface Props {
  pag: ReturnType<typeof usePagamento>;
  form: FormularioRecebimento;
  /** financeiro.ver: sem ele o bloco não aparece e as rotas de pagamento não são chamadas. */
  podeVer: boolean;
  podeEditar: boolean;
}

/** Sub-etapa 2: recebimentos da OS (parcial permitido; dividido = um lançamento por forma). A ação principal fica no painel. */
export function EtapaPagamento({ pag, form, podeVer, podeEditar }: Props) {
  return (
    <section className="osf-sec" aria-labelledby="fec-pag-t">
      <div>
        <h2 id="fec-pag-t" className="osf-card__titulo">Pagamento</h2>
        <p className="osf-card__sub">Registre o que o cliente pagou. Pode ser parcial; para dividir em formas, lance um recebimento por forma.</p>
      </div>
      {podeVer ? (
        <BlocoPagamento pag={pag} form={form} podeEditar={podeEditar} />
      ) : (
        <AvisoOS>Seu cargo não tem acesso aos valores financeiros. O pagamento é registrado por quem cuida do financeiro; você segue para a entrega normalmente.</AvisoOS>
      )}
    </section>
  );
}
