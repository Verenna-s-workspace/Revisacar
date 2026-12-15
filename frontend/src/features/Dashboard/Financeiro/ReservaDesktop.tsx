import { useState } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter, ModalNotice } from '../../../components/system/Modal';
import { Button } from '../../../components/system/Button';
import { Valor } from '../../../components/Privacidade';
import { formatBRL } from '../../../utils/dashboard';
import { LABEL_ESCOPO } from '../../../utils/reserva_utils';
import { RetiradaReservaModal } from './RetiradaReservaModal';
import { textoDoMovimento, useDesfazerRetirada } from './reservaComum';
import { formatarInstanteCurto } from '../../../utils/formato';
import type { ReservaProps } from './reservaComum';

/**
 * Caixa de reserva, versão compacta do desktop: saldo, resumo e dois atalhos.
 * O histórico fica atrás de "Ver movimentos". O dinheiro continua dentro do Saldo do caixa.
 */
export function ReservaDesktop({ reserva, erro, podeRetirar, onRetirar, onDesfazer }: ReservaProps) {
  const [retirando, setRetirando] = useState(false);
  const [movimentos, setMovimentos] = useState(false);
  const { desfazer, desfazendo, erroAcao } = useDesfazerRetirada(onDesfazer);
  const negativo = reserva.saldo < 0;

  return (
    <section className="fin-card" aria-labelledby="fin-reserva-titulo">
      <div className="fin-card__cab">
        <div className="fin-card__titulos">
          <h3 id="fin-reserva-titulo" className="fin-card__titulo">Caixa de reserva</h3>
          <p className="fin-card__sub">
            {reserva.ativa ? `Guardando ${reserva.percentual}% dos pagamentos de ${LABEL_ESCOPO[reserva.escopo]}` : 'Reserva desligada — o histórico continua aqui'}
          </p>
        </div>
      </div>
      <div className="fin-card__corpo">
        {erro && <ModalNotice tone="error" role="alert">{erro} Os valores abaixo podem estar desatualizados.</ModalNotice>}
        <div className={`fin-reserva__saldo${negativo ? ' fin-reserva__saldo--negativo' : ''}`}><Valor texto={formatBRL(reserva.saldo)} /></div>
        <p className="fin-reserva__texto">Já está dentro do Saldo do caixa; aqui você vê quanto dele está separado.</p>
        {negativo && (
          <p className="fin-reserva__texto fin-reserva__texto--alerta">
            O saldo ficou negativo porque um pagamento que já tinha reserva foi cancelado depois de parte dela ser retirada.
          </p>
        )}
        <dl className="fin-resumo">
          <div className="fin-resumo__linha fin-resumo__linha--ok"><dt>Total guardado</dt><dd><Valor texto={formatBRL(reserva.totalGuardado)} /></dd></div>
          <div className="fin-resumo__linha"><dt>Total retirado</dt><dd><Valor texto={formatBRL(reserva.totalRetirado)} /></dd></div>
        </dl>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          {podeRetirar && (
            <button type="button" className="rc-btn fin-btn fin-btn--secundario rc-btn--sm" disabled={reserva.saldo <= 0} onClick={() => setRetirando(true)}>
              Retirar da reserva
            </button>
          )}
          <button type="button" className="fin-link" onClick={() => setMovimentos(true)}>
            Ver movimentos{reserva.movimentos.length > 0 ? ` (${reserva.movimentos.length}${reserva.truncado ? '+' : ''})` : ''}
          </button>
        </div>
      </div>

      {movimentos && (
        <Modal size="md" onClose={() => setMovimentos(false)}>
          <ModalHeader title="Movimentos da reserva" description="Depósitos automáticos e retiradas, do mais recente para o mais antigo." />
          <ModalBody>
            {reserva.movimentos.length === 0 ? (
              <p className="fin-reserva__texto">Nenhum valor guardado ainda. A reserva começa a encher quando um pagamento é marcado como pago.</p>
            ) : (
              <ul className="fin-movimentos">
                {reserva.movimentos.map(m => (
                  <li key={m.id} className="fin-movimento">
                    <div className="fin-movimento__texto">
                      <span className="fin-movimento__titulo">{textoDoMovimento(m)}</span>
                      <span className="fin-movimento__data">{formatarInstanteCurto(m.criadoEm)}{m.tipo === 'retirada' && m.criadoPorNome ? ` · ${m.criadoPorNome}` : ''}</span>
                    </div>
                    <span className={`fin-movimento__valor${m.tipo === 'deposito' ? ' fin-movimento__valor--deposito' : ''}`}>
                      {m.tipo === 'deposito' ? '+ ' : '- '}<Valor texto={formatBRL(m.valor)} />
                    </span>
                    {podeRetirar && m.tipo === 'retirada' && (
                      <Button size="sm" variant="ghost" loading={desfazendo === m.id} onClick={() => desfazer(m)}>Desfazer</Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </ModalBody>
          <ModalFooter
            hint={reserva.truncado ? 'Mostrando os mais recentes; os totais somam todos.' : undefined}
            notice={erroAcao ? <ModalNotice tone="error" role="alert">{erroAcao}</ModalNotice> : undefined}
          >
            <Button variant="secondary" onClick={() => setMovimentos(false)}>Fechar</Button>
          </ModalFooter>
        </Modal>
      )}

      {retirando && <RetiradaReservaModal saldo={reserva.saldo} onFechar={() => setRetirando(false)} onRetirar={onRetirar} />}
    </section>
  );
}
