import { useState } from 'react';
import { Textarea } from '../../components/inputs/textarea';
import { Button, Modal, ModalBody, ModalFooter, ModalHeader, ModalNotice, ModalSection } from '../../components/system';
import { Icons } from '../../components/icons/Icons';
import { textoFalta } from '../../utils/execucao_os';
import type { FaltaAoConcluir } from '../../types/fechamento';

interface Props {
  ocupado: boolean;
  /** Resposta 409 `estoque_insuficiente`: nada foi alterado, a pessoa decide se conclui mesmo assim. */
  faltas: FaltaAoConcluir[] | null;
  erro: string | null;
  onFechar: () => void;
  onConfirmar: (observacao: string, ignorarFaltas: boolean) => void;
}

/** Concluir o serviço: encerra a execução e baixa do estoque as peças reservadas. */
export function ModalConcluir({ ocupado, faltas, erro, onFechar, onConfirmar }: Props) {
  const [obs, setObs] = useState('');
  return (
    <Modal size="md" onClose={() => { if (!ocupado) onFechar(); }} closeOnBackdrop={!ocupado}>
      <ModalHeader icon={Icons.check} title="Concluir serviço" description="Encerra a execução e dá baixa nas peças reservadas." />
      <ModalBody>
        <ModalNotice tone="attention">
          A OS passa para “Concluída” e as peças reservadas saem do estoque. Isso não pode ser desfeito por aqui.
        </ModalNotice>
        <ModalSection title="Observação">
          <Textarea
            name="exe-obs" label="Observação (opcional)" rows={3} maxLength={1000} value={obs} onChangeValue={setObs} disabled={ocupado}
            placeholder="Ex.: peças antigas devolvidas ao cliente"
          />
        </ModalSection>
        {faltas && (
          <ModalNotice tone="attention" title="Estoque insuficiente — nada foi alterado">
            {faltas.map((f) => <div key={f.itemId}>• {f.nome}: {textoFalta(f)}.</div>)}
            <div style={{ marginTop: 4 }}>Dê entrada das peças no Estoque e tente de novo, ou conclua mesmo assim (baixa só o que existe).</div>
          </ModalNotice>
        )}
      </ModalBody>
      <ModalFooter notice={erro ? <ModalNotice tone="error" role="alert">{erro}</ModalNotice> : undefined}>
        <Button variant="ghost" onClick={onFechar} disabled={ocupado}>Voltar</Button>
        {faltas ? (
          <>
            <Button variant="secondary" onClick={() => onConfirmar(obs, false)} disabled={ocupado}>Tentar de novo</Button>
            <Button variant="primary" onClick={() => onConfirmar(obs, true)} loading={ocupado}>{ocupado ? 'Concluindo…' : 'Concluir mesmo assim'}</Button>
          </>
        ) : (
          <Button variant="primary" onClick={() => onConfirmar(obs, false)} loading={ocupado}>{ocupado ? 'Concluindo…' : 'Concluir serviço'}</Button>
        )}
      </ModalFooter>
    </Modal>
  );
}
