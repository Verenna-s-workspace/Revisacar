import { ProdutoModal } from '../Estoque/ProdutoModal';
import { ModalPagamentoOS } from '../../Pagamento/ModalPagamentoOS';
import { RegistrarCompraModal } from './RegistrarCompraModal';
import type { useVistaAlertas } from './alertasComum';

/** Modais abertos pelas ações dos alertas, iguais no desktop e no mobile. */
export function ModaisAlertas({ vista, onRecarregar }: { vista: ReturnType<typeof useVistaAlertas>; onRecarregar: () => void }) {
  const {
    modalAjustarMinimo, setModalAjustarMinimo, modalCompra, setModalCompra, modalPagamento, setModalPagamento,
    salvandoModal, erroModal, setErroModal, handleSalvarProdutoMinimo, handleConfirmarCompra,
  } = vista;

  return (
    <>
      {modalAjustarMinimo && (
        <ProdutoModal
          item={modalAjustarMinimo}
          onSave={handleSalvarProdutoMinimo}
          erro={erroModal}
          salvando={salvandoModal}
          onClose={() => { setModalAjustarMinimo(null); setErroModal(null); }}
        />
      )}

      {modalCompra && (
        <RegistrarCompraModal
          item={modalCompra}
          salvando={salvandoModal}
          erro={erroModal}
          onConfirmar={handleConfirmarCompra}
          onClose={() => { setModalCompra(null); setErroModal(null); }}
        />
      )}

      {modalPagamento && (
        <ModalPagamentoOS ordemId={modalPagamento.ordemId} onFechar={() => setModalPagamento(null)} onMudou={onRecarregar} />
      )}
    </>
  );
}
