/**
 * Datas e horas exibidas na tela. Um formato novo nasce aqui, não dentro da tela.
 *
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

/** "2026-10-19" (ou ISO completo) → "19/10/2026". Lê o dia como escrito, sem fuso. Vazio se não houver data. */
export function dataBR(iso: string | undefined): string {
  if (!iso) return '';
  const [a, m, d] = iso.slice(0, 10).split('-');
  return a && m && d ? `${d}/${m}/${a}` : '';
}

/** "2026-10-15" (ou ISO completo) → "15/10/2026". Fora do padrão ISO, converte pelo relógio do navegador. */
export function formatarDataBR(iso?: string): string {
  if (!iso) return '';
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (m) return `${m[3]}/${m[2]}/${m[1]}`;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('pt-BR');
}

/** Instante (ISO) → "15/10/2026" no fuso do navegador. `null` se for inválido. */
export function formatarDataOS(iso: string | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('pt-BR');
}

/** Instante (ISO) → "15/10/26". Vazio se for inválido. */
export function formatarInstanteCurto(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' });
}

/** Instante (ISO) → "15 de outubro de 2026". Se não der para converter, devolve o texto como veio. */
export function formatarDataExtensa(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
  } catch {
    return iso;
  }
}

/** Instante (ISO) → "15/10/2026 14:32". Se for só a data, devolve "15/10/2026". */
export function formatarDataHora(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? dataBR(iso) : d.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}

/** Instante (ISO) → "21/10 às 10:30" (horário do navegador). Vazio se for inválido. */
export function formatarDiaMesHora(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const dia = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  const hora = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  return `${dia} às ${hora}`;
}

/** Instante (ISO) → "17/11 · 08:40". "—" se for inválido. */
export function formatarEntrada(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  const dia = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  const hora = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  return `${dia} · ${hora}`;
}

/** Instante (ISO) → "22/10 14:32" (hora de Brasília). Vazio se for inválido. */
export function formatarQuando(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('pt-BR', {
    timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
  }).replace(',', '');
}

/** Instante (ISO) → "Hoje, 14:32" ou "15 de out., 14:32". */
export function formatarDiaOuHoje(iso: string): string {
  const d = new Date(iso);
  const today = new Date();
  const isToday = d.toDateString() === today.toDateString();
  return isToday
    ? `Hoje, ${d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`
    : d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }) + ', ' +
      d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

/** "Sábado, 21 de novembro" */
export function dataPorExtenso(d: Date = new Date()): string {
  const t = d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** "Sábado, 21 de nov" */
export function dataPorExtensoCurta(d: Date = new Date()): string {
  const dia = d.toLocaleDateString('pt-BR', { weekday: 'long' });
  const mes = d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '');
  return `${dia.charAt(0).toUpperCase()}${dia.slice(1)}, ${d.getDate()} de ${mes}`;
}

/**
 * Quilometragem para exibir: 6334343 (ou "6334343", ou "6.334.343") → "6.334.343 km".
 * Vazio ou sem número → "" (quem precisar de um traço põe `|| '—'`).
 */
export function formatKmComUnidade(km: number | string | null | undefined): string {
  if (km === null || km === undefined) return '';
  if (typeof km === 'number') return Number.isFinite(km) ? `${km.toLocaleString('pt-BR')} km` : '';
  const digitos = km.replace(/\D/g, '');
  return digitos ? `${Number(digitos).toLocaleString('pt-BR')} km` : '';
}

// ── Moeda ─────────────────────────────────────────────────────────────────────

/** 1234.5 → "R$ 1.234,50". */
export const formatBRL = (v: number) =>
  'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** 1234.5 → "1.234,50" (sem o "R$", para quando o símbolo vem escrito ao lado). */
export function formatPreco(preco: number): string {
  return preco.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** 20000 → "R$ 20.000" (sem centavos quando o valor é inteiro); 20000.5 → "R$ 20.000,50". Para a meta mensal. */
export function formatBRLMeta(meta: number): string {
  return meta.toLocaleString('pt-BR', {
    style: 'currency', currency: 'BRL',
    minimumFractionDigits: Number.isInteger(meta) ? 0 : 2, maximumFractionDigits: 2,
  });
}

/** 1234.5 → "R$ 1.235" (arredonda para reais inteiros). Para cartões estreitos. */
export const formatBRLInteiro = (n: number) =>
  n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
