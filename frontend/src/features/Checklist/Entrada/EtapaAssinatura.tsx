import { useState } from 'react';
import type { useOrdemServico } from '../../../hooks/useOrdemServico';
import { useTecnicoSugerido } from '../../../hooks/useTecnicoSugerido';
import { AssinaturaPad } from '../../../components/AssinaturaPad';
import { Input } from '../../../components/inputs/input';
import { Button } from '../../../components/system';
import { FILTRO } from '../../../components/inputs/masks';
import { LIM, validarNome, validarRegistro } from '../../../utils/campos_checklist';
import '../../../components/os/os-fase.css';

interface Props {
  os: ReturnType<typeof useOrdemServico>;
  /** Gera o PDF do checklist de entrada (o gerador de sempre: utils/exportPDF). */
  onExportPDF: () => void;
}

const IcBaixar = <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14" /></svg>;

/**
 * Sub-etapa 4: responsável pela entrada + assinatura DO TÉCNICO (só para o PDF; não é gravada no servidor) +
 * botão do PDF da entrada. A assinatura não bloqueia o "Concluir entrada".
 */
export function EtapaAssinatura({ os, onExportPDF }: Props) {
  const { tecnico, setTecnico, assinaturaTecnico, setAssinaturaTecnico } = os;
  const [refazendo, setRefazendo] = useState(0);        // muda a key do pad para limpar o canvas
  useTecnicoSugerido(os);                               // "Quem recebeu o veículo" já vem com quem está logado

  return (
    <section className="osf-sec" aria-labelledby="et4-titulo">
      <h2 id="et4-titulo" className="osf-card__titulo">Responsável e assinatura</h2>

      <div className="osf-grid osf-grid--2">
        <Input
          name="responsavel_entrada" type="nome" label="Responsável pela entrada" required maxLength={LIM.nome}
          value={tecnico.nome} validate={validarNome} placeholder="Quem recebeu o veículo"
          hint="Sugerido pelo usuário logado; pode trocar."
          error={tecnico.nome.trim() ? undefined : 'Obrigatório para concluir a entrada'}
          onChangeValue={(v) => setTecnico((p) => ({ ...p, nome: v }))}
        />
        <Input
          name="tec_registro" label="Registro / CREA (opcional)" placeholder="000000" value={tecnico.registro}
          maxLength={LIM.registro} filter={FILTRO.registro} validate={validarRegistro}
          onChangeValue={(v) => setTecnico((p) => ({ ...p, registro: v }))}
        />
      </div>

      <div className="osf-sec" style={{ gap: 10 }}>
        <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>Assinatura do técnico</h3>
        {assinaturaTecnico ? (
          <>
            <div className="osf-ass" data-estado="assinada"><img src={assinaturaTecnico} alt="Assinatura do técnico" /></div>
            <div>
              <Button variant="secondary" style={{ minHeight: 44 }} onClick={() => { setAssinaturaTecnico(null); setRefazendo((n) => n + 1); }}>
                Limpar e refazer
              </Button>
            </div>
          </>
        ) : (
          <>
            <AssinaturaPad key={refazendo} onChange={setAssinaturaTecnico} />
            <div className="osf-aviso" data-tom="warn" role="status">
              Sem assinatura, o PDF da entrada sai com a linha de assinatura em branco. A assinatura não é exigida para concluir a entrada.
            </div>
          </>
        )}
        <p className="osf-nota">A assinatura serve só para o PDF desta tela: ela não fica salva na OS e some se você recarregar a página.</p>
      </div>

      <div>
        <Button variant="secondary" icon={IcBaixar} onClick={onExportPDF} style={{ minHeight: 44 }}>Gerar PDF da entrada</Button>
      </div>
    </section>
  );
}
