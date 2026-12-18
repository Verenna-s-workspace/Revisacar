import { forwardRef } from 'react';
import type { ButtonHTMLAttributes } from 'react';
import './system.css';

export type AreaClicavelProps = ButtonHTMLAttributes<HTMLButtonElement>;

/**
 * Região inteira clicável (cartão, linha de lista, célula de calendário, item de menu lateral).
 * Só entrega o que todas têm em comum: `<button type="button">` sem aparência de botão (sem borda, fundo,
 * fonte própria), texto à esquerda, foco visível. O layout, o fundo e o hover são da tela, via `className`.
 * Se tem rótulo de ação e cara de botão, é `Button`; se só tem ícone, é `IconButton`.
 */
export const AreaClicavel = forwardRef<HTMLButtonElement, AreaClicavelProps>(function AreaClicavel(
  { className = '', type = 'button', ...rest },
  ref,
) {
  return <button ref={ref} type={type} className={`sys-area${className ? ` ${className}` : ''}`} {...rest} />;
});
