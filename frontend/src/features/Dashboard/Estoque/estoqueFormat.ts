/** Quantidade pode ser fracionada (ex.: 1,5 L) — no padrão pt-BR, sem zeros sobrando. */
export function formatarQuantidade(n: number): string {
  return n.toLocaleString('pt-BR', { maximumFractionDigits: 3 });
}

