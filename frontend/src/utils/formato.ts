/**
 * Formatos de data para uma string ISO ("2026-11-05"; um horário depois do dia
 * não atrapalha, só entra no último pedaço):
 * - `completa`: "05/11/2026"
 * - `curta`: "05/11/26"
 * - `dia-mes`: "05/11"
 */
export type FormatoData = 'completa' | 'curta' | 'dia-mes';

export function formatarData(iso: string, formato: FormatoData): string {
  const [ano, mes, dia] = iso.split('-');
  if (formato === 'dia-mes') return `${dia}/${mes}`;
  if (formato === 'curta') return `${dia}/${mes}/${ano.slice(2)}`;
  return `${dia}/${mes}/${ano}`;
}
