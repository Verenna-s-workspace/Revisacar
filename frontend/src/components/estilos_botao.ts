import type { CSSProperties } from 'react';
import { tokens } from '../constants';

// Estilos antigos de botão. Em botão novo, use o `Button` de components/system.

const baseBtn: CSSProperties = {
  fontFamily: tokens.fontSans,
  fontSize: '0.875rem',
  fontWeight: 600,
  letterSpacing: '0.01em',
  minHeight: 44,            // alvo de toque mínimo
  justifyContent: 'center',
  padding: '9px 20px',
  borderRadius: tokens.radius.md,
  border: 'none',
  cursor: 'pointer',
  transition: tokens.transition.base,
  whiteSpace: 'nowrap',
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
};
export const btnSolid: CSSProperties    = { ...baseBtn, background: tokens.color.surfaceHigh, color: tokens.color.textSecond, border: `1px solid ${tokens.color.border}` };
export const btnAccent: CSSProperties   = { ...baseBtn, background: tokens.color.ferrari,    color: '#fff', boxShadow: '0 1px 4px rgba(224,21,0,0.3)' };
export const btnGhost: CSSProperties    = { ...baseBtn, background: 'transparent', color: tokens.color.muted, border: `1px solid ${tokens.color.border}` };
export const btnDisabled: CSSProperties = { ...baseBtn, background: tokens.color.surfaceHigh, color: tokens.color.subtle, cursor: 'not-allowed', border: `1px solid ${tokens.color.border}` };
export const pfNote: CSSProperties = {
  fontFamily: tokens.fontSans,
  fontSize: '0.75rem',
  color: tokens.color.subtle,
};
