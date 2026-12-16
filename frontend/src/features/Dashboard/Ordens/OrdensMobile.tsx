import { useEffect, useMemo, useRef, useState } from 'react';
import { Skeleton } from '../../../components/Skeleton';
import { Valor } from '../../../components/Privacidade';
import { usePermissions } from '../../../hooks/usePermissions';
import { useDeslizarParaAcoes } from '../../../hooks/useDeslizarParaAcoes';
import type { OrdemRow } from '../../../types/dashboard';
import { Placa } from '../../../components/placa/Placa';
import { StatusOS } from '../../../components/system/SeloStatus';
import { IcBuscar, IcEditar, IcLixeira } from './icones';
import {
  FILTROS_MOBILE, ROTULO_FILTRO_MOBILE, ROTULO_SECAO,
  maisRecentesPrimeiro, mecanicoDaOrdem, noFiltroMobile, noPatio, ordemCombinaComBusca, secaoDaData, valorDaLinha,
} from './ordensUtils';
import { formatBRL } from '../../../utils/formato';
import type { FiltroMobile, SecaoData } from './ordensUtils';
import './ordensMobile.css';

import { Button } from '../../../components/system';
interface Props {
  ordens: OrdemRow[];
  loading: boolean;
  onAbrir: (o: OrdemRow) => void;
  onEditar: (id: string) => void;
  onExcluir: (id: string) => void;
  excluindoId: string | null;
}

const POR_PAGINA = 20;
/** Largura da área de ações que aparece ao deslizar a linha para a esquerda. */
const LARGURA_ACOES = 144;
const ORDEM_SECOES: SecaoData[] = ['recentes', 'semana', 'antigas'];

export function OrdensMobile({ ordens, loading, onAbrir, onEditar, onExcluir, excluindoId }: Props) {
  const { can } = usePermissions();
  const verValor = can('financeiro.ver');

  const [filtro, setFiltro] = useState<FiltroMobile>('todas');
  const [busca, setBusca] = useState('');
  const [limite, setLimite] = useState(POR_PAGINA);
  const { aberto, setAberto, estadoDoItem, aoPressionar, aoMover, aoSoltar, aoTocar } = useDeslizarParaAcoes('osm-item--aberta');

  const buscaRef = useRef<HTMLInputElement>(null);

  const buscando = busca.trim().length > 0;
  // Enquanto há texto na busca ela procura em TODAS as ordens (o chip não esconde resultado).
  const filtroEfetivo: FiltroMobile = buscando ? 'todas' : filtro;

  const contagem = useMemo(
    () => Object.fromEntries(FILTROS_MOBILE.map(f => [f, ordens.filter(o => noFiltroMobile(o, f)).length])) as Record<FiltroMobile, number>,
    [ordens],
  );
  const noPatioAgora = useMemo(() => ordens.filter(noPatio).length, [ordens]);

  const filtradas = useMemo(() => {
    return maisRecentesPrimeiro(ordens.filter(o => noFiltroMobile(o, filtroEfetivo) && ordemCombinaComBusca(o, busca)));
  }, [ordens, busca, filtroEfetivo]);

  useEffect(() => { setLimite(POR_PAGINA); setAberto(null); }, [filtro, busca, setAberto]);

  const visiveis = filtradas.slice(0, limite);
  const restantes = filtradas.length - visiveis.length;

  const secoes = useMemo(() => {
    const agora = new Date();
    const grupos: Record<SecaoData, OrdemRow[]> = { recentes: [], semana: [], antigas: [] };
    for (const o of visiveis) grupos[secaoDaData(o.created_at, agora)].push(o);
    return ORDEM_SECOES.filter(s => grupos[s].length > 0).map(s => ({ id: s, itens: grupos[s] }));
  }, [visiveis]);

  const focarBusca = () => {
    buscaRef.current?.scrollIntoView({ block: 'nearest' });
    buscaRef.current?.focus();
  };

  return (
    <div className="osm-page">
      {/* Topo: título + busca */}
      <header className="osm-topo">
        <div className="osm-barra">
          <div className="rc-barra__titulos">
            <h1 className="osm-titulo">Ordens</h1>
            <p className="osm-subtitulo">
              {ordens.length} {ordens.length === 1 ? 'ordem' : 'ordens'} · {noPatioAgora} na oficina
            </p>
          </div>
          <button type="button" className="osm-acao" aria-label="Buscar ordens" onClick={focarBusca}>
            {IcBuscar}
          </button>
        </div>

        <div className="osm-busca-linha">
          <label className="rc-busca osm-busca">
            {IcBuscar}
            <input
              ref={buscaRef}
              name="busca_ordens"
              type="search"
              value={busca}
              onChange={e => setBusca(e.target.value)}
              placeholder="Buscar nº, cliente ou placa"
              aria-label="Buscar ordens por número, cliente ou placa"
              autoComplete="off"
              enterKeyHint="search"
            />
          </label>
        </div>

        <div className="rc-filtros" role="group" aria-label="Filtrar por status">
          {FILTROS_MOBILE.map(f => (
            <Button
              variant="chip"
              size="lg"
              key={f}
              selected={!buscando && filtro === f}
              onClick={() => { setBusca(''); setFiltro(f); }}
            >
              {ROTULO_FILTRO_MOBILE[f]}
              <span className="osm-chip__qtd">{contagem[f]}</span>
            </Button>
          ))}
        </div>
      </header>

      {/* Lista */}
      <section className="osm-lista" aria-label="Lista de ordens de serviço" aria-busy={loading}>
        {loading ? (
          <div className="rc-carregando-mobile">
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} h={66} r={6} />)}
          </div>
        ) : filtradas.length === 0 ? (
          <div className="osm-vazio">
            <strong>Nenhuma ordem encontrada</strong>
            <span>{buscando ? 'Tente outro número, nome ou placa' : 'Nenhuma OS neste filtro'}</span>
          </div>
        ) : (
          <>
            {secoes.map(secao => (
              <div key={secao.id}>
                <h2 className="osm-secao">{ROTULO_SECAO[secao.id]}</h2>
                <ul className="osm-itens">
                  {secao.itens.map(o => {
                    const valor = valorDaLinha(o);
                    const mec = mecanicoDaOrdem(o);
                    const detalhe = [o.modelo, mec ?? (o.status === 'aprovada' ? 'sem mecânico' : '')].filter(Boolean).join(' · ');
                    const { mostraAcoes, x, arrastando } = estadoDoItem(o.id, LARGURA_ACOES);
                    return (
                      <li key={o.id} className={`osm-item${aberto === o.id ? ' osm-item--aberta' : ''}`}>
                        {mostraAcoes && (
                          <div className="rc-acoes" style={{ width: LARGURA_ACOES }}>
                            <button type="button" className="rc-acoes__btn osm-acoes__btn" onClick={() => { setAberto(null); onEditar(o.id); }}>
                              {IcEditar}
                              Editar
                            </button>
                            <button
                              type="button"
                              className="rc-acoes__btn osm-acoes__btn osm-acoes__btn--perigo"
                              disabled={excluindoId === o.id}
                              onClick={() => { setAberto(null); onExcluir(o.id); }}
                            >
                              {IcLixeira}
                              Excluir
                            </button>
                          </div>
                        )}
                        <div
                          className="osm-cartao"
                          role="button"
                          tabIndex={0}
                          aria-label={`Abrir OS ${o.os_num} de ${o.cliente}`}
                          style={{ transform: `translateX(${x}px)`, transition: arrastando ? 'none' : undefined }}
                          onPointerDown={e => aoPressionar(e, o.id, LARGURA_ACOES)}
                          onPointerMove={aoMover}
                          onPointerUp={aoSoltar}
                          onPointerCancel={aoSoltar}
                          onClick={() => aoTocar(() => onAbrir(o))}
                          onKeyDown={e => {
                            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); aoTocar(() => onAbrir(o)); }
                          }}
                        >
                          <div className="osm-linha1">
                            <span className="osm-os">#{o.os_num}</span>
                            <StatusOS status={o.status} />
                          </div>
                          <div className="osm-linha2">
                            <Placa placa={o.placa} />
                            <div className="osm-cliente">
                              <span className="osm-cliente__nome">{o.cliente}</span>
                              <span className="osm-cliente__detalhe">{detalhe || '—'}</span>
                            </div>
                            {verValor && (
                              <span className="osm-valor">
                                {valor === null ? '—' : <Valor texto={formatBRL(valor)} />}
                              </span>
                            )}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}

            {restantes > 0 && (
              <Button variant="secondary" size="lg" className="sys-btn--pagina" onClick={() => setLimite(l => l + POR_PAGINA)}>
                Mostrar mais {Math.min(restantes, POR_PAGINA)}
              </Button>
            )}
          </>
        )}
      </section>
    </div>
  );
}