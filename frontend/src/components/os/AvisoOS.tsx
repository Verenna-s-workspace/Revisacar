import type { ReactNode } from 'react';
import './os-fase.css';

/** Aviso dentro da página (persistente). Erro usa role=alert; os demais, status. */
export function AvisoOS({ tom = 'info', children }: { tom?: 'info' | 'ok' | 'warn' | 'crit'; children: ReactNode }) {
  return <div className="osf-aviso" data-tom={tom} role={tom === 'crit' ? 'alert' : 'status'}>{children}</div>;
}
