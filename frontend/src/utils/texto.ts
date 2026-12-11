/** Minúsculas, sem acento e sem espaços nas pontas, para comparar/buscar texto ("ola" acha "Olá"). `null`/`undefined` viram "". */
export function semAcento(s: string | null | undefined): string {
  return (s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}
