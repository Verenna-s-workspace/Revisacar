import type { usePagamento } from '../../hooks/usePagamento';
import { Input } from '../../components/inputs/input';
import { Button, useConfirm } from '../../components/system';
import { AvisoOS } from '../../components/os';
import { formatBRL } from '../../utils/dashboard';
import { dataBR } from '../../utils/orcamento_utils';
import { aceitaTaxa, FORMAS, ROTULO_FORMA } from '../../utils/pagamento_utils';
import type { FormularioRecebimento } from './useRecebimentoForm';
import './pagamento.css';

interface Props {
  pag: ReturnType<typeof usePagamento>;
  form: FormularioRecebimento;
  /** financeiro.editar: lançar e desfazer recebimentos. */
  podeEditar: boolean;
  /** Mostra o botão de registrar aqui. Nas fases, o botão principal fica no painel de resumo (omita); nos Alertas use
   *  'primario'; onde já existe outro botão primário na tela (Execução) use 'secundario'. */
  botao?: 'primario' | 'secundario';
}

/**
 * Pagamento da OS, reutilizável (Execução — sinal, Fechamento, Alertas): recebimentos já lançados e formulário para
 * registrar mais. Pagamento parcial é permitido; dividido = um recebimento por forma. Valores, saldo e reserva de
 * caixa vêm da API. Só monte com `financeiro.ver` (sem ele nem as rotas são chamadas).
 */
export function BlocoPagamento({ pag, form, podeEditar, botao }: Props) {
  const pedirConfirmacao = useConfirm();
  const d = pag.dados;

  if (pag.carregando && !d) return <div className="osf-carregando" role="status">Carregando pagamento…</div>;
  if (pag.erro && !d) {
    return (
      <div className="osf-vazio">
        <AvisoOS tom="crit">{pag.erro}</AvisoOS>
        <Button variant="secondary" onClick={pag.recarregar}>Tentar de novo</Button>
      </div>
    );
  }
  if (!d) return null;

  const desfazer = async (id: string, valor: number) => {
    const ok = await pedirConfirmacao({
      title: 'Desfazer este recebimento?',
      description: `Use só para um lançamento feito por engano (${formatBRL(valor)}). O valor volta para o saldo em aberto.`,
      confirmLabel: 'Desfazer recebimento', tone: 'danger',
    });
    if (ok) await pag.desfazer(id);
  };

  const prev = form.previa.previa;
  return (
    <div className="pg">
      {d.recebimentos.length > 0 && (
        <div className="osf-sec" style={{ gap: 8 }}>
          <h3 className="pg__t">Recebimentos lançados</h3>
          <ul className="pg__rec">
            {d.recebimentos.map((r) => (
              <li key={r.id}>
                <span className="pg__rec-v">{formatBRL(r.valor)}</span>
                <span className="pg__rec-m">
                  {(ROTULO_FORMA[r.formaPagamento] ?? r.formaPagamento) || 'Forma não informada'} · {dataBR(r.data)}{r.taxa > 0 ? ` · taxa ${formatBRL(r.taxa)}` : ''}{r.registradoPorNome ? ` · ${r.registradoPorNome}` : ''}
                </span>
                {podeEditar && (
                  <Button variant="ghost" size="sm" disabled={pag.acao !== null} loading={pag.acao === 'desfazendo'} onClick={() => void desfazer(r.id, r.valor)}>Desfazer</Button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {pag.erroAcao && <AvisoOS tom="crit">{pag.erroAcao}</AvisoOS>}

      {d.quitado ? (
        <AvisoOS tom="ok"><strong>Pagamento quitado.</strong> Não há valor em aberto nesta OS.</AvisoOS>
      ) : !d.podeReceber ? (
        <AvisoOS>Ainda não é possível registrar recebimentos nesta OS.</AvisoOS>
      ) : !podeEditar ? (
        <AvisoOS>Seu cargo pode consultar o pagamento, mas não registrar recebimentos.</AvisoOS>
      ) : (
        <div className="osf-sec">
          <h3 className="pg__t">Registrar pagamento</h3>
          <fieldset className="pg__formas">
            <legend>Forma de pagamento</legend>
            {FORMAS.map((f) => (
              <label key={f} className="pg__forma">
                <input type="radio" name="pg-forma" value={f} checked={form.forma === f} onChange={() => form.setForma(f)} />
                {ROTULO_FORMA[f]}
              </label>
            ))}
          </fieldset>

          <div className="pg__campos">
            <Input name="pg-valor" type="currency" label="Valor recebido" required value={form.valor} onChangeValue={form.setValor} error={form.erros.valor} hint={`Em aberto: ${formatBRL(d.emAberto)}`} />
            {aceitaTaxa(form.forma) && (
              <Input name="pg-taxa" type="currency" label="Taxa (opcional)" value={form.taxa} onChangeValue={form.setTaxa} error={form.erros.taxa} hint="Descontada do valor recebido." />
            )}
            <Input name="pg-data" type="date" label="Data" required value={form.data} onChangeValue={form.setData} error={form.erros.data} />
          </div>

          {form.previa.erro && <AvisoOS tom="warn">{form.previa.erro}</AvisoOS>}
          {prev && (
            <AvisoOS>
              <div className="pg__previa">
                <span>Líquido recebido: <strong>{formatBRL(prev.liquido)}</strong> · Em aberto depois: <strong>{formatBRL(prev.emAbertoDepois)}</strong></span>
                {prev.reserva && <span>{prev.reserva.percentual}% ({formatBRL(prev.reserva.valor)}) vai para a caixa de reserva automaticamente.</span>}
              </div>
            </AvisoOS>
          )}

          {botao && (
            <div>
              <Button variant={botao === 'primario' ? 'primary' : 'secondary'} disabled={!form.podeEnviar} loading={form.enviando} onClick={() => void form.enviar()}>{form.rotulo}</Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
