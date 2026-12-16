import { useEffect, useState } from 'react';
import { useDeslizarParaAcoes } from '../../../hooks/useDeslizarParaAcoes';
import { ActionSheet, Button } from '../../../components/system';
import { Skeleton } from '../../../components/Skeleton';
import { Placa } from '../../../components/placa/Placa';
import { VEICULO_STATUS_CONFIG } from './StatusBadge';
import { CATEGORIA_LABEL } from '../../../utils/veiculos_utils';
import type { VeiculoCadastrado, VeiculoStatus } from '../../../types/veiculo';
import { VeiculoFoto } from './VeiculoFoto';
import { CLASSE_STATUS, ROTULO_STATUS, resumoFiltros, useUltimaOSPorVeiculo } from './veiculosComum';
import type { VeiculosProps } from './veiculosComum';
import {
  IcBuscar,
  IcDesvincular,
  IcEditar,
  IcFechar,
  IcFiltros,
  IcLixeira,
  IcMais,
  IcOlho,
  IcReticencias,
  IcSetaEsq,
  IcUsuario,
} from './icones';
import { formatarDataOS } from '../../../utils/formato';
import '../../../components/system/Status.css';
import './veiculosMobile.css';
import { formatKmComUnidade } from '../../../utils/formato';

const POR_PAGINA = 20;
const LARGURA_ACOES = 144;

interface VeiculosMobileProps extends VeiculosProps {
  onVoltar: () => void;
}

export function VeiculosMobile({
  veiculos,
  totalVeiculos,
  stats,
  ordens,
  loading,
  erro,
  search,
  filtros,
  onVoltar,
  onSearch,
  onFiltros,
  onOpenFilters,
  onClearFilters,
  onRecarregar,
  onNovoVeiculo,
  onView,
  onEdit,
  onChangeOwner,
  onUnlinkOwner,
  onDelete,
  onNovaOS,
}: VeiculosMobileProps) {
  const [limite, setLimite] = useState(POR_PAGINA);
  const { aberto, setAberto, estadoDoItem, aoPressionar, aoMover, aoSoltar, aoTocar } = useDeslizarParaAcoes('vem-item--aberta');
  const [acaoItem, setAcaoItem] = useState<VeiculoCadastrado | null>(null);

  const { hasActiveFilters, qtdFiltros } = resumoFiltros(filtros, search);

  const ultimaOSPorVeiculo = useUltimaOSPorVeiculo(ordens);

  useEffect(() => {
    setLimite(POR_PAGINA);
    setAberto(null);
  }, [filtros, search, setAberto]);

  useEffect(() => {
    if (!acaoItem) return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAcaoItem(null);
    };
    document.addEventListener('keydown', aoTeclar);
    return () => document.removeEventListener('keydown', aoTeclar);
  }, [acaoItem]);

  const visiveis = veiculos.slice(0, limite);
  const restantes = veiculos.length - visiveis.length;

  const chips: { id: VeiculoStatus | 'todos'; rotulo: string; qtd: number }[] = [
    { id: 'todos', rotulo: 'Todos', qtd: stats.total },
    { id: 'na_oficina', rotulo: 'Em serviço', qtd: stats.naOficina },
    { id: 'aguardando_aprovacao', rotulo: 'Aguardando', qtd: stats.aguardandoAprovacao },
    { id: 'pronto_entrega', rotulo: 'Prontos', qtd: stats.prontoEntrega },
  ];

  const subtitulo = `${totalVeiculos} ${totalVeiculos === 1 ? 'veículo' : 'veículos'} · ${stats.naOficinaTotal} na oficina`;

  return (
    <div className="vem-page">
      {/* Topo */}
      <header className="vem-topo">
        <div className="vem-barra">
          <button
            type="button"
            className="vem-voltar"
            onClick={onVoltar}
            aria-label="Voltar para a Visão Geral"
          >
            {IcSetaEsq}
          </button>

          <div className="rc-barra__titulos">
            <h1 className="vem-titulo">Veículos</h1>
            <p className="vem-subtitulo">{loading ? 'Carregando veículos…' : subtitulo}</p>
          </div>

          <button
            type="button"
            className="vem-acao"
            onClick={onNovoVeiculo}
            aria-label="Cadastrar veículo"
          >
            {IcMais}
          </button>
        </div>

        <div className="rc-busca-linha">
          <label className="rc-busca vem-busca">
            {IcBuscar}
            <input
              name="busca_veiculos_mobile"
              type="search"
              value={search}
              onChange={e => onSearch(e.target.value)}
              placeholder="Buscar placa, modelo ou dono"
              aria-label="Buscar veículos por placa, marca, modelo ou proprietário"
              autoComplete="off"
              enterKeyHint="search"
            />
          </label>

          <Button
            variant="secondary"
            size="lg"
            className="sys-btn--fixo"
            aria-haspopup="dialog"
            onClick={onOpenFilters}
          >
            {IcFiltros}
            Filtros
            {qtdFiltros > 0 && <span className="vem-filtros-btn__contador">{qtdFiltros}</span>}
          </Button>
        </div>

        <div className="rc-filtros" role="group" aria-label="Filtrar veículos por situação">
          {chips.map(c => (
            <Button
              variant="chip"
              size="lg"
              key={c.id}
              selected={filtros.status === c.id}
              onClick={() => onFiltros({ ...filtros, status: c.id })}
            >
              {c.rotulo}
              <span className="vem-chip__qtd">{c.qtd}</span>
            </Button>
          ))}

          {filtros.categoria !== 'todas' && (
            <Button
              variant="chip"
              size="lg"
              className="sys-btn--removivel"
              onClick={() => onFiltros({ ...filtros, categoria: 'todas' })}
            >
              {CATEGORIA_LABEL[filtros.categoria]}
              {IcFechar}
            </Button>
          )}

          {filtros.vinculo !== 'todos' && (
            <Button
              variant="chip"
              size="lg"
              className="sys-btn--removivel"
              onClick={() => onFiltros({ ...filtros, vinculo: 'todos' })}
            >
              {filtros.vinculo === 'com' ? 'Com proprietário' : 'Sem proprietário'}
              {IcFechar}
            </Button>
          )}
        </div>
      </header>

      {erro && !loading && (
        <div className="rc-aviso-mobile os-status--recusada" role="alert">
          <span>{erro}</span>
          <button type="button" className="vem-aviso__btn" onClick={onRecarregar}>
            Tentar novamente
          </button>
        </div>
      )}

      {/* Lista */}
      <section className="vem-lista" aria-label="Lista de veículos" aria-busy={loading}>
        {loading ? (
          <div className="rc-carregando-mobile">
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} h={72} r={6} />)}
          </div>
        ) : visiveis.length === 0 ? (
          <div className="vem-vazio">
            <strong>{totalVeiculos > 0 ? 'Nenhum veículo encontrado' : 'Nenhum veículo cadastrado'}</strong>
            <span>
              {totalVeiculos > 0
                ? 'Ajuste a busca ou os filtros aplicados.'
                : 'Comece cadastrando o primeiro veículo da oficina.'}
            </span>
            {hasActiveFilters ? (
              <button type="button" className="vem-vazio__btn" onClick={onClearFilters}>
                Limpar filtros
              </button>
            ) : (
              <button type="button" className="vem-vazio__btn vem-vazio__btn--primario" onClick={onNovoVeiculo}>
                Cadastrar veículo
              </button>
            )}
          </div>
        ) : (
          <>
            <ul className="rc-itens">
              {visiveis.map(v => {
                const titulo = `${[v.marca, v.modelo].filter(Boolean).join(' ')}${v.ano ? ` · ${v.ano}` : ''}`;
                const ultimaOS = ultimaOSPorVeiculo(v);
                const dataOS = formatarDataOS(ultimaOS?.created_at);
                const metaTopo = [formatKmComUnidade(v.quilometragem), dataOS ? `OS ${dataOS}` : null].filter(Boolean).join(' · ');
                const detalhe = [v.proprietario?.nome || 'Sem proprietário', CATEGORIA_LABEL[v.categoria]].filter(Boolean).join(' · ');
                const statusLabel = ROTULO_STATUS[v.status] ?? VEICULO_STATUS_CONFIG[v.status].label;

                const { mostraAcoes, x, arrastando } = estadoDoItem(v.id, LARGURA_ACOES);

                return (
                  <li key={v.id} className={`vem-item${aberto === v.id ? ' vem-item--aberta' : ''}`}>
                    {mostraAcoes && (
                      <div className="rc-acoes" style={{ width: LARGURA_ACOES }}>
                        <button
                          type="button"
                          className="rc-acoes__btn vem-acoes__btn"
                          onClick={() => { setAberto(null); onEdit(v); }}
                        >
                          {IcEditar}
                          Editar
                        </button>
                        <button
                          type="button"
                          className="rc-acoes__btn vem-acoes__btn vem-acoes__btn--perigo"
                          onClick={() => { setAberto(null); onDelete(v); }}
                        >
                          {IcLixeira}
                          Excluir
                        </button>
                      </div>
                    )}

                    <div
                      className="vem-cartao"
                      role="button"
                      tabIndex={0}
                      aria-label={`Visualizar ${v.marca} ${v.modelo} (${v.placa})`}
                      style={{ transform: `translateX(${x}px)`, transition: arrastando ? 'none' : undefined }}
                      onPointerDown={e => aoPressionar(e, v.id, LARGURA_ACOES)}
                      onPointerMove={aoMover}
                      onPointerUp={aoSoltar}
                      onPointerCancel={aoSoltar}
                      onClick={() => aoTocar(() => onView(v))}
                      onKeyDown={e => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          aoTocar(() => onView(v));
                        }
                      }}
                    >
                      <div className="vem-linha1">
                        <span className={`os-status ${CLASSE_STATUS[v.status]}`.trim()}>
                          <span className="os-status__dot" aria-hidden="true" />
                          {statusLabel}
                        </span>
                        <span className="vem-meta-topo">{metaTopo}</span>
                        <button
                          type="button"
                          className="vem-mais-btn"
                          aria-label={`Mais ações de ${v.marca} ${v.modelo}`}
                          aria-haspopup="dialog"
                          onPointerDown={e => e.stopPropagation()}
                          onClick={e => { e.stopPropagation(); setAberto(null); setAcaoItem(v); }}
                        >
                          {IcReticencias}
                        </button>
                      </div>

                      <div className="vem-linha2">
                        <VeiculoFoto src={v.fotoPrincipal} categoria={v.categoria} />
                        <div className="vem-info">
                          <span className="vem-info__nome">{titulo}</span>
                          <span className="vem-info__detalhe">{detalhe}</span>
                        </div>
                        <div className="vem-placa-wrap">
                          <Placa placa={v.placa} />
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            {restantes > 0 && (
              <Button variant="secondary" size="lg" className="sys-btn--pagina" onClick={() => setLimite(l => l + POR_PAGINA)}>
                Mostrar mais {Math.min(restantes, POR_PAGINA)}
              </Button>
            )}
          </>
        )}
      </section>

      {/* Sheet de ações do veículo */}
      {acaoItem && (
        <ActionSheet
          title={`${acaoItem.marca} ${acaoItem.modelo}`}
          description={`${acaoItem.placa} · ${acaoItem.proprietario?.nome || 'Sem proprietário'}`}
          onClose={() => setAcaoItem(null)}
          actions={[
            { label: 'Visualizar detalhes', icon: IcOlho, onSelect: () => { const v = acaoItem; setAcaoItem(null); onView(v); } },
            { label: 'Editar veículo', icon: IcEditar, onSelect: () => { const v = acaoItem; setAcaoItem(null); onEdit(v); } },
            { label: 'Nova OS', icon: IcMais, onSelect: () => { const v = acaoItem; setAcaoItem(null); onNovaOS(v); } },
            { label: acaoItem.proprietario ? 'Alterar proprietário' : 'Vincular proprietário', icon: IcUsuario, onSelect: () => { const v = acaoItem; setAcaoItem(null); onChangeOwner(v); } },
            ...(acaoItem.proprietario
              ? [{ label: 'Desvincular proprietário', icon: IcDesvincular, onSelect: () => { const v = acaoItem; setAcaoItem(null); onUnlinkOwner(v); } }]
              : []),
            { label: 'Excluir veículo', icon: IcLixeira, tone: 'danger', onSelect: () => { const v = acaoItem; setAcaoItem(null); onDelete(v); } },
          ]}
        />
      )}
    </div>
  );
}