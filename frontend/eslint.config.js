// ESLint (flat config) — Fase 0 das travas do frontend (branch chore/travas-lint).
//
// Regra com contagem ZERO de avisos em `src/` é ERRO (o CI derruba o build se alguém reintroduzir).
// As 6 regras que ainda têm ocorrências ficam como AVISO em `AINDA_AVISO`; quando a contagem
// de uma chegar a zero, tire-a da lista (ver TIMELINE.md, Fase 0).
// Só analisa `src/`; arquivos de configuração na raiz ficam de fora.
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';

const ARQUIVOS = ['src/**/*.{ts,tsx}'];

/** Rebaixa toda regra ligada ('error') para 'warn', mantendo as opções. Regras 'off' ficam 'off'. */
export const comoAviso = (rules = {}) =>
  Object.fromEntries(
    Object.entries(rules).map(([nome, cfg]) => {
      const nivel = Array.isArray(cfg) ? cfg[0] : cfg;
      if (nivel === 'off' || nivel === 0) return [nome, cfg];
      return [nome, Array.isArray(cfg) ? ['warn', ...cfg.slice(1)] : 'warn'];
    }),
  );

const base = [js.configs.recommended, ...tseslint.configs.recommended].map((cfg) => ({
  ...cfg,
  files: ARQUIVOS,
  rules: cfg.rules ?? {},
}));

const regrasBase = Object.assign({}, ...base.map((cfg) => cfg.rules));

/** Contagem em 11/12/2026: no-unused-vars 24, no-explicit-any 21, no-useless-escape 4, exhaustive-deps 3, no-unused-expressions 1, no-control-regex 1. */
const AINDA_AVISO = [
  '@typescript-eslint/no-unused-vars',
  '@typescript-eslint/no-explicit-any',
  'no-useless-escape',
  'react-hooks/exhaustive-deps',
  '@typescript-eslint/no-unused-expressions',
  'no-control-regex',
];

// ── Fronteiras entre pastas (Fase 4) ─────────────────────────────────────────
const SEM_FEATURES = {
  regex: '(^|/)features/',
  message: 'components/, hooks/ e utils/ não importam de features/: mova o que é compartilhado para fora da tela.',
};
/** Vale para código; o CSS comum às duas vistas fica no <tela>Desktop.css. */
const outraVista = (vista) => ({
  regex: `${vista}[^/]*(?<!\\.css)$`,
  message: `Não importe de um arquivo ${vista}: o que as duas vistas usam mora no <tela>Comum.`,
});
const fronteira = (files, pattern) => ({
  files,
  rules: { '@typescript-eslint/no-restricted-imports': ['error', { patterns: [pattern] }] },
});

export default [
  { ignores: ['dist/**', 'node_modules/**'] },

  ...base,

  {
    files: ARQUIVOS,
    plugins: { 'react-hooks': reactHooks },
    // O código já tem `eslint-disable-next-line react-hooks/exhaustive-deps`; sem o plugin
    // carregado, o ESLint reclamaria de "regra não encontrada" nesses comentários.
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    rules: {
      // Ordem dos hooks: quebrar isso gera o React error #300 (citado em pages/Dashboard.tsx).
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',

      // Variáveis e parâmetros sem uso. Prefixe com `_` para marcar como intencional.
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrors: 'none' },
      ],
    },
  },

  // Por último, para valer sobre as regras recomendadas: as que ainda têm ocorrências só avisam.
  {
    files: ARQUIVOS,
    rules: comoAviso(Object.fromEntries(AINDA_AVISO.filter((r) => r in regrasBase).map((r) => [r, regrasBase[r]]))),
  },

  fronteira(['src/components/**/*.{ts,tsx}', 'src/utils/**/*.{ts,tsx}'], SEM_FEATURES),
  // hooks/ ainda importa 4 TIPOS de features/; import de tipo passa, o de código não.
  fronteira(['src/hooks/**/*.{ts,tsx}'], { ...SEM_FEATURES, allowTypeImports: true }),
  fronteira(['src/features/**/*Mobile*.{ts,tsx}'], outraVista('Desktop')),
  fronteira(['src/features/**/*Desktop*.{ts,tsx}'], outraVista('Mobile')),

  // <button> cru só em components/. Os que já existiam estão em eslint-suppressions.json
  // (contagem por arquivo); um novo reprova o CI.
  {
    files: ARQUIVOS,
    ignores: ['src/components/**'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: "JSXOpeningElement[name.name='button']",
          message: 'Use o Button de components/system. Se ele não cobrir o caso, acrescente a variante lá.',
        },
      ],
    },
  },
];
