import type { ReactNode } from 'react';

/** Cliques que nascem nestes elementos NÃO disparam a navegação do card (selects, chips, links internos). */
const SELETOR_INTERATIVO = 'button, a, input, select, textarea, label, [role="radio"], [role="option"], [data-nao-navegar]';

interface CardProps {
  children: ReactNode;
  style?: React.CSSProperties;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
  /** Torna o card inteiro clicável (hover/toque, foco e Enter/Espaço) e leva à tela de destino. */
  onNavegar?: () => void;
  /** Nome acessível do card clicável (ex.: "Ver faturamento no Financeiro"). */
  rotulo?: string;
  /** Marca o card como alvo do destaque de chegada (ver utils/destaque.ts). */
  destaqueId?: string;
}

export function Card({ children, style, className = '', onClick, onNavegar, rotulo, destaqueId }: CardProps) {
  if (!onNavegar) {
    return (
      <div className={`dashboard-card ${className}`} style={style} onClick={onClick} data-destaque-id={destaqueId}>
        {children}
      </div>
    );
  }

  const ativar = (e: React.MouseEvent<HTMLDivElement>) => {
    const interno = (e.target as HTMLElement).closest(SELETOR_INTERATIVO);
    if (interno && e.currentTarget.contains(interno)) return;       // controle interno cuida do próprio clique
    if (window.getSelection()?.toString()) return;                  // selecionando texto ≠ clicar
    // Toque: vibração curtinha onde o aparelho suporta (Android); iOS ignora.
    try { if (window.matchMedia('(pointer: coarse)').matches) navigator.vibrate?.(8); } catch { /* sem suporte */ }
    onNavegar();
  };

  return (
    <div
      className={`dashboard-card dashboard-card--clicavel ${className}`}
      style={style}
      role="link"
      tabIndex={0}
      aria-label={rotulo}
      data-destaque-id={destaqueId}
      onClick={ativar}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onNavegar(); }
      }}
    >
      {children}
    </div>
  );
}
