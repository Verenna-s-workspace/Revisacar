import { ROTULO_STATUS_ORCAMENTO } from '../../utils/orcamento_utils';
import { dataBR, formatBRL } from '../../utils/formato';
import type { Orcamento, StatusOrcamento } from '../../types/orcamento';
import './orcamento.css';

import { AreaClicavel } from '../../components/system';
const TOM: Record<StatusOrcamento, 'ok' | 'warn' | 'crit' | undefined> = {
  rascunho: undefined, enviado: 'warn', aprovado: 'ok', recusado: 'crit', substituido: undefined,
};

export function SeloStatusOrcamento({ status, vencido }: { status: StatusOrcamento; vencido?: boolean }) {
  return <span className="osf-selo" data-tom={vencido ? 'crit' : TOM[status]}>{vencido ? 'Vencido' : ROTULO_STATUS_ORCAMENTO[status]}</span>;
}

interface Props {
  versoes: Orcamento[];
  selecionadaId: string | null;
  onSelecionar: (id: string) => void;
}

/** Histórico: uma linha por versão; tocar mostra a versão (somente leitura, exceto o rascunho). */
export function VersoesLista({ versoes, selecionadaId, onSelecionar }: Props) {
  if (versoes.length < 2) return null;
  return (
    <div className="orc-vers">
      <h3 className="orc-vers__t">Versões</h3>
      {versoes.map((v) => (
        <AreaClicavel key={v.id} className="orc-vers__b" onClick={() => onSelecionar(v.id)} aria-current={v.id === selecionadaId ? 'true' : undefined}>
          <span className="orc-vers__v">v{v.versao}</span>
          <SeloStatusOrcamento status={v.status} vencido={v.vencido} />
          <span className="orc-vers__tot">{formatBRL(v.total)}</span>
          <span className="orc-vers__d">{dataBR(v.createdAt)}</span>
        </AreaClicavel>
      ))}
    </div>
  );
}
