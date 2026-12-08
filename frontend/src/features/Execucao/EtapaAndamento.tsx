import type { ReactNode } from 'react';
import { AvisoOS } from '../../components/os';
import { Button } from '../../components/system';
import { formatBRL } from '../../utils/dashboard';
import { dataBR } from '../../utils/orcamento_utils';
import { executavel } from '../../utils/execucao_os';
import type { Fechamento } from '../../types/fechamento';
import { ItensLeitura } from '../Orcamento/ItensLeitura';
import '../Orcamento/orcamento.css';

interface Props {
  status: string | null;
  dados: Fechamento;
  podeEditar: boolean;
  onIrParaAprovacao: () => void;
  /** Bloco de Pagamento (sinal), só quando a pessoa tem financeiro.ver. */
  pagamento?: ReactNode;
}

const dataHora = (iso?: string) => {
  if (!iso) return '';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? dataBR(iso) : d.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
};

/** Sub-etapa 1: em que ponto está o serviço, o que foi aprovado para fazer e (opcional) o sinal do cliente. */
export function EtapaAndamento({ status, dados, podeEditar, onIrParaAprovacao, pagamento }: Props) {
  const concluida = status === 'finalizada';
  return (
    <section className="osf-sec" aria-labelledby="exe-and-t">
      <div>
        <h2 id="exe-and-t" className="osf-card__titulo">Andamento da execução</h2>
        <p className="osf-card__sub">O serviço aprovado pelo cliente e o ponto em que ele está.</p>
      </div>

      {!executavel(status) && (
        <div className="osf-vazio">
          <AvisoOS tom={status === 'recusada' ? 'crit' : 'warn'}>
            {status === 'recusada' ? 'O orçamento foi recusado: não há serviço a executar.' : 'O serviço só começa depois que o cliente aprovar o orçamento.'}
          </AvisoOS>
          <Button variant="secondary" onClick={onIrParaAprovacao}>Ir para a aprovação</Button>
        </div>
      )}
      {status === 'aprovada' && <AvisoOS tom="ok">Orçamento aprovado. Inicie a execução quando o veículo entrar na bancada.</AvisoOS>}
      {status === 'em_execucao' && <AvisoOS>Serviço em andamento. Ao concluir, as peças reservadas saem do estoque.</AvisoOS>}
      {status === 'aguardando' && <AvisoOS tom="warn">Serviço parado, aguardando peças ou resposta. Retome quando puder continuar.</AvisoOS>}
      {concluida && (
        <AvisoOS tom="ok">
          Serviço concluído{dados.concluidaEm ? ` em ${dataHora(dados.concluidaEm)}` : ''}{dados.concluidaPorNome ? ` por ${dados.concluidaPorNome}` : ''}.
          {dados.obsConclusao && <div style={{ marginTop: 4 }}>“{dados.obsConclusao}”</div>}
        </AvisoOS>
      )}
      {!podeEditar && executavel(status) && !concluida && <p className="osf-nota">Seu cargo pode consultar, mas não alterar a execução.</p>}

      {dados.orcamento && executavel(status) && (
        <div className="osf-sec" style={{ gap: 8 }}>
          <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>Serviço e peças · orçamento v{dados.orcamento.versao}</h3>
          <ItensLeitura itens={dados.orcamento.itens} />
          <div style={{ textAlign: 'right', fontWeight: 700 }}>Total {formatBRL(dados.orcamento.total)}</div>
        </div>
      )}

      {pagamento && executavel(status) && (
        <div className="osf-sec" style={{ gap: 8 }}>
          <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>Sinal e pagamento</h3>
          {pagamento}
        </div>
      )}
    </section>
  );
}
