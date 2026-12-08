import { Input } from '../../components/inputs/input';
import { Textarea } from '../../components/inputs/textarea';
import { AvisoOS } from '../../components/os';
import { DATA_MIN, LIM, hojeISO } from '../../utils/campos_checklist';
import { dataBR } from '../../utils/orcamento_utils';
import { kmParaExibir } from '../../utils/fechamento_os';
import type { Entrega } from '../../types/pagamento';
import type { FormularioEntrega } from './useEntregaForm';

interface Props {
  form: FormularioEntrega;
  /** Entrega já registrada (somente leitura). */
  entrega: Entrega | null | undefined;
  concluida: boolean;
  podeEditar: boolean;
  dataEntrada?: string;
}

/** Sub-etapa 3: saída do veículo (data, hora, km) e parecer do técnico. A ação principal (registrar) fica no painel. */
export function EtapaEntrega({ form, entrega, concluida, podeEditar, dataEntrada }: Props) {
  const bloqueado = !concluida || !podeEditar || !!entrega;
  return (
    <section className="osf-sec" aria-labelledby="fec-ent-t">
      <div>
        <h2 id="fec-ent-t" className="osf-card__titulo">Entrega do veículo</h2>
        <p className="osf-card__sub">Registre a saída do veículo e o parecer do técnico.</p>
      </div>

      {entrega && (
        <AvisoOS tom="ok">
          Veículo entregue em <strong>{dataBR(entrega.data)} às {entrega.hora}</strong> · {kmParaExibir(entrega.kmSaida)}
          {entrega.registradaPorNome ? ` · registrado por ${entrega.registradaPorNome}` : ''}.
        </AvisoOS>
      )}
      {!entrega && !concluida && <AvisoOS tom="warn">A entrega só pode ser registrada depois que o serviço for concluído.</AvisoOS>}
      {!entrega && concluida && !podeEditar && <AvisoOS>Seu cargo pode consultar, mas não registrar a entrega.</AvisoOS>}
      {form.erro && <AvisoOS tom="crit">{form.erro}</AvisoOS>}

      <div className="osf-grid osf-grid--3">
        <Input
          name="ent-km" type="km" label="Km de saída" placeholder="97.550" value={entrega?.kmSaida ?? form.km}
          disabled={bloqueado} error={form.erros.km} onChangeValue={form.setKm}
        />
        <Input
          name="ent-data" type="date" label="Data de saída" required value={entrega?.data ?? form.data} disabled={bloqueado}
          min={dataEntrada || DATA_MIN} max={hojeISO()} error={form.erros.data} onChangeValue={form.setData}
        />
        <Input
          name="ent-hora" type="time" label="Hora de saída" required value={entrega?.hora ?? form.hora} disabled={bloqueado}
          error={form.erros.hora} onChangeValue={form.setHora}
        />
      </div>

      <Textarea
        name="ent-parecer" label="Parecer geral do técnico" rows={4} maxLength={LIM.parecer} value={form.parecer}
        disabled={!podeEditar || !concluida} placeholder="Descreva o estado geral do veículo e recomendações..."
        onChangeValue={form.setParecer}
        hint="Fica salvo na OS e aparece no relatório final."
      />
    </section>
  );
}
