// ── Design Tokens ─────────────────────────────────────────────────────────────

export const tokens = {
  fontMono:    "var(--font-mono)",
  fontSans:    "var(--font-sans)",
  fontDisplay: "var(--font-display)",
  fontLogo:    "var(--font-logo)",

  color: {
    // Brand red
    ferrari:     'var(--color-ferrari)',
    ferrariDark: 'var(--color-ferrari-dark)',
    ferrariDeep: 'var(--color-ferrari-deep)',
    ferrariGlow: 'var(--color-ferrari-glow)',
    ferrariMid:  'var(--color-ferrari-mid)',

    // Backgrounds — warm light
    bg:          'var(--color-bg)',
    bgAlt:       'var(--color-bg-alt)',
    surface:     'var(--color-surface)',
    surfaceHigh: 'var(--color-surface-high)',
    card:        'var(--color-card)',

    // Borders
    border:      'var(--color-border)',
    borderMd:    'var(--color-border-md)',
    borderHigh:  'var(--color-border-high)',

    // Text
    text:        'var(--color-text)',
    textSecond:  'var(--color-text-second)',
    muted:       'var(--color-muted)',
    subtle:      'var(--color-subtle)',
    ghost:       'var(--color-ghost)',

    // Status
    ok:          'var(--color-ok)',
    okBg:        'var(--color-ok-bg)',
    okBorder:    'var(--color-ok-border)',
    warn:        'var(--color-warn)',
    warnBg:      'var(--color-warn-bg)',
    warnBorder:  'var(--color-warn-border)',
    crit:        'var(--color-crit)',
    critBg:      'var(--color-crit-bg)',
    critBorder:  'var(--color-crit-border)',
    na:          'var(--color-na)',
    naBg:        'var(--color-na-bg)',
    naBorder:    'var(--color-na-border)',

    // Accent
    accent:      'var(--color-accent)',
    accentHover: 'var(--color-accent-hover)',
    accentDim:   'var(--color-accent-dim)',
  },

  // Status da OS (ids do código). Valores em styles/tokens.css.
  status: {
    os: {
      em_orcamento: { dot: 'var(--os-status-em_orcamento-dot)', bg: 'var(--os-status-em_orcamento-bg)', border: 'var(--os-status-em_orcamento-border)', text: 'var(--os-status-em_orcamento-text)' },
      pendente_aprovacao: { dot: 'var(--os-status-pendente_aprovacao-dot)', bg: 'var(--os-status-pendente_aprovacao-bg)', border: 'var(--os-status-pendente_aprovacao-border)', text: 'var(--os-status-pendente_aprovacao-text)' },
      aprovada: { dot: 'var(--os-status-aprovada-dot)', bg: 'var(--os-status-aprovada-bg)', border: 'var(--os-status-aprovada-border)', text: 'var(--os-status-aprovada-text)' },
      em_execucao: { dot: 'var(--os-status-em_execucao-dot)', bg: 'var(--os-status-em_execucao-bg)', border: 'var(--os-status-em_execucao-border)', text: 'var(--os-status-em_execucao-text)' },
      aguardando: { dot: 'var(--os-status-aguardando-dot)', bg: 'var(--os-status-aguardando-bg)', border: 'var(--os-status-aguardando-border)', text: 'var(--os-status-aguardando-text)' },
      finalizada: { dot: 'var(--os-status-finalizada-dot)', bg: 'var(--os-status-finalizada-bg)', border: 'var(--os-status-finalizada-border)', text: 'var(--os-status-finalizada-text)' },
      recusada: { dot: 'var(--os-status-recusada-dot)', bg: 'var(--os-status-recusada-bg)', border: 'var(--os-status-recusada-border)', text: 'var(--os-status-recusada-text)' },
      cancelada:          { dot: 'var(--os-status-cancelada-dot)' },
    },
  },

  radius: {
    sm:   'var(--radius-sm)',
    md:   'var(--radius-md)',
    lg:   'var(--radius-lg)',
    xl:   'var(--radius-xl)',
    full: 'var(--radius-full)',
  },

  shadow: {
    xs:     'var(--shadow-xs)',
    sm:     'var(--shadow-sm)',
    md:     'var(--shadow-md)',
    lg:     'var(--shadow-lg)',
    ferrari:'var(--shadow-ferrari)',
    inset:  'var(--shadow-inset)',
  },

  transition: {
    fast:   'var(--transition-fast)',
    base:   'var(--transition-base)',
    spring: 'var(--transition-spring)',
    smooth: 'var(--transition-smooth)',
  },
} as const;
