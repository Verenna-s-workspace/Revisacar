import type { ReactNode } from 'react';
import { infoStatusOS } from '../../utils/ordem_status';
import './Status.css';

interface SeloStatusProps {
  /** Classe de cor `os-status--*`; vazia = cinza neutro. */
  classe?: string;
  className?: string;
  children: ReactNode;
}

/** O selo de status do sistema: ponto + texto. */
export function SeloStatus({ classe = '', className = '', children }: SeloStatusProps) {
  return (
    <span className={['os-status', classe, className].filter(Boolean).join(' ')}>
      <span className="os-status__dot" aria-hidden="true" />
      {children}
    </span>
  );
}

/** Selo do status da OS. Rascunho, em orçamento e desconhecido ficam em cinza. */
export function StatusOS({ status, className }: { status: string; className?: string }) {
  const { fase, rotulo } = infoStatusOS(status);
  return (
    <SeloStatus classe={`os-status--${fase === 'rascunho' ? 'em_orcamento' : fase}`} className={className}>
      {rotulo}
    </SeloStatus>
  );
}
