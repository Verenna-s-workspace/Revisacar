import { formatBRL } from '../../utils/dashboard';
import type { OrcamentoItem } from '../../types/orcamento';
import './orcamento.css';

const qtd = (n: number) => n.toLocaleString('pt-BR');

/** Itens de uma versão que não está em edição: tabela a partir de 640px, um cartão por item no celular (sem rolagem lateral). */
export function ItensLeitura({ itens }: { itens: OrcamentoItem[] }) {
  if (itens.length === 0) return <div className="orc-vazio">Esta versão não tem itens.</div>;
  const comCusto = itens.some((i) => i.custoUnitario != null);

  return (
    <>
      <ul className="orc-lista">
        {itens.map((i) => (
          <li key={i.id} className="orc-li">
            <div className="orc-li__linha">
              <span className="orc-li__nome">{i.descricao}<span className="orc-tipo">{i.tipo === 'peca' ? 'peça' : 'serviço'}</span></span>
              <span className="orc-li__val">{formatBRL(i.subtotal)}</span>
            </div>
            <div className="orc-li__meta">
              {qtd(i.quantidade)} × {formatBRL(i.precoUnitario)}{comCusto && i.custoUnitario != null ? ` · custo un. ${formatBRL(i.custoUnitario)}` : ''}
            </div>
            {i.marca && <div className="orc-li__meta">Marca: {i.marca}</div>}
            {i.motivo && <div className="orc-li__meta">{i.motivo}</div>}
          </li>
        ))}
      </ul>

      <div className="orc-tabela">
        <table>
          <thead>
            <tr>
              <th scope="col">Item</th>
              <th scope="col" className="num">Qtd.</th>
              <th scope="col" className="num">Preço un.</th>
              {comCusto && <th scope="col" className="num">Custo un.</th>}
              <th scope="col" className="num">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {itens.map((i) => (
              <tr key={i.id}>
                <td>
                  <div style={{ fontWeight: 600 }}>{i.descricao}<span className="orc-tipo">{i.tipo === 'peca' ? 'peça' : 'serviço'}</span></div>
                  {i.marca && <div className="orc-meta">Marca: {i.marca}</div>}
                  {i.motivo && <div className="orc-meta">{i.motivo}</div>}
                </td>
                <td className="num">{qtd(i.quantidade)}</td>
                <td className="num">{formatBRL(i.precoUnitario)}</td>
                {comCusto && <td className="num">{i.custoUnitario != null ? formatBRL(i.custoUnitario) : '—'}</td>}
                <td className="num tot">{formatBRL(i.subtotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
