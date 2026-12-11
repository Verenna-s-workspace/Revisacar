import { useState, useMemo } from 'react';
import { tokens } from '../../constants';
import { usePermissions } from '../../hooks/usePermissions';
import { useFinanceiro } from '../../hooks/useFinanceiro';
import { useReserva } from '../../hooks/useReserva';
import { mensagemDoErro } from '../../utils/api_erro';
import type { TipoContas } from './Financeiro/ContasWidget';
import { ContasListaCompleta } from './Financeiro/ContasListaCompleta';
import { TransacaoModal } from './Financeiro/TransacaoModal';
import type { Transacao } from './Financeiro/types';
import { PERIODO_PADRAO, resolverPeriodo } from '../../utils/financeiro_utils';
import type { PeriodoSel } from '../../utils/financeiro_utils';
import { ConfirmDialog } from '../../components/system/ConfirmDialog';
import { FinanceiroDesktop } from './Financeiro/FinanceiroDesktop';
import { FinanceiroMobile } from './Financeiro/FinanceiroMobile';
import { useDestaqueAoChegar } from '../../hooks/useDestaqueAoChegar';
import type { Destaque } from '../../utils/destaque';

export function FinanceiroPage({
  isMobile,
  destaque,
  onDestaqueConcluido,
}: {
  isMobile: boolean;
  destaque?: Destaque | null;
  onDestaqueConcluido?: () => void;
}) {
  const { can } = usePermissions();
  const podeVer = can('financeiro.ver');
  const podeEditar = can('financeiro.editar');
  const podeVerMargem = can('financeiro.ver_margem');
  const podeRetirarReserva = can('financeiro.reserva');

  const [periodo, setPeriodo] = useState<PeriodoSel>(PERIODO_PADRAO);
  // Desktop: lançamento aguardando confirmação do cancelamento.
  const [cancelando, setCancelando] = useState<Transacao | null>(null);
  const [cancelandoOcupado, setCancelandoOcupado] = useState(false);
  // Modal: undefined = fechado, null = novo lançamento, Transacao = edição.
  const [modal, setModal] = useState<Transacao | null | undefined>(undefined);
  const [erroAcao, setErroAcao] = useState('');
  // Tela com TODAS as contas a pagar/receber (o widget só mostra as 6 mais urgentes). null = Financeiro normal.
  const [visaoContas, setVisaoContas] = useState<TipoContas | null>(null);

  // Datas no calendário LOCAL (ver resolverPeriodo).
  const { de, ate } = useMemo(() => resolverPeriodo(periodo), [periodo]);
  const { resumo, transacoes, pendentesReceber, pendentesPagar, categorias, carregando, erro, recarregar, criar, atualizar, cancelar } =
    useFinanceiro({ de, ate, podeVer, podeVerMargem });
  // A reserva é um extra: se não carregar, o restante do Financeiro segue normal.
  const { reserva, erro: erroReserva, recarregar: recarregarReserva, retirar, desfazerRetirada } = useReserva({ podeVer });

  // Chegou aqui clicando num card da Visão Geral: pulsa o(s) KPI(s) correspondente(s) assim que os números aparecem.
  useDestaqueAoChegar(destaque, !!resumo && podeVer, onDestaqueConcluido);

  const handleSalvarTransacao = async (payload: Record<string, unknown>) => {
    if (modal) await atualizar(modal.id, payload);
    else await criar(payload);
    setModal(undefined);
    recarregarReserva();
  };

  const handleMarcarPago = async (id: string) => {
    setErroAcao('');
    try {
      await atualizar(id, { status: 'pago' });
      recarregarReserva();
    } catch (e) {
      setErroAcao(mensagemDoErro(e, 'Não foi possível atualizar. Tente de novo.'));
    }
  };

  const executarCancelamento = async (id: string) => {
    setErroAcao('');
    try {
      await cancelar(id);
      recarregarReserva();
    } catch (e) {
      setErroAcao(mensagemDoErro(e, 'Não foi possível cancelar. Tente de novo.'));
    }
  };

  const confirmarCancelamento = async () => {
    if (!cancelando) return;
    setCancelandoOcupado(true);
    await executarCancelamento(cancelando.id);
    setCancelandoOcupado(false);
    setCancelando(null);
  };

  if (!podeVer) {
    return (
      <div style={{ padding: 40, textAlign: 'center', color: tokens.color.muted }}>
        Você não tem permissão pra ver o financeiro da oficina.
      </div>
    );
  }

  // Telas redesenhadas: desktop (tabela + painéis) e celular (lista em cartões + abas). As duas recebem os mesmos
  // dados e ações. No desktop, a lista completa de contas ("Ver todas") segue no layout anterior; no celular a
  // aba Contas já mostra todas, então `visaoContas` nunca é ligado por lá.
  if (!visaoContas) {
    const telaProps = {
      periodo,
      de,
      ate,
      onPeriodo: setPeriodo,
      resumo,
      transacoes,
      pendentesReceber,
      pendentesPagar,
      categorias,
      carregando,
      erro: erro || erroAcao || null,
      onRecarregar: recarregar,
      reserva,
      erroReserva,
      podeEditar,
      podeVerMargem,
      podeRetirarReserva,
      onNovo: () => setModal(null),
      onEditar: (t: Transacao) => setModal(t),
      onMarcarPago: handleMarcarPago,
      onCancelar: setCancelando,
      onRetirarReserva: retirar,
      onDesfazerRetirada: desfazerRetirada,
    };
    return (
      <>
        {isMobile ? <FinanceiroMobile {...telaProps} /> : <FinanceiroDesktop {...telaProps} onVerTodasContas={setVisaoContas} />}
        {modal !== undefined && (
          <TransacaoModal
            categorias={categorias}
            transacao={modal ?? undefined}
            onFechar={() => setModal(undefined)}
            onSalvar={handleSalvarTransacao}
          />
        )}
        <ConfirmDialog
          open={!!cancelando}
          tone="danger"
          title="Cancelar este lançamento?"
          description="Ele sai dos totais, mas fica no histórico."
          confirmLabel="Cancelar lançamento"
          cancelLabel="Voltar"
          loading={cancelandoOcupado}
          onConfirm={confirmarCancelamento}
          onCancel={() => setCancelando(null)}
        />
      </>
    );
  }

  return (
    // No celular a casca (ShellPage) não dá recuo ao Financeiro; este layout antigo só aparece aqui no desktop
    // (lista completa de contas) ou se a janela encolher com ela aberta — daí o recuo próprio.
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, padding: isMobile ? '8px 14px 32px' : '18px 28px 32px' }}>
      {(erro || erroAcao) && (
        <div
          style={{
            padding: '10px 16px',
            background: 'var(--color-crit-bg)',
            color: 'var(--color-crit)',
            border: '1px solid var(--color-crit-border)',
            borderRadius: 10,
            fontSize: '0.82rem',
            fontWeight: 600,
          }}
        >
          {erro || erroAcao}
        </div>
      )}

      {!resumo ? (
        !erro && <div style={{ padding: 60, textAlign: 'center', color: tokens.color.muted }}>Carregando…</div>
      ) : (
        <div style={{ opacity: carregando ? 0.6 : 1, transition: 'opacity .15s' }}>
          <ContasListaCompleta
            key={visaoContas}
            tipo={visaoContas}
            itens={visaoContas === 'pagar' ? pendentesPagar : pendentesReceber}
            isMobile={isMobile}
            podeEditar={podeEditar}
            onVoltar={() => setVisaoContas(null)}
            onMarcarPago={handleMarcarPago}
            onEditar={t => setModal(t)}
          />
        </div>
      )}

      {modal !== undefined && (
        <TransacaoModal
          categorias={categorias}
          transacao={modal ?? undefined}
          onFechar={() => setModal(undefined)}
          onSalvar={handleSalvarTransacao}
        />
      )}
    </div>
  );
}
