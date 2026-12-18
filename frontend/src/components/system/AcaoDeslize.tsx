import { forwardRef } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import './system.css';

export interface AcaoDeslizeProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Ícone acima do rótulo. */
  icon: ReactNode;
  /** Rótulo curto (Editar, Excluir…). */
  label: string;
  /** neutro (padrão) · ok (verde, ex.: marcar como pago) · perigo (vermelho, ex.: excluir). */
  tom?: 'neutro' | 'ok' | 'perigo';
}

/**
 * Ação que aparece atrás de uma linha ao deslizar para a esquerda (celular).
 * Ocupa a altura toda da linha, ícone sobre o rótulo; várias dividem a largura por igual.
 * Vai dentro de `.rc-acoes` (styles/comum.css), que posiciona o grupo.
 */
export const AcaoDeslize = forwardRef<HTMLButtonElement, AcaoDeslizeProps>(function AcaoDeslize(
  { icon, label, tom = 'neutro', className = '', type = 'button', ...rest },
  ref,
) {
  const cls = ['sys-acao-deslize', tom !== 'neutro' ? `sys-acao-deslize--${tom}` : '', className].filter(Boolean).join(' ');
  return (
    <button ref={ref} type={type} className={cls} {...rest}>
      {icon}
      {label}
    </button>
  );
});
