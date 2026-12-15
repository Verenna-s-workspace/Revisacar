import { tokens } from '../../../constants';

interface SectionIconProps { id: string; size?: number; }

export function SectionIcon({ id, size = 16 }: SectionIconProps) {
  const s = size;
  const stroke = tokens.color.muted;
  const sw = 1.4;

  const icons: Record<string, JSX.Element> = {
    motor: (
      <svg width={s} height={s} viewBox="0 0 16 16" fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round">
        <rect x="2" y="5" width="12" height="7" rx="1.5"/>
        <path d="M5 5V3M11 5V3"/><path d="M2 8.5H0M16 8.5H14"/><circle cx="8" cy="8.5" r="1.8"/>
      </svg>
    ),
    freios: (
      <svg width={s} height={s} viewBox="0 0 16 16" fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round">
        <circle cx="8" cy="8" r="6"/><circle cx="8" cy="8" r="2.5"/>
        <line x1="8" y1="2" x2="8" y2="5.5"/><line x1="8" y1="10.5" x2="8" y2="14"/>
        <line x1="2" y1="8" x2="5.5" y2="8"/><line x1="10.5" y1="8" x2="14" y2="8"/>
      </svg>
    ),
    suspensao: (
      <svg width={s} height={s} viewBox="0 0 16 16" fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round">
        <line x1="4" y1="2" x2="4" y2="14"/><line x1="12" y1="2" x2="12" y2="14"/>
        <path d="M4 5h4a2 2 0 0 1 0 4H4"/><circle cx="4" cy="13" r="1.5"/><circle cx="12" cy="13" r="1.5"/>
      </svg>
    ),
    eletrica: (
      <svg width={s} height={s} viewBox="0 0 16 16" fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
        <polygon points="9,2 3,9 7.5,9 7,14 13,7 8.5,7"/>
      </svg>
    ),
    transmissao: (
      <svg width={s} height={s} viewBox="0 0 16 16" fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round">
        <circle cx="3.5" cy="5" r="2"/><circle cx="12.5" cy="5" r="2"/>
        <circle cx="8" cy="12" r="2"/>
        <line x1="5.5" y1="5" x2="10.5" y2="5"/>
        <line x1="4" y1="6.8" x2="7" y2="10.2"/>
        <line x1="12" y1="6.8" x2="9" y2="10.2"/>
      </svg>
    ),
    pneus: (
      <svg width={s} height={s} viewBox="0 0 16 16" fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round">
        <circle cx="8" cy="8" r="6.5"/><circle cx="8" cy="8" r="3"/>
        <line x1="8" y1="1.5" x2="8" y2="5"/><line x1="8" y1="11" x2="8" y2="14.5"/>
        <line x1="1.5" y1="8" x2="5" y2="8"/><line x1="11" y1="8" x2="14.5" y2="8"/>
      </svg>
    ),
    carroceria: (
      <svg width={s} height={s} viewBox="0 0 16 16" fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
        <path d="M1 11V8l2.5-4h9L15 8v3H1z"/>
        <circle cx="4" cy="11" r="1.8"/><circle cx="12" cy="11" r="1.8"/>
        <path d="M4 8h8"/>
      </svg>
    ),
    interior: (
      <svg width={s} height={s} viewBox="0 0 16 16" fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 14V8a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v6"/>
        <path d="M1 14h14"/><path d="M5 6V4a3 3 0 0 1 6 0v2"/>
        <line x1="8" y1="9" x2="8" y2="12"/>
      </svg>
    ),
  };

  return icons[id] ?? (
    <svg width={s} height={s} viewBox="0 0 16 16" fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round">
      <circle cx="8" cy="8" r="6"/><line x1="8" y1="5" x2="8" y2="9"/><circle cx="8" cy="11.5" r="0.75" fill={stroke} stroke="none"/>
    </svg>
  );
}
