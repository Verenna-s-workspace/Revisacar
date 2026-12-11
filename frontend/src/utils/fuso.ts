/** Fuso do navegador (IANA, ex.: "America/Sao_Paulo"); `undefined` se não der para saber. */
export function fusoDoNavegador(): string | undefined {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || undefined;
  } catch {
    return undefined;
  }
}
