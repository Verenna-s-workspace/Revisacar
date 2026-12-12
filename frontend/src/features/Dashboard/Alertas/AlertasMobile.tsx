/* --- START OF FILE src/features/Dashboard/Alertas/AlertasMobile.tsx --- */

import { useState } from 'react';
import { Skeleton } from '../Primitives';
import { Icons } from '../../../components/icons/Icons';
import { ActionSheet } from '../../../components/system';
import { ProdutoModal } from '../Estoque/ProdutoModal';
import { ModalPagamentoOS } from '../../Pagamento/ModalPagamentoOS';
import { OPCOES_ADIAR, formatarAte, maisGrave } from '../../../utils/alertas';
import type { AcaoAlerta, AlertaEscondido, AlertaItem, FonteAlertaId, GrupoAlertas } from '../../../utils/alertas';
import { ALVO } from '../../../utils/destaque';
import { RegistrarCompraModal } from './RegistrarCompraModal';
import { LIMITE_POR_GRUPO, textoVerMais, useVistaAlertas } from './alertasComum';
import './AlertasMobile.css';

const svgBase = {
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

const ICONE_VOLTAR = (
  <svg {...svgBase} width={22} height={22}>
    <path d="m15 18-6-6 6-6" />
  </svg>
);

const ICONE_WALLET = (
  <svg {...svgBase}>
    <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" />
    <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
  </svg>
);

const ICONE_CLOCK = (
  <svg {...svgBase}>
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const ICONE_PACKAGE = (
  <svg {...svgBase}>
    <path d="M16.5 9.4 7.55 4.24" />
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    <polyline points="3.29 7 12 12 20.71 7" />
    <line x1="12" y1="22" x2="12" y2="12" />
  </svg>
);

const ICONE_ALERT = (
  <svg {...svgBase}>
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
    <path d="M12 9v4" />
    <path d="M12 17h.01" />
  </svg>
);

const ICONE_CHECK = (
  <svg {...svgBase}>
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const ICONE_BELL = (
  <svg {...svgBase}>
    <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
    <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
  </svg>
);

const ICONE_MAIS_ACOES = (
  <svg {...svgBase} width={18} height={18}>
    <circle cx="12" cy="12" r="1" />
    <circle cx="19" cy="12" r="1" />
    <circle cx="5" cy="12" r="1" />
  </svg>
);

function iconeDaFonte(fonte: FonteAlertaId) {
  switch (fonte) {
    case 'os_sem_pagamento':
      return ICONE_WALLET;
    case 'orcamento_sem_resposta':
    case 'os_aprovada_parada':
      return ICONE_CLOCK;
    case 'estoque_baixo':
    case 'reserva_sem_estoque':
    case 'estoque_quarentena':
      return ICONE_PACKAGE;
    case 'orcamento_respondido':
      return ICONE_CHECK;
    case 'cliente_nao_avisado':
      return ICONE_BELL;
    case 'os_bloqueada':
    default:
      return ICONE_ALERT;
  }
}

function textoSubtituloResumo(grupos: GrupoAlertas[], total: number): string {
  if (total === 0) return 'Nenhum alerta pendente no momento';
  return `${grupos.length} ${grupos.length === 1 ? 'tipo de alerta' : 'tipos de alerta'} · ${total} ${total === 1 ? 'item' : 'itens'}`;
}

export interface AlertasMobileProps {
  grupos: GrupoAlertas[];
  alertas: AlertaItem[];
  escondidos: AlertaEscondido[];
  loading: boolean;
  erro: string | null;
  avisos: string[];
  erroAcao: string | null;
  onLimparErroAcao: () => void;
  onVoltar: () => void;
  onRecarregar: () => void;
  onAcao: (acao: AcaoAlerta) => void;
  onAdiar: (alertaId: string, dias: number) => Promise<boolean>;
  onDispensar: (alertaId: string) => Promise<boolean>;
  onRestaurar: (alertaId: string) => Promise<boolean>;
}

export function AlertasMobile({
  grupos,
  alertas,
  escondidos,
  loading,
  erro,
  avisos,
  erroAcao,
  onLimparErroAcao,
  onVoltar,
  onRecarregar,
  onAcao,
  onAdiar,
  onDispensar,
  onRestaurar,
}: AlertasMobileProps) {
  const [sheetAlerta, setSheetAlerta] = useState<AlertaItem | null>(null);

  const {
    filtro, setFiltro, expandidos, setExpandidos, mostrarEscondidos, setMostrarEscondidos,
    desfazer,
    modalAjustarMinimo, setModalAjustarMinimo, modalCompra, setModalCompra, modalPagamento, setModalPagamento,
    salvandoModal, erroModal, setErroModal, avisoLocal, setAvisoLocal,
    gruposVisiveis, totalVisiveis, filtros,
    handleAdiar: adiarBase, handleDispensar: dispensarBase, handleRestaurar,
    abrirAjustarMinimo, abrirRegistrarCompra, abrirRegistrarPagamento, abrirWhatsApp,
    handleSalvarProdutoMinimo, handleConfirmarCompra,
  } = useVistaAlertas({ grupos, alertas, onRecarregar, onAdiar, onDispensar, onRestaurar });

  const handleAdiar = (alertaId: string, dias: number) => {
    setSheetAlerta(null);
    return adiarBase(alertaId, dias);
  };

  const handleDispensar = (alertaId: string) => {
    setSheetAlerta(null);
    return dispensarBase(alertaId);
  };


  const renderAcoesDaLinha = (alerta: AlertaItem) => {
    if (alerta.fonte === 'os_sem_pagamento') {
      return (
        <>
          <button type="button" className="alm-btn alm-btn--ghost" onClick={() => void handleAdiar(alerta.id, 3)}>
            Adiar 3 dias
          </button>
          <button type="button" className="alm-btn alm-btn--secondary" onClick={() => abrirRegistrarPagamento(alerta)}>
            Registrar pagamento
          </button>
        </>
      );
    }

    if (alerta.fonte === 'orcamento_sem_resposta') {
      return (
        <>
          <button type="button" className="alm-btn alm-btn--ghost" onClick={() => onAcao(alerta.acao)}>
            Abrir OS
          </button>
          <button type="button" className="alm-btn alm-btn--secondary" onClick={() => abrirWhatsApp(alerta)}>
            Lembrar pelo WhatsApp
          </button>
        </>
      );
    }

    if (alerta.fonte === 'estoque_baixo') {
      return (
        <>
          <button type="button" className="alm-btn alm-btn--ghost" onClick={() => void abrirAjustarMinimo(alerta)}>
            Ajustar mínimo
          </button>
          <button type="button" className="alm-btn alm-btn--secondary" onClick={() => void abrirRegistrarCompra(alerta)}>
            Registrar compra
          </button>
        </>
      );
    }

    if (alerta.fonte === 'reserva_sem_estoque') {
      return (
        <>
          <button type="button" className="alm-btn alm-btn--ghost" onClick={() => onAcao(alerta.acao)}>
            {alerta.acao.rotulo}
          </button>
          <button type="button" className="alm-btn alm-btn--secondary" onClick={() => void abrirRegistrarCompra(alerta)}>
            Registrar compra
          </button>
        </>
      );
    }

    return (
      <>
        {alerta.acaoSecundaria && (
          <button type="button" className="alm-btn alm-btn--ghost" onClick={() => onAcao(alerta.acaoSecundaria!)}>
            {alerta.acaoSecundaria.rotulo}
          </button>
        )}
        <button type="button" className="alm-btn alm-btn--secondary" onClick={() => onAcao(alerta.acao)}>
          {alerta.acao.rotulo}
        </button>
      </>
    );
  };

  return (
    <div className="alm-page">
      <header className="alm-topo">
        <div className="alm-barra">
          <button type="button" className="alm-voltar" onClick={onVoltar} aria-label="Voltar para a Visão Geral">
            {ICONE_VOLTAR}
          </button>
          <div className="alm-barra__titulos">
            <h1 className="alm-titulo">Alertas</h1>
            <p className="alm-subtitulo">
              {loading ? 'Verificando pendências…' : textoSubtituloResumo(gruposVisiveis, totalVisiveis)}
            </p>
          </div>
          <button type="button" className="alm-atualizar" onClick={onRecarregar} disabled={loading}>
            {loading ? 'Atualizando…' : 'Atualizar'}
          </button>
        </div>

        {!erro && (loading || alertas.length > 0 || escondidos.length > 0) && (
          <div className="alm-filtros" role="group" aria-label="Filtrar por urgência">
            {filtros.map(f => (
              <button
                key={f.id}
                type="button"
                className="alm-chip"
                aria-pressed={filtro === f.id}
                onClick={() => setFiltro(f.id)}
              >
                {f.rotulo}
                <span className="alm-chip__qtd">{loading ? '–' : f.n}</span>
              </button>
            ))}
          </div>
        )}
      </header>

      <div className="alm-corpo">
        {erro && (
          <div className="alm-aviso alm-aviso--crit" role="alert">
            <span>{erro}</span>
            <button type="button" className="alm-atualizar" onClick={onRecarregar}>Tentar de novo</button>
          </div>
        )}

        {(erroAcao || avisoLocal) && (
          <div className="alm-aviso alm-aviso--crit" role="alert">
            <span>{erroAcao || avisoLocal}</span>
            <button
              type="button"
              className="alm-atualizar"
              onClick={() => { onLimparErroAcao(); setAvisoLocal(null); }}
            >
              Fechar
            </button>
          </div>
        )}

        {!loading && avisos.map(a => (
          <div key={a} className="alm-aviso alm-aviso--warn" role="status">
            <span>{a}</span>
          </div>
        ))}

        {loading && alertas.length === 0 && (
          <div className="alm-carregando" aria-busy="true" aria-label="Carregando alertas">
            <Skeleton h={140} r={8} />
            <Skeleton h={110} r={8} />
          </div>
        )}

        {!loading && !erro && totalVisiveis === 0 && (
          <div className="alm-vazio">
            <div className="alm-vazio__icone">{ICONE_CHECK}</div>
            <div className="alm-vazio__titulo">
              {escondidos.length > 0 && filtro === 'todos' ? 'Nenhum alerta à vista' : 'Tudo em dia'}
            </div>
            <div className="alm-vazio__texto">
              {escondidos.length > 0 && filtro === 'todos'
                ? `${escondidos.length === 1 ? '1 alerta está adiado ou dispensado' : `${escondidos.length} alertas estão adiados ou dispensados`} por você.`
                : 'Nenhum alerta pendente para este filtro no momento.'}
            </div>
          </div>
        )}

        {!loading && gruposVisiveis.map(g => {
          const sev = maisGrave(g.itens);
          const aberto = !!expandidos[g.fonte.id];
          const excede = g.itens.length > LIMITE_POR_GRUPO;
          const visiveis = excede && !aberto ? g.itens.slice(0, LIMITE_POR_GRUPO) : g.itens;
          const ocultos = excede ? g.itens.slice(LIMITE_POR_GRUPO) : [];

          return (
            <section
              key={g.fonte.id}
              className="alm-grupo"
              aria-label={g.fonte.titulo}
              data-destaque-id={g.fonte.id === 'cliente_nao_avisado' ? ALVO.alertasClientesParaAvisar : undefined}
            >
              <div className="alm-grupo__cab">
                <span className={`alm-grupo__ponto alm-grupo__ponto--${sev}`} aria-hidden="true" />
                <h2 className="alm-grupo__titulo">{g.fonte.titulo}</h2>
                <span className="alm-grupo__qtd">{g.itens.length}</span>
              </div>

              {visiveis.map(alerta => (
                <article key={alerta.id} className="alm-cartao">
                  <div className="alm-cartao__topo">
                    <span className={`alm-cartao__icone alm-cartao__icone--${alerta.severidade}`}>
                      {iconeDaFonte(alerta.fonte)}
                    </span>
                    <div className="alm-cartao__texto">
                      <div className="alm-cartao__titulo">{alerta.titulo}</div>
                      {alerta.detalhe && <div className="alm-cartao__detalhe">{alerta.detalhe}</div>}
                    </div>
                    <button
                      type="button"
                      className="alm-cartao__menu-btn"
                      aria-label={`Adiar ou dispensar: ${alerta.titulo}`}
                      aria-haspopup="dialog"
                      onClick={() => setSheetAlerta(alerta)}
                    >
                      {ICONE_MAIS_ACOES}
                    </button>
                  </div>
                  <div className="alm-acoes">{renderAcoesDaLinha(alerta)}</div>
                </article>
              ))}

              {excede && (
                <div className="alm-grupo__mais">
                  <button
                    type="button"
                    className="alm-mais-btn"
                    aria-expanded={aberto}
                    onClick={() => setExpandidos(prev => ({ ...prev, [g.fonte.id]: !aberto }))}
                  >
                    {aberto ? 'Mostrar menos' : textoVerMais(g.fonte.id, ocultos)}
                  </button>
                </div>
              )}
            </section>
          );
        })}

        {!loading && !erro && escondidos.length > 0 && (
          <>
            <button
              type="button"
              className="alm-escondidos-toggle"
              aria-expanded={mostrarEscondidos}
              onClick={() => setMostrarEscondidos(v => !v)}
            >
              {mostrarEscondidos ? 'Ocultar adiados e dispensados' : `Adiados e dispensados (${escondidos.length})`}
            </button>

            {mostrarEscondidos && (
              <section className="alm-escondidos-lista" aria-label="Alertas adiados e dispensados">
                {escondidos.map(a => (
                  <div key={a.id} className="alm-cartao">
                    <div className="alm-cartao__topo">
                      <span className={`alm-cartao__icone alm-cartao__icone--${a.severidade}`}>
                        {iconeDaFonte(a.fonte)}
                      </span>
                      <div className="alm-cartao__texto">
                        <div className="alm-cartao__titulo">{a.titulo}</div>
                        <div className="alm-cartao__detalhe">
                          {a.ate ? `Adiado até ${formatarAte(a.ate)}` : 'Dispensado — volta se o problema reaparecer'}
                        </div>
                      </div>
                    </div>
                    <div className="alm-acoes">
                      <button type="button" className="alm-btn alm-btn--secondary" onClick={() => void handleRestaurar(a.id)}>
                        Voltar a mostrar
                      </button>
                    </div>
                  </div>
                ))}
              </section>
            )}
          </>
        )}
      </div>

      {/* Sheet: adiar ou dispensar */}
      {sheetAlerta && (
        <ActionSheet
          title={sheetAlerta.titulo}
          description="Escolha por quanto tempo esconder este alerta"
          onClose={() => setSheetAlerta(null)}
          actions={[
            ...OPCOES_ADIAR.map(o => ({
              label: `Adiar por ${o.rotulo}`,
              icon: Icons.clock,
              onSelect: () => { void handleAdiar(sheetAlerta.id, o.dias); },
            })),
            { label: 'Dispensar até resolver', icon: Icons.eyeOff, tone: 'danger' as const, onSelect: () => { void handleDispensar(sheetAlerta.id); } },
          ]}
        />
      )}

      {/* Toast desfazer */}
      {desfazer && (
        <div className="alm-desfazer" role="status">
          <span>{desfazer.texto}</span>
          <button type="button" className="alm-desfazer__btn" onClick={() => void handleRestaurar(desfazer.id)}>
            Desfazer
          </button>
        </div>
      )}

      {/* Modais específicos */}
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
    </div>
  );
}