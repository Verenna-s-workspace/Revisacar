# Guia para IAs (e pessoas) que mexem no RevisaCar

## Antes de criar um componente
Procure em [`frontend/src/components/README.md`](frontend/src/components/README.md).

## Fronteiras (o lint reprova)
- `components/`, `hooks/` e `utils/` não importam de `features/`.
- Arquivo `*Mobile` não importa de `*Desktop`, nem o contrário: o que os dois usam mora no `<tela>Comum`.
- `<button>` cru só dentro de `components/`. Use o `Button`; se ele não cobrir o caso, acrescente a variante.
  Os botões antigos estão em `frontend/eslint-suppressions.json`. Ao remover ou mover um deles,
  rode `npm run lint:suppressions` e inclua o arquivo no commit.

## Desktop e mobile
Corte em 980 px. O padrão é `<Tela>Page` + `<Tela>Desktop` + `<Tela>Mobile`, com `<tela>Comum.ts(x)`,
`<tela>Desktop.css` e `<tela>Mobile.css`. Um componente único só quando a diferença cabe em CSS.

## Trabalho
- Um PR por assunto, a partir de `origin/main`. Abra o PR em rascunho assim que terminar.
- Antes de mexer num arquivo, confira os PRs abertos que o tocam.
- `git mv` para mover; no `git add`, sempre os caminhos (nunca `.` nem `-A`).
- Em `frontend/`: `npx tsc --noEmit`, `npm run lint`, `npm run knip`, `npm run build`.
- Registre no `TIMELINE.md` o que foi e o que não foi validado.
