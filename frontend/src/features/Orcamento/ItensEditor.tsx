import { Input } from '../../components/inputs/Input';
import {
  aplicarItemDoEstoque, aplicarServicoDoCatalogo, LIMITES, subtotalDoItem, type ErrosItens,
} from '../../utils/orcamento_utils';
import { FILTRO, soNumeroDecimal } from '../../components/inputs/masks';
import { formatBRL } from '../../utils/formato';
import type { EstoqueItem } from '../../types/estoque';
import type { ServicoItem } from '../../types/servico';
import type { ItemRascunho } from '../../types/orcamento';
import './orcamento.css';

import { Button, IconButton } from '../../components/system';
interface Props {
  itens: ItemRascunho[];
  erros: ErrosItens;
  mostrarErros: boolean;
  podeVerCusto: boolean;
  estoque: EstoqueItem[];
  servicos: ServicoItem[];
  onAtualizar: (chave: string, patch: Partial<ItemRascunho>) => void;
  onRemover: (chave: string) => void;
}

const IcX = <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>;

/** Itens do rascunho (peças e serviços). Escolher o nome exato de uma sugestão liga o item ao Estoque/Catálogo e traz o preço. */
export function ItensEditor({ itens, erros, mostrarErros, podeVerCusto, estoque, servicos, onAtualizar, onRemover }: Props) {
  const estoqueAtivo = estoque.filter((e) => e.status === 'ativo');
  const servicosAtivos = servicos.filter((s) => s.ativo);
  const nomesEstoque = estoqueAtivo.map((e) => e.nome);
  const nomesServicos = servicosAtivos.map((s) => s.nome);

  const trocarDescricao = (item: ItemRascunho, texto: string) => {
    if (item.tipo === 'peca') {
      const achado = estoqueAtivo.find((e) => e.nome === texto);
      if (achado) return onAtualizar(item.chave, aplicarItemDoEstoque(item, achado));
    } else {
      const achado = servicosAtivos.find((s) => s.nome === texto);
      if (achado) return onAtualizar(item.chave, aplicarServicoDoCatalogo(item, achado));
    }
    onAtualizar(item.chave, { descricao: texto });
  };

  if (itens.length === 0) return <div className="orc-vazio">Nenhum item ainda. Adicione peças e serviços abaixo.</div>;

  return (
    <div className="orc-itens">
      {itens.map((item, n) => {
        const erro = mostrarErros ? erros[item.chave] : undefined;
        const ligadoEstoque = item.estoqueItemId ? estoque.find((e) => e.id === item.estoqueItemId) : undefined;
        const ligadoCatalogo = item.servicoId ? servicos.find((s) => s.id === item.servicoId) : undefined;
        const q = Number(item.quantidade.replace(',', '.'));
        const faltaEstoque = !!ligadoEstoque && Number.isFinite(q) && q > ligadoEstoque.quantidade;
        const id = `orc-${item.chave}`;
        return (
          <div key={item.chave} className="orc-item" data-erro={erro ? 'true' : undefined}>
            <div className="orc-item__topo">
              <span className="orc-item__n">#{n + 1}</span>
              <span className="osf-selo" data-tom={item.tipo === 'peca' ? 'warn' : 'ok'}>{item.tipo === 'peca' ? 'Peça' : 'Serviço'}</span>
              {item.doDiagnostico && <span className="osf-selo">do diagnóstico</span>}
              {ligadoEstoque && <span className="osf-selo" title="Ligada ao Estoque">Estoque: {ligadoEstoque.nome} · {ligadoEstoque.quantidade} un.</span>}
              {ligadoCatalogo && <span className="osf-selo" title="Ligado ao Catálogo">Catálogo: {ligadoCatalogo.nome}</span>}
              {(item.estoqueItemId || item.servicoId) && (
                <Button variant="link" size="lg" className="orc-link" onClick={() => onAtualizar(item.chave, { estoqueItemId: undefined, servicoId: undefined })}>desvincular</Button>
              )}
              <IconButton size="lg" variant="bordered" className="orc-item__rm" onClick={() => onRemover(item.chave)} aria-label={`Remover item ${n + 1}`} title="Remover item" icon={IcX} />
            </div>

            <Input
              name={`${id}-desc`} label="Descrição" value={item.descricao} maxLength={LIMITES.descricao}
              datalistOptions={item.tipo === 'peca' ? nomesEstoque : nomesServicos}
              placeholder={item.tipo === 'peca' ? 'Peça (digite ou escolha do estoque)' : 'Serviço (digite ou escolha do catálogo)'}
              onChangeValue={(v) => trocarDescricao(item, v)}
            />

            <div className="orc-item__grid">
              {item.tipo === 'peca' && (
                <Input
                  name={`${id}-marca`} label="Marca" value={item.marca} maxLength={LIMITES.marca} placeholder="Ex.: Bosch"
                  filter={FILTRO.modelo} onChangeValue={(v) => onAtualizar(item.chave, { marca: v })}
                />
              )}
              <Input
                name={`${id}-qtd`} label="Quantidade" value={item.quantidade} inputMode="decimal" maxLength={11}
                onChangeValue={(v) => onAtualizar(item.chave, { quantidade: soNumeroDecimal(v, 11) })}
              />
              <Input
                name={`${id}-preco`} label="Preço cobrado (un.)" value={item.precoUnitario} inputMode="decimal" maxLength={12} placeholder="0,00"
                onChangeValue={(v) => onAtualizar(item.chave, { precoUnitario: soNumeroDecimal(v, 12) })}
              />
              {podeVerCusto && (
                <Input
                  name={`${id}-custo`} label="Custo (un.)" value={item.custoUnitario} inputMode="decimal" maxLength={12} placeholder="0,00"
                  onChangeValue={(v) => onAtualizar(item.chave, { custoUnitario: soNumeroDecimal(v, 12) })}
                />
              )}
              <div className="orc-item__sub">
                <span className="orc-item__sub-r">Subtotal</span>
                <span className="orc-item__sub-v">{formatBRL(subtotalDoItem(item))}</span>
              </div>
            </div>

            <Input
              name={`${id}-motivo`} label="Motivo / observação" value={item.motivo} maxLength={LIMITES.motivo}
              placeholder="Por que isso precisa ser feito (aparece pro cliente)"
              onChangeValue={(v) => onAtualizar(item.chave, { motivo: v })}
            />

            {faltaEstoque && <div className="orc-item__falta">Só há {ligadoEstoque!.quantidade} em estoque — será preciso comprar o restante.</div>}
            {erro && <div role="alert" className="orc-item__erro">{erro}</div>}
          </div>
        );
      })}
    </div>
  );
}

