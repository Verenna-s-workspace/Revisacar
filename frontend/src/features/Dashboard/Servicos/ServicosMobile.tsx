import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Skeleton } from '../../../components/Skeleton';
import type { ServicoItem } from '../../../types/servico';
import { useVistaServicos } from './servicosComum';
import type { ServicosProps } from './servicosComum';
import {
  ActionSheet, Button, Modal, ModalBody, ModalChoices, ModalFooter, ModalHeader, ModalSection,
} from '../../../components/system';
import { Select } from '../../../components/inputs/Select';
import { IcBuscar, IcEditar, IcFiltros, IcLigar, IcLixeira, IcMais, IcReticencias, IcSetaEsq } from './icones';
import { formatBRL } from '../../../utils/formato';
import './servicosMobile.css';

interface ServicosMobileProps extends ServicosProps {
  onVoltar: () => void;
}

const POR_PAGINA = 12;

export function ServicosMobile({
  servicos,
  loading,
  erro,
  erroAcao,
  onLimparErroAcao,
  kitPorServicoId,
  onVoltar,
  onNovo,
  onEditar,
  onToggleAtivo,
  onExcluir,
}: ServicosMobileProps) {
  const {
    statusFiltro, setStatusFiltro, categoria, setCategoria, busca, setBusca,
    ativosCount, inativosCount, categoriasOrdenadas, filtrados, filtrosAtivosCount,
  } = useVistaServicos(servicos);
  const [limite, setLimite] = useState(POR_PAGINA);
  const [filtrosSheetAberto, setFiltrosSheetAberto] = useState(false);
  const [acaoItem, setAcaoItem] = useState<ServicoItem | null>(null);

  useEffect(() => {
    setLimite(POR_PAGINA);
  }, [statusFiltro, categoria, busca]);

  useEffect(() => {
    if (!filtrosSheetAberto && !acaoItem) return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setFiltrosSheetAberto(false);
        setAcaoItem(null);
      }
    };
    document.addEventListener('keydown', aoTeclar);
    return () => document.removeEventListener('keydown', aoTeclar);
  }, [filtrosSheetAberto, acaoItem]);

  const visiveis = filtrados.slice(0, limite);
  const restantes = filtrados.length - visiveis.length;

  const subtitulo =
    ativosCount === 1
      ? '1 serviço ativo · orçamentos'
      : `${ativosCount} serviços ativos · orçamentos`;

  return (
    <div className="svm-page">
      {/* Topo */}
      <header className="svm-topo">
        <div className="svm-barra">
          <button
            type="button"
            className="svm-voltar"
            onClick={onVoltar}
            aria-label="Voltar para a Visão Geral"
          >
            {IcSetaEsq}
          </button>

          <div className="rc-barra__titulos">
            <h1 className="svm-titulo">Catálogo de serviços</h1>
            <p className="svm-subtitulo">{loading ? 'Carregando serviços…' : subtitulo}</p>
          </div>

          <button
            type="button"
            className="svm-novo-btn"
            onClick={onNovo}
            aria-label="Novo serviço"
          >
            {IcMais}
          </button>
        </div>

        <div className="svm-busca-linha">
          <label className="rc-busca svm-busca">
            {IcBuscar}
            <input
              name="busca_servicos_mobile"
              type="search"
              value={busca}
              onChange={e => setBusca(e.target.value)}
              placeholder="Buscar serviço"
              aria-label="Buscar serviço"
              autoComplete="off"
              enterKeyHint="search"
            />
          </label>

          <Button
            variant="secondary"
            size="lg"
            className="sys-btn--fixo"
            aria-haspopup="dialog"
            onClick={() => setFiltrosSheetAberto(true)}
          >
            {IcFiltros}
            Filtros
            {filtrosAtivosCount > 0 && (
              <span className="svm-filtros-btn__contador">{filtrosAtivosCount}</span>
            )}
          </Button>
        </div>

        <div className="rc-filtros" role="group" aria-label="Filtros rápidos">
          <Button
            variant="chip"
            size="lg"
            selected={statusFiltro === 'ativos'}
            onClick={() => setStatusFiltro(prev => (prev === 'ativos' ? 'todos' : 'ativos'))}
          >
            Ativos
            <span className="svm-chip__qtd">{ativosCount}</span>
          </Button>

          <Button
            variant="chip"
            size="lg"
            selected={statusFiltro === 'inativos'}
            onClick={() => setStatusFiltro(prev => (prev === 'inativos' ? 'todos' : 'inativos'))}
          >
            Inativos
            <span className="svm-chip__qtd">{inativosCount}</span>
          </Button>
        </div>
      </header>

      {erro && (
        <div className="svm-aviso" role="alert">
          <span>{erro}</span>
        </div>
      )}

      {erroAcao && (
        <div className="svm-aviso" role="alert">
          <span>{erroAcao}</span>
          <button type="button" className="svm-aviso__fechar" onClick={onLimparErroAcao}>
            Fechar
          </button>
        </div>
      )}

      {/* Lista */}
      <section className="svm-lista" aria-label="Lista de serviços" aria-busy={loading}>
        {loading ? (
          <div className="svm-carregando">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} h={72} r={6} />
            ))}
          </div>
        ) : filtrados.length === 0 ? (
          <div className="svm-vazio">
            <strong>Nenhum serviço encontrado</strong>
            <span>
              {busca || filtrosAtivosCount > 0
                ? 'Ajuste a busca ou os filtros aplicados.'
                : 'Cadastre o primeiro serviço do catálogo para começar.'}
            </span>
          </div>
        ) : (
          <>
            <ul className="rc-itens">
              {visiveis.map(s => {
                const kitNome = kitPorServicoId.get(s.id);
                return (
                  <li
                    key={s.id}
                    className={`svm-cartao${s.ativo ? '' : ' svm-cartao--inativo'}`}
                    onClick={() => onEditar(s)}
                  >
                    <div className="svm-linha1">
                      <div className="svm-titulo-bloco">
                        <span className="svm-nome">{s.nome}</span>
                        {kitNome && <span className="svm-kit">Kit: {kitNome}</span>}
                      </div>
                      <span className="svm-preco">{formatBRL(s.preco)}</span>
                    </div>

                    <div className="svm-linha2">
                      <span className="svm-meta">
                        {s.categoria} · {s.duracao}
                      </span>

                      <div className="svm-controles" onClick={e => e.stopPropagation()}>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={s.ativo}
                          aria-label={`${s.nome}: ${s.ativo ? 'Ativo' : 'Inativo'}`}
                          className="svm-situacao-btn"
                          onClick={() => onToggleAtivo(s.id)}
                        >
                          <span className="svm-switch" aria-hidden="true">
                            <span className="svm-switch__thumb" />
                          </span>
                          <span className="svm-situacao-rotulo">{s.ativo ? 'Ativo' : 'Inativo'}</span>
                        </button>

                        <button
                          type="button"
                          className="svm-mais"
                          aria-label={`Mais ações de ${s.nome}`}
                          aria-haspopup="dialog"
                          onClick={() => setAcaoItem(s)}
                        >
                          {IcReticencias}
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            {restantes > 0 && (
              <Button
                variant="secondary"
                size="lg"
                className="sys-btn--pagina"
                onClick={() => setLimite(l => l + POR_PAGINA)}
              >
                Mostrar mais {Math.min(restantes, POR_PAGINA)}
              </Button>
            )}
          </>
        )}
      </section>

      {/* Sheet de filtros */}
      {filtrosSheetAberto && createPortal(
        <Modal size="sm" onClose={() => setFiltrosSheetAberto(false)}>
          <ModalHeader icon={IcFiltros} title="Filtros" description="Refine o catálogo de serviços." />

          <ModalBody>
            <ModalSection title="Situação">
              <ModalChoices
                label="Situação do serviço"
                value={statusFiltro}
                options={[
                  { value: 'todos', label: 'Todos' },
                  { value: 'ativos', label: 'Somente ativos' },
                  { value: 'inativos', label: 'Somente inativos' },
                ]}
                onChange={setStatusFiltro}
              />
            </ModalSection>

            <ModalSection title="Categoria">
              <Select
                name="servicos_categoria_filtro"
                label="Categoria"
                value={categoria}
                onChangeValue={setCategoria}
                options={[
                  { value: 'todas', label: 'Todas as categorias' },
                  ...categoriasOrdenadas.map(c => ({ value: c.nome, label: `${c.nome} (${c.qtd})` })),
                ]}
              />
            </ModalSection>
          </ModalBody>

          <ModalFooter
            hint={
              <Button
                variant="ghost"
                size="sm"
                onClick={() => { setStatusFiltro('todos'); setCategoria('todas'); }}
                disabled={statusFiltro === 'todos' && categoria === 'todas'}
              >
                Limpar filtros
              </Button>
            }
          >
            <Button variant="primary" onClick={() => setFiltrosSheetAberto(false)}>Aplicar</Button>
          </ModalFooter>
        </Modal>,
        document.body,
      )}

      {/* Sheet de ações do serviço */}
      {acaoItem && (
        <ActionSheet
          title={acaoItem.nome}
          onClose={() => setAcaoItem(null)}
          actions={[
            { label: 'Editar serviço', icon: IcEditar, onSelect: () => { const alvo = acaoItem; setAcaoItem(null); onEditar(alvo); } },
            { label: acaoItem.ativo ? 'Desativar serviço' : 'Ativar serviço', icon: IcLigar, onSelect: () => { const id = acaoItem.id; setAcaoItem(null); onToggleAtivo(id); } },
            { label: 'Excluir serviço', icon: IcLixeira, tone: 'danger', onSelect: () => { const alvo = acaoItem; setAcaoItem(null); onExcluir(alvo); } },
          ]}
        />
      )}
    </div>
  );
}