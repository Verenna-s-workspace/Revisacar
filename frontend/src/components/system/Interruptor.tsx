import { forwardRef } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import './system.css';

export interface InterruptorProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange' | 'role' | 'aria-checked'> {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** md = 44 × 26 (padrão) · sm = 32 × 18 (listas e tabelas). */
  size?: 'md' | 'sm';
  /** Texto visível ao lado do interruptor; clicar nele também liga/desliga. */
  children?: ReactNode;
}

/**
 * Liga/desliga (`role="switch"`). Use `aria-label` quando não houver texto visível.
 * A área de toque tem 44 px de altura mesmo no `sm`.
 */
export const Interruptor = forwardRef<HTMLButtonElement, InterruptorProps>(function Interruptor(
  { checked, onChange, size = 'md', className = '', children, type = 'button', ...rest },
  ref,
) {
  const cls = ['sys-switch', size === 'sm' ? 'sys-switch--sm' : '', children ? 'sys-switch--rotulo' : '', className]
    .filter(Boolean)
    .join(' ');
  return (
    <button ref={ref} type={type} role="switch" aria-checked={checked} className={cls} onClick={() => onChange(!checked)} {...rest}>
      <span className="sys-switch__trilho" aria-hidden="true">
        <span className="sys-switch__bola" />
      </span>
      {children}
    </button>
  );
});
