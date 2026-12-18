import { forwardRef } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import './system.css';

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'aria-label'> {
  /** Nome acessível: obrigatório, o botão não tem texto. */
  'aria-label': string;
  /** O ícone (SVG). */
  icon: ReactNode;
  /** ghost = sem fundo nem borda (padrão) · bordered = caixa com borda e sombra leve. */
  variant?: 'ghost' | 'bordered';
  /** sm = 32 · md = 36 (padrão, desktop) · lg = 44 (celular e toque). */
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Botão quadrado só com ícone (voltar, ações da barra superior, fechar, editar…).
 * Raio 6 · ícone 20 (22 no lg). Cor e detalhes de cada tela ficam em `className`, por cima.
 * Se houver texto, é um `Button`; se for card ou linha clicável, não é nenhum dos dois.
 */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { icon, variant = 'ghost', size = 'md', className = '', type = 'button', ...rest },
  ref,
) {
  const cls = [
    'sys-icon-btn',
    variant === 'bordered' ? 'sys-icon-btn--bordered' : '',
    size === 'sm' ? 'sys-icon-btn--sm' : size === 'lg' ? 'sys-icon-btn--lg' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <button ref={ref} type={type} className={cls} {...rest}>
      {icon}
    </button>
  );
});
