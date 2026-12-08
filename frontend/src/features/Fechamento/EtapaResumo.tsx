import { AvisoOS } from '../../components/os';
import { formatBRL } from '../../utils/dashboard';
import { dataBR } from '../../utils/orcamento_utils';
import { kmParaExibir } from '../../utils/fechamento_os';
import type { Fechamento } from '../../types/fechamento';
import { ItensLeitura } from '../Orcamento/ItensLeitura';
import { BotaoPdfOsConcluida } from './BotaoPdfOsConcluida';
import '../Orcamento/orcamento.css';

const dataHora = (iso?: string) => {
  if (!iso) return '';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? dataBR(iso) : d.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
};

/** Sub-etapa 1: o que foi feito — conclusão, peças baixadas, km de saída, itens cobrados e o relatório final. */
export function EtapaResumo({ dados, ordemId }: { dados: Fechamento; ordemId: string }) {
  const concluida = dados.osStatus === 'finalizada';
  const baixadas = dados.baixas.length;
  return (
    <section className="osf-sec" aria-labelledby="fec-res-t">
      <div>
        <h2 id="fec-res-t" className="osf-card__titulo">Resumo do serviço</h2>
        <p className="osf-card__sub">Confira o que foi feito antes de receber e entregar o veículo.</p>
      </div>

      {concluida ? (
        <AvisoOS tom="ok">
          Serviço concluído{dados.concluidaEm ? ` em ${dataHora(dados.concluidaEm)}` : ''}{dados.concluidaPorNome ? ` por ${dados.concluidaPorNome}` : ''}.
          {dados.obsConclusao && <div style={{ marginTop: 4 }}>“{dados.obsConclusao}”</div>}
        </AvisoOS>
      ) : (
        <AvisoOS tom="warn">O serviço ainda não foi concluído. Conclua na fase Execução para liberar o fechamento.</AvisoOS>
      )}

      <dl className="osf-kv">
        <div className="osf-kv__linha"><dt>Conclusão</dt><dd>{dados.concluidaEm ? dataHora(dados.concluidaEm) : '—'}</dd></div>
        <div className="osf-kv__linha"><dt>Peças baixadas do estoque</dt><dd>{baixadas > 0 ? `${baixadas} ${baixadas === 1 ? 'item' : 'itens'}` : 'Nenhuma'}</dd></div>
        <div className="osf-kv__linha"><dt>Km na saída</dt><dd>{kmParaExibir(dados.entrega?.kmSaida)}</dd></div>
      </dl>

      {dados.orcamento && (
        <div className="osf-sec" style={{ gap: 8 }}>
          <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>Serviço e peças · orçamento v{dados.orcamento.versao}</h3>
          <ItensLeitura itens={dados.orcamento.itens} />
          <div style={{ textAlign: 'right', fontWeight: 700 }}>Total {formatBRL(dados.orcamento.total)}</div>
        </div>
      )}

      <div className="osf-sec" style={{ gap: 8 }}>
        <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>Relatório final</h3>
        <p className="osf-card__sub">
          {concluida
            ? 'Documento de encerramento em uma página: ficha de entrada e saída, fotos, parecer, peças, serviços e aprovação do cliente.'
            : 'O relatório final fica disponível quando o serviço for concluído.'}
        </p>
        <div><BotaoPdfOsConcluida ordemId={ordemId} osNum={dados.osNum} status={dados.osStatus} secundario /></div>
      </div>
    </section>
  );
}
