import { useState } from 'react';
import { Valor } from '../../../components/Privacidade';
import { LABEL_ESCOPO } from '../../../utils/reserva_utils';
import { IcSetaDir } from '../Clientes/icones';
import { RetiradaReservaModal } from './RetiradaReservaModal';
import { textoDoMovimento, useDesfazerRetirada } from './reservaComum';
import { formatBRL, formatarInstanteCurto } from '../../../utils/formato';
import type { ReservaProps } from './reservaComum';

import { Icons } from '../../../components/icons/Icons';
import {
  AreaClicavel, Button, Modal, ModalBody, ModalDetail, ModalDetails, ModalFooter, ModalHeader, ModalHighlight, ModalHighlights,
  ModalNotice, ModalRow, ModalRows, ModalSection, ModalValue,
} from '../../../components/system';
const MOSTRAR_INICIAL = 8;

/**
 * Caixa de reserva no celular: uma linha com o saldo (sempre visível sob os indicadores) que abre uma folha
 * com o resumo, "Retirar da reserva" e o histórico de movimentos. O dinheiro continua dentro do Saldo do caixa.
 */
export function ReservaMobile({ reserva, erro, podeRetirar, onRetirar, onDesfazer }: ReservaProps) {
  const [aberta, setAberta] = useState(false);
  const [retirando, setRetirando] = useState(false);
  const [verTodos, setVerTodos] = useState(false);
  const { desfazer, desfazendo, erroAcao } = useDesfazerRetirada(onDesfazer);

  const negativo = reserva.saldo < 0;
  const movimentos = verTodos ? reserva.movimentos : reserva.movimentos.slice(0, MOSTRAR_INICIAL);
  const regra = reserva.ativa
    ? `Guardando ${reserva.percentual}% dos pagamentos de ${LABEL_ESCOPO[reserva.escopo]}`
    : 'Reserva desligada — o histórico continua aqui';

  return (
    <>
      <AreaClicavel className="finm-reserva" aria-haspopup="dialog" onClick={() => setAberta(true)}>
        <span className="finm-reserva__texto">
          <span className="finm-reserva__titulo">Caixa de reserva</span>
          <span className={`finm-reserva__sub${erro ? ' finm-reserva__sub--alerta' : ''}`}>
            {erro ? 'Valores podem estar desatualizados' : regra}
          </span>
        </span>
        <span className={`finm-reserva__saldo${negativo ? ' finm-reserva__saldo--negativo' : ''}`}><Valor texto={formatBRL(reserva.saldo)} /></span>
        <span className="finm-reserva__seta" aria-hidden="true">{IcSetaDir}</span>
      </AreaClicavel>

      {aberta && (
        <Modal size="sm" onClose={() => setAberta(false)}>
          <ModalHeader icon={Icons.dollar} title="Caixa de reserva" description={regra} />

          <ModalBody>
            {(erro || erroAcao) && (
              <ModalNotice tone="error" role="alert">
                {erroAcao || `${erro} Os valores abaixo podem estar desatualizados.`}
              </ModalNotice>
            )}

            <ModalHighlights>
              <ModalHighlight label="Saldo da reserva" icon={Icons.dollar} tone={negativo ? 'error' : 'default'}>
                <ModalValue><Valor texto={formatBRL(reserva.saldo)} /></ModalValue>
              </ModalHighlight>
            </ModalHighlights>

            {negativo && (
              <ModalNotice tone="attention">
                O saldo ficou negativo porque um pagamento que já tinha reserva foi cancelado depois de parte dela ser retirada.
              </ModalNotice>
            )}

            <ModalSection title="Resumo" description="A reserva já está dentro do Saldo do caixa; aqui você vê quanto dele está separado.">
              <ModalDetails>
                <ModalDetail label="Total guardado"><Valor texto={formatBRL(reserva.totalGuardado)} /></ModalDetail>
                <ModalDetail label="Total retirado"><Valor texto={formatBRL(reserva.totalRetirado)} /></ModalDetail>
              </ModalDetails>
            </ModalSection>

            <ModalSection title="Movimentos">
              {reserva.movimentos.length === 0 ? (
                <p className="finm-reserva__vazio">Nenhum valor guardado ainda. A reserva começa a encher quando um pagamento é marcado como pago.</p>
              ) : (
                <>
                  <ModalRows label="Movimentos da reserva">
                    {movimentos.map(m => (
                      <ModalRow
                        key={m.id}
                        title={textoDoMovimento(m)}
                        subtitle={`${formatarInstanteCurto(m.criadoEm)}${m.tipo === 'retirada' && m.criadoPorNome ? ` · ${m.criadoPorNome}` : ''}`}
                        aside={(
                          <>
                            <span className={`finm-movimento__valor${m.tipo === 'deposito' ? ' finm-movimento__valor--deposito' : ''}`}>
                              {m.tipo === 'deposito' ? '+ ' : '- '}<Valor texto={formatBRL(m.valor)} />
                            </span>
                            {podeRetirar && m.tipo === 'retirada' && (
                              <Button variant="link" size="sm" disabled={desfazendo === m.id} onClick={() => desfazer(m)}>Desfazer</Button>
                            )}
                          </>
                        )}
                      />
                    ))}
                  </ModalRows>
                  {reserva.movimentos.length > MOSTRAR_INICIAL && (
                    <Button variant="link" onClick={() => setVerTodos(v => !v)}>
                      {verTodos ? 'Mostrar menos' : `Ver todos (${reserva.movimentos.length}${reserva.truncado ? '+' : ''})`}
                    </Button>
                  )}
                  {reserva.truncado && <p className="finm-reserva__vazio">Mostrando os mais recentes; os totais somam todos.</p>}
                </>
              )}
            </ModalSection>
          </ModalBody>

          <ModalFooter>
            <Button variant="ghost" onClick={() => setAberta(false)}>Fechar</Button>
            {podeRetirar && (
              <Button
                variant="primary"
                disabled={reserva.saldo <= 0}
                // Fecha a folha antes: o modal de retirada abre por cima de tudo.
                onClick={() => { setAberta(false); setRetirando(true); }}
              >
                Retirar da reserva
              </Button>
            )}
          </ModalFooter>
        </Modal>
      )}

      {retirando && <RetiradaReservaModal saldo={reserva.saldo} onFechar={() => setRetirando(false)} onRetirar={onRetirar} />}
    </>
  );
}
