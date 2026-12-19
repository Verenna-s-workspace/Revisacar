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
