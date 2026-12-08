import type { ReactNode } from 'react';
import { Button } from '../system';
import './os-fase.css';

export interface LinhaTotal { rotulo: string; valor: ReactNode; tom?: 'ok' | 'warn' | 'crit' }

interface PainelTotalProps {
  titulo: string;
  rotuloTotal: string;
  /** Valor já formatado (ex.: formatBRL). */
  total: ReactNode;
  detalhe?: string;
  linhas?: readonly LinhaTotal[];
  /** Campos ou avisos extras entre as linhas e a ação (ex.: validade). */
  children?: ReactNode;
  /** A ação principal da fase: o único botão primário da tela. */
  acao?: { rotulo: string; desabilitada?: boolean; ocupada?: boolean; onClick: () => void };
  /** Ações secundárias (PDF, descartar…). */
  secundarias?: ReactNode;
  ajuda?: string;
  salvo?: string;
}

const IcSeta = <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;

/** Painel lateral "Total da OS" (Orçamento → Fechamento): total em destaque, linhas chave/valor, ação principal e secundárias. */
export function PainelTotal({ titulo, rotuloTotal, total, detalhe, linhas = [], children, acao, secundarias, ajuda, salvo }: PainelTotalProps) {
  return (
    <aside className="osf-resumo" aria-label={titulo}>
      <h2 className="osf-resumo__titulo">{titulo}</h2>
      <div className="osf-total">
        <span className="osf-total__rot">{rotuloTotal}</span>
        <span className="osf-total__val">{total}</span>
        {detalhe && <span className="osf-resumo__det">{detalhe}</span>}
      </div>
      {linhas.length > 0 && (
        <dl className="osf-kv">
          {linhas.map((l) => (
            <div key={l.rotulo} className="osf-kv__linha">
              <dt>{l.rotulo}</dt>
              <dd data-tom={l.tom}>{l.valor}</dd>
            </div>
          ))}
        </dl>
      )}
      {children}
      {(acao || secundarias) && <div className="osf-resumo__sep" />}
      {acao && (
        <Button variant="primary" className="osf-resumo__cta" icon={IcSeta} disabled={acao.desabilitada} loading={acao.ocupada} onClick={acao.onClick}>
          {acao.rotulo}
        </Button>
      )}
      {secundarias && <div className="osf-resumo__sec">{secundarias}</div>}
      {ajuda && <p className="osf-resumo__ajuda" role="status">{ajuda}</p>}
      {salvo && <p className="osf-resumo__salvo">{salvo}</p>}
    </aside>
  );
}
