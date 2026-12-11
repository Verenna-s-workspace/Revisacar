import { useState } from 'react';
import type { ReactNode } from 'react';
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { tokens } from '../../constants';
import { ROTULO_STATUS } from '../../utils/ordem_status';
import { usePrivacidade } from '../../context/PrivacidadeContext';
import { Valor, MASCARA_PERCENTUAL } from '../../components/Privacidade';

// ── Skeleton ──────────────────────────────────────────────────────────────────

interface SkelProps { w?: string | number; h?: number; r?: number; }
export function Skeleton({ w = '100%', h = 16, r = 6 }: SkelProps) {
  return (
    <div
      className="skeleton"
      style={{ width: w, height: h, borderRadius: r, flexShrink: 0 }}
    />
  );
}

// ── Card ──────────────────────────────────────────────────────────────────────

/** Cliques que nascem nestes elementos NÃO disparam a navegação do card (selects, chips, links internos). */
const SELETOR_INTERATIVO = 'button, a, input, select, textarea, label, [role="radio"], [role="option"], [data-nao-navegar]';

interface CardProps {
  children: ReactNode;
  style?: React.CSSProperties;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
  /** Torna o card inteiro clicável (hover/toque, foco e Enter/Espaço) e leva à tela de destino. */
  onNavegar?: () => void;
  /** Nome acessível do card clicável (ex.: "Ver faturamento no Financeiro"). */
  rotulo?: string;
  /** Marca o card como alvo do destaque de chegada (ver utils/destaque.ts). */
  destaqueId?: string;
}

export function Card({ children, style, className = '', onClick, onNavegar, rotulo, destaqueId }: CardProps) {
  if (!onNavegar) {
    return (
      <div className={`dashboard-card ${className}`} style={style} onClick={onClick} data-destaque-id={destaqueId}>
        {children}
      </div>
    );
  }

  const ativar = (e: React.MouseEvent<HTMLDivElement>) => {
    const interno = (e.target as HTMLElement).closest(SELETOR_INTERATIVO);
    if (interno && e.currentTarget.contains(interno)) return;       // controle interno cuida do próprio clique
    if (window.getSelection()?.toString()) return;                  // selecionando texto ≠ clicar
    // Toque: vibração curtinha onde o aparelho suporta (Android); iOS ignora.
    try { if (window.matchMedia('(pointer: coarse)').matches) navigator.vibrate?.(8); } catch { /* sem suporte */ }
    onNavegar();
  };

  return (
    <div
      className={`dashboard-card dashboard-card--clicavel ${className}`}
      style={style}
      role="link"
      tabIndex={0}
      aria-label={rotulo}
      data-destaque-id={destaqueId}
      onClick={ativar}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onNavegar(); }
      }}
    >
      {children}
    </div>
  );
}

// ── StatusBadge ───────────────────────────────────────────────────────────────

const STATUS_MAP: Record<string, { l: string; cls: string }> = {
  rascunho:           { l: ROTULO_STATUS.rascunho,          cls: 'status-badge--rascunho' },
  em_orcamento:       { l: ROTULO_STATUS.em_orcamento,      cls: 'status-badge--rascunho' },
  pendente_aprovacao: { l: ROTULO_STATUS.pendente_aprovacao, cls: 'status-badge--aguardando' },
  aprovada:           { l: ROTULO_STATUS.aprovada,          cls: 'status-badge--finalizada' },
  em_execucao:        { l: ROTULO_STATUS.em_execucao,       cls: 'status-badge--rascunho' },
  aguardando:         { l: ROTULO_STATUS.aguardando,        cls: 'status-badge--aguardando' },
  finalizada:         { l: ROTULO_STATUS.finalizada,        cls: 'status-badge--finalizada' },
  recusada:           { l: ROTULO_STATUS.recusada,          cls: 'status-badge--recusada' },
};

/** Tom do selo dos modais (ModalBadge) para cada status de OS; status desconhecido fica neutro. */
export const OS_STATUS_TOM: Record<string, 'info' | 'attention' | 'error' | 'success'> = {
  rascunho: 'info',
  em_orcamento: 'info',
  pendente_aprovacao: 'attention',
  aprovada: 'success',
  em_execucao: 'info',
  aguardando: 'attention',
  finalizada: 'success',
  recusada: 'error',
};

/** Rótulo de um status de OS (o mesmo do StatusBadge). */
export function rotuloStatusOS(status: string): string {
  return (STATUS_MAP[status] ?? STATUS_MAP.rascunho).l;
}

export function StatusBadge({ status }: { status: string }) {
  const s = STATUS_MAP[status] ?? STATUS_MAP.rascunho;
  return <span className={`status-badge ${s.cls}`}>{s.l}</span>;
}

// ── Donut ─────────────────────────────────────────────────────────────────────

function Donut({ pct, oculto = false }: { pct: number; oculto?: boolean }) {
  const r = 38;
  const c = 2 * Math.PI * r;
  const d = Math.min(pct / 100, 1) * c;
  return (
    <svg width="96" height="96" viewBox="0 0 96 96" className={`privacidade-blur-suave${oculto ? ' privacidade-blur' : ''}`} aria-hidden={oculto || undefined}>
      <circle cx="48" cy="48" r={r} fill="none" stroke="var(--color-surface-high)" strokeWidth="9" />
      <circle
        cx="48" cy="48" r={r} fill="none"
        stroke="#CC1400" strokeWidth="9"
        strokeDasharray={`${d} ${c - d}`}
        strokeDashoffset={c / 4}
        strokeLinecap="round"
        style={{ transition: 'stroke-dasharray 1.4s ease' }}
      />
      <text
        x="48" y="53" textAnchor="middle"
        fontSize="16" fontWeight="800"
        fontFamily="DM Sans,sans-serif" fill="var(--color-text)"
      >
        {pct}%
      </text>
    </svg>
  );
}

// ── ProgressBar ───────────────────────────────────────────────────────────────

export function ProgressBar({ pct, color = '#CC1400', monetario = false }: { pct: number; color?: string; monetario?: boolean }) {
  const { oculto } = usePrivacidade();
  // Barra de valor financeiro: com a máscara ligada a trilha fica e o preenchimento zera (a largura entregaria o %).
  const largura = monetario && oculto ? 0 : Math.min(100, pct);
  return (
    <div className="dashboard-progress-bar">
      <div
        className="dashboard-progress-bar__fill"
        style={{ width: `${largura}%`, background: color }}
      />
    </div>
  );
}

// ── Sparkline ─────────────────────────────────────────────────────────────────

function Sparkline({ data, oculto = false }: { data: number[]; oculto?: boolean }) {
  const chartData = data.map((value, index) => ({ index, value }));
  const maxValue = Math.max(...data, 1);

  return (
    // Encolhe antes do valor: num cartão estreito o "R$" quebrava de linha.
    <div
      className={`privacidade-blur-suave${oculto ? ' privacidade-blur' : ''}`}
      style={{ flex: '0 1 96px', height: 40, minWidth: 56 }}
      aria-hidden={oculto || undefined}
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
          <XAxis dataKey="index" hide />
          <YAxis hide domain={[0, maxValue]} />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#CC1400"
            strokeWidth={2}
            fill="rgba(204,20,0,0.14)"
            dot={false}
            activeDot={{ r: 4, fill: '#CC1400', stroke: 'white', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// ── HeatmapRow ────────────────────────────────────────────────────────────────

export function HeatmapRow({ heatmap }: { heatmap: number[] }) {
  const max = Math.max(...heatmap, 1);
  return (
    <div className="dashboard-heatmap-row">
      {heatmap.slice(0, 7).map((v, i) => {
        const ratio = v / max;
        const alpha = ratio < 0.01 ? 0.08 : 0.12 + ratio * 0.88;
        return (
          <div
            key={i}
            className="dashboard-heatmap-row__cell"
            style={{ background: `rgba(204,20,0,${alpha})` }}
          />
        );
      })}
    </div>
  );
}

// ── KpiCard ───────────────────────────────────────────────────────────────────

interface KpiCardProps {
  icon: JSX.Element;
  title: string;
  value: string;
  /** null quando não há período anterior com dados — a comparação some da UI. */
  pct: number | null;
  spark: number[];
  loading: boolean;
  /** Texto ao lado do %. Default mantém o comportamento atual (Visão Geral = mensal). */
  comparisonLabel?: string;
  /** É valor em R$: some no Modo Privacidade (valor, variação % e mini-gráfico). */
  monetario?: boolean;
  /** Card inteiro leva a outra tela (hover, foco, toque). */
  onNavegar?: () => void;
  rotulo?: string;
  /** Alvo do destaque de chegada (ver utils/destaque.ts). */
  destaqueId?: string;
}

export function KpiCard({ icon, title, value, pct, spark, loading, comparisonLabel = 'vs. mês anterior', monetario = false, onNavegar, rotulo, destaqueId }: KpiCardProps) {
  const { oculto } = usePrivacidade();
  const mascarar = monetario && oculto;
  const pos = pct !== null && pct >= 0;
  return (
    <Card style={{ padding: '18px 20px', flex: 1, minWidth: 0 }} onNavegar={onNavegar} rotulo={rotulo} destaqueId={destaqueId}>
      {/* Mini-gráfico alinhado embaixo, ao lado do valor: no topo ele passava por
          cima do título quando o cartão estreitava (notebook de 1024px). */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 8 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: '#CC1400', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', flexShrink: 0 }}>
              {icon}
            </div>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: tokens.color.muted }}>
              {title}
            </span>
          </div>
          {loading ? (
            <>
              <Skeleton w={120} h={30} r={6} />
              <div style={{ marginTop: 8 }}><Skeleton w={90} h={14} r={4} /></div>
            </>
          ) : (
            <>
              <div style={{ fontSize: 'clamp(1.35rem, 6.2vw, 1.65rem)', fontWeight: 800, color: tokens.color.text, letterSpacing: '-0.02em', lineHeight: 1, whiteSpace: 'nowrap' }}>
                {monetario ? <Valor texto={value} /> : value}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 6, minHeight: 17 }}>
                {pct === null ? (
                  <span style={{ fontSize: '0.75rem', color: tokens.color.muted }}>sem comparação disponível</span>
                ) : (
                  <>
                    {/* Cor e seta também denunciam subiu/caiu: com a máscara ligada ficam neutras. */}
                    <span style={{ fontSize: '0.78rem', fontWeight: 600, color: mascarar ? tokens.color.muted : pos ? tokens.color.ok : tokens.color.crit }}>
                      {monetario
                        ? <Valor texto={`${pos ? '↑' : '↓'} ${Math.abs(pct).toFixed(1)}%`} mascara={MASCARA_PERCENTUAL} />
                        : `${pos ? '↑' : '↓'} ${Math.abs(pct).toFixed(1)}%`}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: tokens.color.muted }}>{comparisonLabel}</span>
                  </>
                )}
              </div>
            </>
          )}
        </div>
        <Sparkline data={spark} oculto={mascarar} />
      </div>
    </Card>
  );
}

// ── MetaCard ──────────────────────────────────────────────────────────────────

import { Icons } from '../../components/icons/Icons';
import { formatBRL } from '../../utils/dashboard';

interface MetaCardProps {
  /** null = a oficina ainda não definiu a meta. */
  meta: number | null;
  /** Faturamento do mês até agora. */
  alcancado: number;
  /** Pode definir/alterar a meta (configuracoes.editar). */
  editavel: boolean;
  /** Salva a meta (null remove). Deve lançar Error com a mensagem se falhar. */
  onSalvar: (valor: number | null) => Promise<void>;
  loading: boolean;
}

export function MetaCard({ meta, alcancado, editavel, onSalvar, loading }: MetaCardProps) {
  const { oculto } = usePrivacidade();
  const [editando, setEditando] = useState(false);
  const [texto, setTexto] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const pct = meta && meta > 0 ? Math.min(100, Math.round((alcancado / meta) * 100)) : 0;

  const abrirEdicao = () => {
    setTexto(meta !== null ? String(meta).replace('.', ',') : '');
    setErro(null);
    setEditando(true);
  };

  const salvar = async (valor: number | null) => {
    setSalvando(true);
    setErro(null);
    try {
      await onSalvar(valor);
      setEditando(false);
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível salvar a meta mensal. Confira o valor informado e tente de novo.');
    } finally {
      setSalvando(false);
    }
  };

  const confirmar = () => {
    const numero = Number(texto.trim().replace(/\./g, '').replace(',', '.'));
    if (texto.trim() === '' || !Number.isFinite(numero) || numero < 0) {
      setErro('Informe um valor válido (ex.: 20000 ou 20.000,00).');
      return;
    }
    salvar(numero);
  };

  const botao: React.CSSProperties = {
    border: 'none', background: 'transparent', color: '#CC1400', fontSize: '0.75rem',
    fontWeight: 700, cursor: 'pointer', padding: 0,
  };

  return (
    <Card style={{ padding: '18px 20px', flex: 1, minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
        <div style={{ width: 38, height: 38, borderRadius: 10, background: '#CC1400', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', flexShrink: 0 }}>
          {Icons.target}
        </div>
        <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: tokens.color.muted }}>
          META MENSAL
        </span>
      </div>
      {loading ? <Skeleton h={80} /> : editando ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <label style={{ fontSize: '0.75rem', color: tokens.color.muted }} htmlFor="meta-mensal-input">Meta de faturamento do mês (R$)</label>
          <input
            id="meta-mensal-input"
            autoFocus
            inputMode="decimal"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') confirmar(); if (e.key === 'Escape') setEditando(false); }}
            disabled={salvando}
            style={{ padding: '8px 10px', borderRadius: 8, border: `1px solid ${tokens.color.border}`, fontSize: '0.9rem', width: '100%', boxSizing: 'border-box' }}
          />
          {erro && <div style={{ fontSize: '0.75rem', color: tokens.color.crit }}>{erro}</div>}
          <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            <button style={botao} onClick={confirmar} disabled={salvando}>{salvando ? 'Salvando…' : 'Salvar'}</button>
            <button style={{ ...botao, color: tokens.color.muted }} onClick={() => setEditando(false)} disabled={salvando}>Cancelar</button>
            {meta !== null && (
              <button style={{ ...botao, color: tokens.color.muted, marginLeft: 'auto' }} onClick={() => salvar(null)} disabled={salvando}>Remover meta</button>
            )}
          </div>
        </div>
      ) : meta === null ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ fontSize: '0.84rem', fontWeight: 600, color: tokens.color.text }}>Meta não definida</div>
          <div style={{ fontSize: '0.75rem', color: tokens.color.muted }}>
            Faturado no mês: <strong style={{ color: tokens.color.text }}><Valor texto={formatBRL(alcancado)} /></strong>
          </div>
          {editavel
            ? <button style={{ ...botao, textAlign: 'left' }} onClick={abrirEdicao}>Definir meta</button>
            : <div style={{ fontSize: '0.75rem', color: tokens.color.muted }}>Peça ao dono para definir a meta.</div>}
        </div>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <div>
            <div style={{ fontSize: '0.75rem', color: tokens.color.muted, display: 'flex', alignItems: 'center', gap: 8 }}>
              Meta {editavel && <button className="visao-geral__link" style={botao} onClick={abrirEdicao} aria-label="Editar meta mensal">Editar</button>}
            </div>
            <div style={{ fontSize: '0.92rem', fontWeight: 700, color: tokens.color.text }}><Valor texto={formatBRL(meta)} /></div>
            <div style={{ fontSize: '0.75rem', color: tokens.color.muted, marginTop: 8 }}>Alcançado</div>
            <div style={{ fontSize: '0.92rem', fontWeight: 700, color: tokens.color.text }}><Valor texto={formatBRL(alcancado)} /></div>
          </div>
          <Donut pct={pct} oculto={oculto} />
        </div>
      )}
    </Card>
  );
}
