

import { useEffect, useState } from 'react';
import { Skeleton } from '../../../components/Skeleton';
import { OPCOES_ADIAR, maisGrave } from '../../../utils/alertas';
import type { AlertaItem, GrupoAlertas } from '../../../utils/alertas';
import { ALVO } from '../../../utils/destaque';
import { ModaisAlertas } from './ModaisAlertas';
import {
  LIMITE_POR_GRUPO, ICONE_CHECK, botoesDoAlerta, iconeDaFonte, iconeMaisAcoes, textoBotaoEscondidos, textoDoEscondido, textoVerMais, textosDoVazio, useVistaAlertas,
} from './alertasComum';
import type { AlertasVistaProps } from './alertasComum';
import './alertasDesktop.css';

function textoSubtituloResumo(grupos: GrupoAlertas[], total: number): string {
  if (total === 0) return 'Nenhum alerta pendente no momento';
  const partes = grupos.map(g => {
    const n = g.itens.length;
    switch (g.fonte.id) {
      case 'os_sem_pagamento':
        return `${n} ${n === 1 ? 'pagamento' : 'pagamentos'}`;
      case 'orcamento_sem_resposta':
        return `${n} ${n === 1 ? 'orçamento' : 'orçamentos'}`;
      case 'estoque_baixo':
      case 'reserva_sem_estoque':
        return `${n} ${n === 1 ? 'peça' : 'peças'}`;
      default:
        return g.fonte.resumo(n);
    }
  });
  const base = `${grupos.length} ${grupos.length === 1 ? 'tipo de alerta' : 'tipos de alerta'} · ${total} ${total === 1 ? 'item' : 'itens'}`;
  return partes.length > 0 ? `${base} (${partes.join(', ')})` : base;
}

export type AlertasDesktopProps = AlertasVistaProps;

export function AlertasDesktop({
  grupos,
  alertas,
  escondidos,
  loading,
  erro,
  avisos,
  erroAcao,
  onLimparErroAcao,
  onRecarregar,
  onAcao,
  onAdiar,
  onDispensar,
  onRestaurar,
}: AlertasDesktopProps) {
  const [menuAbertoId, setMenuAbertoId] = useState<string | null>(null);

  const vista = useVistaAlertas({ grupos, alertas, onRecarregar, onAdiar, onDispensar, onRestaurar });
  const {
    filtro, setFiltro, expandidos, setExpandidos, mostrarEscondidos, setMostrarEscondidos,
    desfazer, avisoLocal, setAvisoLocal,
    gruposVisiveis, totalVisiveis, filtros,
    handleAdiar: adiarBase, handleDispensar: dispensarBase, handleRestaurar,
    abrirAjustarMinimo, abrirRegistrarCompra, abrirRegistrarPagamento, abrirWhatsApp,
  } = vista;

  // Fecha popover de "Adiar / Dispensar" ao clicar fora ou apertar Esc
  useEffect(() => {
    if (!menuAbertoId) return;
    const aoClicarFora = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest?.('[data-al-menu]')) setMenuAbertoId(null);
    };
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuAbertoId(null);
    };
    document.addEventListener('mousedown', aoClicarFora);
    document.addEventListener('keydown', aoTeclar);
    return () => {
      document.removeEventListener('mousedown', aoClicarFora);
      document.removeEventListener('keydown', aoTeclar);
    };
  }, [menuAbertoId]);

  const handleAdiar = (alertaId: string, dias: number) => {
    setMenuAbertoId(null);
    return adiarBase(alertaId, dias);
  };

  const handleDispensar = (alertaId: string) => {
    setMenuAbertoId(null);
    return dispensarBase(alertaId);
  };

  // ── Render de ações por linha ───────────────────────────────────────────────

  const renderAcoesDaLinha = (alerta: AlertaItem) => {
    const menuAberto = menuAbertoId === alerta.id;

    const menuAdiarDispensar = (
      <div className="al-adiar-wrap" data-al-menu>
        <button
          type="button"
          className="al-btn al-btn--icone"
          aria-label={`Adiar ou dispensar: ${alerta.titulo}`}
          aria-haspopup="menu"
          aria-expanded={menuAberto}
          onClick={() => setMenuAbertoId(menuAberto ? null : alerta.id)}
        >
          {iconeMaisAcoes(16)}
        </button>
        {menuAberto && (
          <div className="al-popover" role="menu">
            <div className="al-popover__rotulo">Adiar alerta</div>
            {OPCOES_ADIAR.map(o => (
              <button
                key={o.dias}
                type="button"
                role="menuitem"
                className="al-popover__item"
                onClick={() => void handleAdiar(alerta.id, o.dias)}
              >
                Adiar por {o.rotulo}
              </button>
            ))}
            <div className="al-popover__sep" role="separator" />
            <button
              type="button"
              role="menuitem"
              className="al-popover__item al-popover__item--perigo"
              onClick={() => void handleDispensar(alerta.id)}
            >
              Dispensar
            </button>
          </div>
        )}
      </div>
    );

    return (
      <>
        {botoesDoAlerta(alerta, { ghost: 'al-btn al-btn--ghost', secondary: 'al-btn al-btn--secondary' }, {
          onAcao, handleAdiar, abrirRegistrarPagamento, abrirWhatsApp, abrirAjustarMinimo, abrirRegistrarCompra,
        })}
        {menuAdiarDispensar}
      </>
    );
  };

  return (
    <div className="al-page">
      {/* Cabeçalho */}
      <header className="al-header">
        <div className="rc-header__titulos">
          <h1 className="al-titulo">Alertas</h1>
          <p className="al-subtitulo">
            {loading ? 'Verificando pendências…' : textoSubtituloResumo(gruposVisiveis, totalVisiveis)}
          </p>
        </div>
        <button type="button" className="al-btn al-btn--secondary" onClick={onRecarregar} disabled={loading}>
          {loading ? 'Atualizando…' : 'Atualizar'}
        </button>
      </header>

      {/* Avisos de erro / indisponibilidade */}
      {erro && (
        <div className="al-aviso al-aviso--crit" role="alert">
          <span>{erro}</span>
          <button type="button" className="al-btn al-btn--secondary" onClick={onRecarregar}>Tentar de novo</button>
        </div>
      )}

      {(erroAcao || avisoLocal) && (
        <div className="al-aviso al-aviso--crit" role="alert">
          <span>{erroAcao || avisoLocal}</span>
          <button
            type="button"
            className="al-btn al-btn--ghost"
            onClick={() => { onLimparErroAcao(); setAvisoLocal(null); }}
          >
            Fechar
          </button>
        </div>
      )}

      {!loading && avisos.map(a => (
        <div key={a} className="al-aviso al-aviso--warn" role="status">
          <span>{a}</span>
        </div>
      ))}

      {/* Barra de filtros */}
      {!erro && (loading || alertas.length > 0 || escondidos.length > 0) && (
        <div className="al-toolbar">
          <div className="al-chips" role="group" aria-label="Filtrar por urgência">
            {filtros.map(f => (
              <button
                key={f.id}
                type="button"
                className="al-chip"
                aria-pressed={filtro === f.id}
                onClick={() => setFiltro(f.id)}
              >
                {f.rotulo}
                <span className="al-chip__qtd">{loading ? '–' : f.n}</span>
              </button>
            ))}
          </div>

          {!loading && escondidos.length > 0 && (
            <button
              type="button"
              className="al-btn al-btn--ghost"
              aria-expanded={mostrarEscondidos}
              onClick={() => setMostrarEscondidos(v => !v)}
            >
              {textoBotaoEscondidos(mostrarEscondidos, escondidos.length)}
            </button>
          )}
        </div>
      )}

      {/* Carregando */}
      {loading && alertas.length === 0 && (
        <div className="al-carregando" aria-busy="true" aria-label="Carregando alertas">
          <Skeleton h={140} r={8} />
          <Skeleton h={110} r={8} />
        </div>
      )}

      {/* Estado vazio */}
      {!loading && !erro && totalVisiveis === 0 && (
        <div className="al-vazio">
          <div className="al-vazio__icone">{ICONE_CHECK}</div>
          <div className="al-vazio__titulo">
            {textosDoVazio(escondidos.length, filtro).titulo}
          </div>
          <div className="al-vazio__texto">
            {textosDoVazio(escondidos.length, filtro).texto}
          </div>
        </div>
      )}

      {/* Grupos de alertas */}
      {!loading && gruposVisiveis.length > 0 && (
        <div className="al-grupos">
          {gruposVisiveis.map(g => {
            const sev = maisGrave(g.itens);
            const aberto = !!expandidos[g.fonte.id];
            const excede = g.itens.length > LIMITE_POR_GRUPO;
            const visiveis = excede && !aberto ? g.itens.slice(0, LIMITE_POR_GRUPO) : g.itens;
            const ocultos = excede ? g.itens.slice(LIMITE_POR_GRUPO) : [];

            return (
              <section
                key={g.fonte.id}
                className="al-grupo"
                aria-label={g.fonte.titulo}
                data-destaque-id={g.fonte.id === 'cliente_nao_avisado' ? ALVO.alertasClientesParaAvisar : undefined}
              >
                <div className="al-grupo__cab">
                  <span className={`al-grupo__ponto al-grupo__ponto--${sev}`} aria-hidden="true" />
                  <h2 className="al-grupo__titulo">{g.fonte.titulo}</h2>
                </div>

                <div className="al-grupo__lista">
                  {visiveis.map(alerta => (
                    <div key={alerta.id} className="al-linha">
                      <span className={`al-linha__icone al-linha__icone--${alerta.severidade}`}>
                        {iconeDaFonte(alerta.fonte)}
                      </span>
                      <div className="al-linha__texto">
                        <div className="al-linha__titulo">{alerta.titulo}</div>
                        {alerta.detalhe && <div className="al-linha__detalhe">{alerta.detalhe}</div>}
                      </div>
                      <div className="al-linha__acoes">{renderAcoesDaLinha(alerta)}</div>
                    </div>
                  ))}
                </div>

                {excede && (
                  <div className="al-grupo__mais">
                    <button
                      type="button"
                      className="al-btn al-btn--ghost"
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
        </div>
      )}

      {/* Lista de adiados e dispensados */}
      {!loading && !erro && mostrarEscondidos && escondidos.length > 0 && (
        <section className="al-escondidos" aria-label="Alertas adiados e dispensados">
          <div className="al-escondidos__lista">
            {escondidos.map(a => (
              <div key={a.id} className="al-linha">
                <span className={`al-linha__icone al-linha__icone--${a.severidade}`}>
                  {iconeDaFonte(a.fonte)}
                </span>
                <div className="al-linha__texto">
                  <div className="al-linha__titulo">{a.titulo}</div>
                  <div className="al-linha__detalhe">
                    {textoDoEscondido(a)}
                  </div>
                </div>
                <div className="al-linha__acoes">
                  <button type="button" className="al-btn al-btn--secondary" onClick={() => void handleRestaurar(a.id)}>
                    Voltar a mostrar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Toast de desfazer */}
      {desfazer && (
        <div className="al-desfazer" role="status">
          <span>{desfazer.texto}</span>
          <button type="button" className="al-desfazer__btn" onClick={() => void handleRestaurar(desfazer.id)}>
            Desfazer
          </button>
        </div>
      )}

      <ModaisAlertas vista={vista} onRecarregar={onRecarregar} />
    </div>
  );
}