import { Valor } from '../../../components/Privacidade';
import { IcEditar, IcLixeira } from '../Clientes/icones';
import { IcConfirmar } from './icones';
import { labelCategoria, LABEL_FORMA_PAGAMENTO } from './categoriaLabels';
import { nomeDoLancamento, rotuloStatus } from './lancamentoUtils';
import type { Transacao } from './types';
import { formatBRL, formatarData } from '../../../utils/formato';
import {
  Button, Modal, ModalBadge, ModalBody, ModalDetail, ModalDetails, ModalFooter, ModalHeader, ModalHighlight, ModalHighlights,
  ModalSection, ModalValue,
} from '../../../components/system';

interface Props {
  t: Transacao;
  podeEditar: boolean;
  onFechar: () => void;
  onPagar: () => void;
  onEditar: () => void;
  onCancelar: () => void;
}

/** Cor do selo de estado no cabeçalho (vencido tem prioridade, como na lista). */
const tomDoStatus = (t: Transacao) => {
  if (t.vencido) return 'error' as const;
  if (t.status === 'pago') return 'success' as const;
  if (t.status === 'cancelado') return 'info' as const;
  return 'attention' as const;
};

/**
 * Detalhes do lançamento (celular), no modal padrão — vira folha inferior em tela estreita. Mostra tudo que a
 * lista esconde (taxa, líquido, forma de pagamento, datas, cliente e origem) e reúne as ações no rodapé.
 * Quem não pode editar vê só os detalhes.
 */
export function LancamentoSheet({ t, podeEditar, onFechar, onPagar, onEditar, onCancelar }: Props) {
  const entrada = t.tipo === 'entrada';
  const temTaxa = entrada && t.taxa > 0;

  return (
    <Modal size="sm" onClose={onFechar}>
      <ModalHeader
        title={nomeDoLancamento(t)}
        description={labelCategoria(t.tipo, t.categoria)}
        meta={<ModalBadge tone={tomDoStatus(t)}>{rotuloStatus(t)}</ModalBadge>}
      />

      <ModalBody>
        <ModalHighlights>
          <ModalHighlight label={entrada ? 'Valor recebido' : 'Valor pago'}>
            <ModalValue>{entrada ? '+ ' : '- '}<Valor texto={formatBRL(t.valor)} /></ModalValue>
          </ModalHighlight>
        </ModalHighlights>

        <ModalSection title="Detalhes">
          <ModalDetails columns={1}>
            <ModalDetail label="Tipo">{entrada ? 'Entrada' : 'Saída'}</ModalDetail>
            <ModalDetail label="Categoria">{labelCategoria(t.tipo, t.categoria)}</ModalDetail>
            <ModalDetail label="Data">{formatarData(t.data_competencia, 'completa')}</ModalDetail>
            {t.data_vencimento && <ModalDetail label="Vencimento">{formatarData(t.data_vencimento, 'completa')}</ModalDetail>}
            {t.data_pagamento && <ModalDetail label="Pagamento">{formatarData(t.data_pagamento, 'completa')}</ModalDetail>}
            {t.forma_pagamento && <ModalDetail label="Forma de pagamento">{LABEL_FORMA_PAGAMENTO[t.forma_pagamento] ?? t.forma_pagamento}</ModalDetail>}
            {temTaxa && <ModalDetail label="Taxa da maquininha">- <Valor texto={formatBRL(t.taxa)} /></ModalDetail>}
            {temTaxa && <ModalDetail label="Líquido"><Valor texto={formatBRL(t.valor_liquido)} /></ModalDetail>}
            {t.cliente_nome && <ModalDetail label="Cliente">{t.cliente_nome}</ModalDetail>}
            <ModalDetail label="Origem">{t.ordem_servico_id ? 'Ordem de serviço' : 'Lançamento manual'}</ModalDetail>
            {t.criado_por_nome && <ModalDetail label="Registrado por">{t.criado_por_nome}</ModalDetail>}
          </ModalDetails>
        </ModalSection>
      </ModalBody>

      <ModalFooter>
        <Button variant="ghost" onClick={onFechar}>Fechar</Button>
        {podeEditar && t.status !== 'cancelado' && (
          <Button variant="danger" icon={IcLixeira} onClick={onCancelar}>Cancelar lançamento</Button>
        )}
        {podeEditar && <Button icon={IcEditar} onClick={onEditar}>Editar</Button>}
        {podeEditar && t.status === 'pendente' && (
          <Button variant="primary" icon={IcConfirmar} onClick={onPagar}>{entrada ? 'Marcar como recebido' : 'Marcar como pago'}</Button>
        )}
      </ModalFooter>
    </Modal>
  );
}
