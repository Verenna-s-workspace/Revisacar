/* --- START OF FILE src/features/Dashboard/Alertas/AlertasMobile.tsx --- */

import { useState } from 'react';
import { Skeleton } from '../../../components/Skeleton';
import { Icons } from '../../../components/icons/Icons';
import { ActionSheet, Button } from '../../../components/system';
import { OPCOES_ADIAR, maisGrave } from '../../../utils/alertas';
import type { AlertaItem, GrupoAlertas } from '../../../utils/alertas';
import { ALVO } from '../../../utils/destaque';
import { ModaisAlertas } from './ModaisAlertas';
import {
  LIMITE_POR_GRUPO, ICONE_CHECK, botoesDoAlerta, iconeDaFonte, iconeMaisAcoes, textoBotaoEscondidos, textoDoEscondido, textoVerMais, textosDoVazio, useVistaAlertas, svgBase,
} from './alertasComum';
import type { AlertasVistaProps } from './alertasComum';
import './alertasMobile.css';

const ICONE_VOLTAR = (
  <svg {...svgBase} width={22} height={22}>
    <path d="m15 18-6-6 6-6" />
  </svg>
);

function textoSubtituloResumo(grupos: GrupoAlertas[], total: number): string {
  if (total === 0) return 'Nenhum alerta pendente no momento';
  return `${grupos.length} ${grupos.length === 1 ? 'tipo de alerta' : 'tipos de alerta'} · ${total} ${total === 1 ? 'item' : 'itens'}`;
}

export interface AlertasMobileProps extends AlertasVistaProps {
  onVoltar: () => void;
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

  const vista = useVistaAlertas({ grupos, alertas, onRecarregar, onAdiar, onDispensar, onRestaurar });
  const {
    filtro, setFiltro, expandidos, setExpandidos, mostrarEscondidos, setMostrarEscondidos,
    desfazer, avisoLocal, setAvisoLocal,
    gruposVisiveis, totalVisiveis, filtros,
    handleAdiar: adiarBase, handleDispensar: dispensarBase, handleRestaurar,
    abrirAjustarMinimo, abrirRegistrarCompra, abrirRegistrarPagamento, abrirWhatsApp,
  } = vista;

  const handleAdiar = (alertaId: string, dias: number) => {
    setSheetAlerta(null);
    return adiarBase(alertaId, dias);
  };

  const handleDispensar = (alertaId: string) => {
    setSheetAlerta(null);
    return dispensarBase(alertaId);
  };


  const renderAcoesDaLinha = (alerta: AlertaItem) =>
    botoesDoAlerta(alerta, { ghost: 'alm-btn alm-btn--ghost', secondary: 'alm-btn alm-btn--secondary' }, {
      onAcao, handleAdiar, abrirRegistrarPagamento, abrirWhatsApp, abrirAjustarMinimo, abrirRegistrarCompra,
    });

  return (
    <div className="alm-page">
      <header className="alm-topo">
        <div className="alm-barra">
          <button type="button" className="alm-voltar" onClick={onVoltar} aria-label="Voltar para a Visão Geral">
            {ICONE_VOLTAR}
          </button>
          <div className="rc-barra__titulos">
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
              <Button
                variant="chip"
                size="lg"
                key={f.id}
                selected={filtro === f.id}
                onClick={() => setFiltro(f.id)}
              >
                {f.rotulo}
                <span className="alm-chip__qtd">{loading ? '–' : f.n}</span>
              </Button>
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
              {textosDoVazio(escondidos.length, filtro).titulo}
            </div>
            <div className="alm-vazio__texto">
              {textosDoVazio(escondidos.length, filtro).texto}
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
                      {iconeMaisAcoes(18)}
                    </button>
                  </div>
                  <div className="alm-acoes">{renderAcoesDaLinha(alerta)}</div>
                </article>
              ))}

              {excede && (
                <div className="alm-grupo__mais">
                  <Button
                    variant="ghost"
                    size="lg"
                    block
                    className="alm-mais-btn"
                    aria-expanded={aberto}
                    onClick={() => setExpandidos(prev => ({ ...prev, [g.fonte.id]: !aberto }))}
                  >
                    {aberto ? 'Mostrar menos' : textoVerMais(g.fonte.id, ocultos)}
                  </Button>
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
              {textoBotaoEscondidos(mostrarEscondidos, escondidos.length)}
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
                          {textoDoEscondido(a)}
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

      <ModaisAlertas vista={vista} onRecarregar={onRecarregar} />
    </div>
  );
}