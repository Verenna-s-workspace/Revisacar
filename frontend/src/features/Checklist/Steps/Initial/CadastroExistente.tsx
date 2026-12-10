import { tokens } from '../../../../constants';

// ── Aviso depois de salvar ────────────────────────────────────────────────────

export interface CadastroInfo { clienteCriado: boolean; veiculoCriado: boolean; avisos: string[] }

export function AvisoCadastro({ info, onFechar, px }: { info: CadastroInfo | null; onFechar: () => void; px: number }) {
  if (!info) return null;
  const criados = [info.clienteCriado && 'cliente', info.veiculoCriado && 'veículo'].filter(Boolean) as string[];
  if (!criados.length && !info.avisos.length) return null;
  return (
    <div role="status" style={{
      display: 'flex', alignItems: 'flex-start', gap: 12, padding: `10px ${px}px`,
      background: info.avisos.length ? tokens.color.warnBg : tokens.color.okBg,
      borderBottom: `1px solid ${info.avisos.length ? tokens.color.warnBorder : tokens.color.okBorder}`,
      fontFamily: tokens.fontSans, fontSize: '0.8125rem', color: tokens.color.text,
    }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
        {criados.length > 0 && <span>{criados.length === 2 ? 'Cliente e veículo cadastrados' : `${criados[0] === 'cliente' ? 'Cliente cadastrado' : 'Veículo cadastrado'}`} automaticamente. Você pode completar os dados nas telas Clientes e Veículos.</span>}
        {info.avisos.map((a) => <span key={a}>{a}</span>)}
      </div>
      <button type="button" onClick={onFechar} aria-label="Fechar aviso"
        style={{ minWidth: 44, minHeight: 44, margin: '-10px -10px -10px 0', background: 'transparent', border: 'none', cursor: 'pointer', color: tokens.color.muted, fontSize: '1.125rem' }}>
        ×
      </button>
    </div>
  );
}
