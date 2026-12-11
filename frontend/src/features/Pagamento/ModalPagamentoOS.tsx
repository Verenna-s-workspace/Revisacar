import { usePagamento } from '../../hooks/usePagamento';
import { usePermissions } from '../../hooks/usePermissions';
import { Button, Modal, ModalBody, ModalFooter, ModalHeader } from '../../components/system';
import { Icons } from '../../components/icons/Icons';
import { BlocoPagamento } from './BlocoPagamento';
import { useRecebimentoForm } from './useRecebimentoForm';

interface Props {
  ordemId: string;
  onFechar: () => void;
  /** Chamado depois de um recebimento lançado ou desfeito (ex.: recarregar os Alertas). */
  onMudou?: () => void;
}

/** O mesmo bloco de Pagamento da OS, num modal — usado pelos Alertas ("registrar pagamento"). Só abra com `financeiro.ver`. */
export function ModalPagamentoOS({ ordemId, onFechar, onMudou }: Props) {
  const { can } = usePermissions();
  const pag = usePagamento(ordemId, true);
  const form = useRecebimentoForm(ordemId, true, pag);
  const podeEditar = can('financeiro.editar');
  const ocupado = pag.acao !== null;

  const registrar = async () => { if (await form.enviar()) onMudou?.(); };
  const desfazer: typeof pag.desfazer = async (id) => { const r = await pag.desfazer(id); if (r) onMudou?.(); return r; };

  return (
    <Modal size="md" onClose={() => { if (!ocupado) onFechar(); }} closeOnBackdrop={!ocupado}>
      <ModalHeader icon={Icons.check} title="Registrar pagamento" description="Recebimentos desta OS" />
      <ModalBody>
        <BlocoPagamento pag={{ ...pag, desfazer }} form={form} podeEditar={podeEditar} />
      </ModalBody>
      <ModalFooter>
        <Button variant="ghost" onClick={onFechar} disabled={ocupado}>Fechar</Button>
        {podeEditar && form.podeReceber && (
          <Button variant="primary" disabled={!form.podeEnviar} loading={form.enviando} onClick={() => void registrar()}>{form.rotulo}</Button>
        )}
      </ModalFooter>
    </Modal>
  );
}
