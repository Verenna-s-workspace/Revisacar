import { Button } from '../../components/system';
import {
  LIMITES, servicoDoApontamento, type Apontamento,
} from '../../utils/orcamento_utils';
import type { useOrcamento } from '../../hooks/useOrcamento';
import type { Orcamento } from '../../types/orcamento';
import { ItensEditor } from './ItensEditor';
import { ItensLeitura } from './ItensLeitura';
import './orcamento.css';

interface Props {
  orc: ReturnType<typeof useOrcamento>;
  visto: Orcamento;
  emEdicao: boolean;
  /** Peças da lista do diagnóstico que ainda não estão nos itens. */
  pecasQueFaltam: number;
  onTrazerPecas: () => void;
  apontamentos: Apontamento[];
}

/** Sub-etapa 1: itens (peças e serviços). Edita o rascunho; versões já enviadas aparecem só para leitura. */
export function EtapaItens({ orc, visto, emEdicao, pecasQueFaltam, onTrazerPecas, apontamentos }: Props) {
  return (
    <section className="osf-sec" aria-labelledby="orc-itens-t">
      <div>
        <h2 id="orc-itens-t" className="osf-card__titulo">Itens do orçamento</h2>
        <p className="osf-card__sub">
          {emEdicao ? 'Peças e serviços que o cliente vai aprovar. O preço cobrado é o único valor que aparece no PDF.' : `Versão ${visto.versao}, somente leitura.`}
        </p>
      </div>

      {emEdicao ? (
        <>
          <ItensEditor
            itens={orc.itens} erros={orc.errosItens} mostrarErros={orc.mostrarErros} podeVerCusto={orc.podeVerCusto}
            estoque={orc.estoque} servicos={orc.servicos} onAtualizar={orc.atualizarItem} onRemover={orc.removerItem}
          />
          <div className="osf-acoes">
            <Button variant="secondary" onClick={() => orc.adicionarItem('peca')}>+ Peça</Button>
            <Button variant="secondary" onClick={() => orc.adicionarItem('servico')}>+ Serviço</Button>
            {pecasQueFaltam > 0 && (
              <Button variant="ghost" onClick={onTrazerPecas}>
                Trazer {pecasQueFaltam} {pecasQueFaltam === 1 ? 'peça' : 'peças'} do diagnóstico
              </Button>
            )}
          </div>
          {orc.itens.length >= LIMITES.itens && <p className="osf-nota">Limite de {LIMITES.itens} itens por orçamento.</p>}

          {apontamentos.length > 0 && (
            <div className="osf-sec" style={{ gap: 6 }}>
              <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>Apontamentos do diagnóstico sem item no orçamento</h3>
              <div>
                {apontamentos.map((a) => (
                  <div key={a.chave} className="orc-apont">
                    <span className="osf-selo" data-tom={a.status === 'crit' ? 'crit' : 'warn'}>{a.status === 'crit' ? 'crítico' : 'atenção'}</span>
                    <span className="orc-apont__t"><strong>{a.nome}</strong> <span>· {a.secao}{a.obs ? ` — ${a.obs}` : ''}</span></span>
                    <Button variant="secondary" size="sm" style={{ minHeight: 44 }} onClick={() => orc.adicionarItens([servicoDoApontamento(a, orc.servicos)])}>+ Serviço</Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        <ItensLeitura itens={visto.itens} />
      )}
    </section>
  );
}
