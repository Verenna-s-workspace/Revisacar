import { usePrivacidade } from '../../../context/PrivacidadeContext';
import { GraficoPrivado, MASCARA_PERCENTUAL, Valor } from '../../../components/Privacidade';
import { ALVO } from '../../../utils/destaque';
import { formatBRL } from '../../../utils/dashboard';
import { formatarNumero } from '../../../utils/relatorios';
import { derivadosRelatorio, formatarMedia, textoVariacao } from './relatoriosComum';
import type { RelatoriosProps } from './relatoriosComum';
import { Sparkline } from './relatoriosSparkline';
import { RelatoriosHeader } from './relatoriosHeader';
import { FaturamentoGraficoDesktop, OrdensGraficoDesktop } from './relatoriosGraficos';
import { DestaquesPeriodo } from './destaquesPeriodo';
import { IcCaixa, IcChave, IcVazio } from './relatoriosIcones';
import '../../../components/system/Status.css';
import './relatorios.css';

interface KpiProps {
  id?: string;
  rotulo: string;
  valor: string;
  variacao: number | null;
  spark?: number[];
  monetario?: boolean;
  destaque?: boolean;
  oculto: boolean;
}

function Kpi({ id, rotulo, valor, variacao, spark, monetario = false, destaque = false, oculto }: KpiProps) {
  const mascarar = monetario && oculto;
  const positiva = variacao !== null && variacao >= 0;

  return (
    <div className={`rel-kpi${destaque ? ' rel-kpi--destaque' : ''}`} data-destaque-id={id}>
      <span className='rel-kpi__rotulo'>{rotulo}</span>
      <div className='rel-kpi__corpo'>
        <div className='rel-kpi__dados'>
          <span className='rel-kpi__valor'>
            {monetario ? <Valor texto={valor} /> : valor}
          </span>
          <span className='rel-kpi__contexto'>
            {variacao === null ? (
              'Sem comparação no período anterior'
            ) : (
              <>
                <span
                  className={
                    mascarar
                      ? undefined
                      : positiva
                        ? 'rel-kpi__delta--ok'
                        : 'rel-kpi__delta--perigo'
                  }
                >
                  {monetario ? (
                    <Valor
                      texto={textoVariacao(variacao)}
                      mascara={MASCARA_PERCENTUAL}
                    />
                  ) : (
                    textoVariacao(variacao)
                  )}
                </span>{' '}
                vs. período anterior
              </>
            )}
          </span>
        </div>
        {spark && <Sparkline dados={spark} oculto={mascarar} classe='rel-kpi__spark' />}
      </div>
    </div>
  );
}

interface RelatoriosVistaProps extends RelatoriosProps {
  /** Abaixo de 980 px: cabeçalho com "voltar", KPIs em duas colunas e cartões empilhados. */
  mobile: boolean;
  onVoltar: () => void;
}

export function RelatoriosVista({
  carregando,
  carregandoEstoque,
  erro,
  filtro,
  onFiltroChange,
  intervaloAtual,
  kpis,
  serieFaturamento,
  serieOrdens,
  servicosMaisRealizados,
  itensEstoqueMovimentados,
  mediaDiaria,
  faturamentoOrigem,
  temDadosNoPeriodo,
  onRecarregar,
  onGoToEstoque,
  mobile,
  onVoltar,
}: RelatoriosVistaProps) {
  const { oculto } = usePrivacidade();

  const { sparkFaturamento, sparkOrdens, sparkTicket, maiorServico, maiorEstoque, itensComId } = derivadosRelatorio({
    serieFaturamento, serieOrdens, servicosMaisRealizados, itensEstoqueMovimentados,
  });

  const cartaoFaturamento = (
    <section className='rel-card' data-destaque-id={ALVO.relGraficoFaturamento}>
      <div className='rel-card__cab'>
        <div className='rel-card__titulos'>
          <h2 className='rel-card__titulo'>Faturamento</h2>
          <p className='rel-card__sub'>
            {faturamentoOrigem === 'financeiro'
              ? 'Entradas lançadas no Financeiro (exceto canceladas), por período, comparado ao período anterior.'
              : 'Valor estimado das OS finalizadas (ainda sem entradas no Financeiro), por período, comparado ao período anterior.'}
          </p>
        </div>
      </div>
      <div className='rel-card__corpo'>
        {carregando ? (
          <div className='rel-esqueleto' style={{ width: '100%', height: mobile ? 224 : 248 }} />
        ) : (
          <GraficoPrivado>
            <FaturamentoGraficoDesktop dados={serieFaturamento} height={mobile ? 200 : 224} compacto={mobile} />
          </GraficoPrivado>
        )}
      </div>
    </section>
  );

  const cartaoOrdens = (
    <section className='rel-card' data-destaque-id={ALVO.relGraficoOs}>
      <div className='rel-card__cab'>
        <div className='rel-card__titulos'>
          <h2 className='rel-card__titulo'>Ordens de serviço</h2>
          <p className='rel-card__sub'>
            Quantidade de OS abertas por período, comparado ao período anterior.
          </p>
        </div>
      </div>
      <div className='rel-card__corpo'>
        {carregando ? (
          <div className='rel-esqueleto' style={{ width: '100%', height: mobile ? 224 : 248 }} />
        ) : (
          <OrdensGraficoDesktop dados={serieOrdens} height={mobile ? 200 : 224} compacto={mobile} />
        )}
      </div>
    </section>
  );

  const cartaoServicos = (
    <section className='rel-card' data-destaque-id={ALVO.relServicosMaisRealizados}>
      <div className='rel-card__cab'>
        <div className='rel-card__titulos'>
          <h2 className='rel-card__titulo'>Serviços mais realizados</h2>
          <p className='rel-card__sub'>
            Serviços mais frequentes entre as OS finalizadas no período (quantidade e % do total).
          </p>
        </div>
        <span className='rel-card__icone' aria-hidden='true'>{IcChave}</span>
      </div>
      {carregando ? (
        <div className='rel-card__corpo'>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className='rel-esqueleto' style={{ width: '100%', height: 26 }} />
          ))}
        </div>
      ) : servicosMaisRealizados.length === 0 ? (
        <div className='rel-card__vazio'>
          Nenhum serviço registrado em OS finalizadas neste período.
        </div>
      ) : (
        <div className='rel-card__corpo'>
          <ul className='rel-lista-barras'>
            {servicosMaisRealizados.map((s, i) => {
              const pctLargura = Math.min(100, (s.quantidade / maiorServico) * 100);
              return (
                <li key={s.nome} className='rel-barra-item'>
                  <div className='rel-barra-item__topo'>
                    <span className='rel-barra-item__nome'>{s.nome}</span>
                    <span className='rel-barra-item__valor'>
                      {formatarNumero(s.quantidade)} OS · {s.percentual.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%
                    </span>
                  </div>
                  <div className='rel-barra' aria-hidden='true'>
                    <div
                      className={`rel-barra__fill${i === 0 ? ' rel-barra__fill--destaque' : ''}`}
                      style={{ width: `${pctLargura}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );

  const cartaoEstoque = (
    <section className='rel-card'>
      <div className='rel-card__cab'>
        <div className='rel-card__titulos'>
          <h2 className='rel-card__titulo'>Itens de estoque mais movimentados</h2>
          <p className='rel-card__sub'>
            Peças com mais saída de estoque no período (quantidade e % do total).
          </p>
        </div>
        <span className='rel-card__icone' aria-hidden='true'>{IcCaixa}</span>
      </div>
      {carregando || carregandoEstoque ? (
        <div className='rel-card__corpo'>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className='rel-esqueleto' style={{ width: '100%', height: 26 }} />
          ))}
        </div>
      ) : itensEstoqueMovimentados.length === 0 ? (
        <div className='rel-card__vazio'>
          Nenhuma movimentação de estoque neste período.
        </div>
      ) : (
        <div className='rel-card__corpo'>
          <ul className='rel-lista-barras'>
            {itensEstoqueMovimentados.map((item, i) => {
              const pctLargura = Math.min(100, (item.quantidade / maiorEstoque) * 100);
              return (
                <li key={item.nome} className='rel-barra-item'>
                  <div className='rel-barra-item__topo'>
                    <span className='rel-barra-item__nome'>{item.nome}</span>
                    <span className='rel-barra-item__valor'>
                      {formatarNumero(item.quantidade)} un. · {item.percentual.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%
                    </span>
                  </div>
                  <div className='rel-barra' aria-hidden='true'>
                    <div
                      className={`rel-barra__fill${i === 0 ? ' rel-barra__fill--destaque' : ''}`}
                      style={{ width: `${pctLargura}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );

  const cartaoDestaques = !carregando && !carregandoEstoque && itensComId.length > 0 && (
    <DestaquesPeriodo
      itens={itensComId}
      onVerItem={(nome) => onGoToEstoque?.({ search: nome })}
    />
  );

  const semDados = (
    <section className='rel-card'>
      <div className='rel-vazio'>
        <span className='rel-vazio__icone'>{IcVazio}</span>
        <strong>Nenhum dado neste período</strong>
        <span>
          Ainda não há dados suficientes para gerar relatórios no intervalo selecionado. Tente escolher um período maior.
        </span>
      </div>
    </section>
  );

  const GradeKpis = mobile ? 'section' : 'div';

  return (
    <div className={`rel-page${mobile ? ' rel-page--mobile' : ''}`}>
      <RelatoriosHeader
        filtro={filtro}
        intervaloAtual={intervaloAtual}
        onChange={onFiltroChange}
        mobile={mobile}
        onVoltar={onVoltar}
      />

      {erro && !carregando && (
        <div className='rel-aviso os-status--recusada' role='alert'>
          <p>{erro}</p>
          <button
            type='button'
            className={mobile ? 'rel-aviso__btn' : 'rel-btn rel-btn--secundario rel-btn--sm'}
            onClick={onRecarregar}
          >
            Tentar novamente
          </button>
        </div>
      )}

      {!erro && !carregando && !temDadosNoPeriodo && (
        mobile ? <div className='rel-conteudo'>{semDados}</div> : semDados
      )}

      {(carregando || (!erro && temDadosNoPeriodo)) && (
        <div className={`rel-conteudo${carregando ? ' rel-conteudo--carregando' : ''}`} aria-busy={carregando}>
          {/* KPIs */}
          {carregando ? (
            <div className='rel-kpis'>
              {Array.from({ length: !mobile && mediaDiaria ? 4 : 3 }).map((_, i) => {
                const grande = mobile && i === 0;
                const [rotulo, valor, altura, contexto] = !mobile
                  ? [96, 148, 32, 132]
                  : grande
                    ? [96, 168, 34, 140]
                    : [84, 96, 26, 112];
                return (
                  <div key={i} className={`rel-kpi${grande ? ' rel-kpi--destaque' : ''}`}>
                    <div className='rel-esqueleto' style={{ width: rotulo, height: 14 }} />
                    <div className='rel-esqueleto' style={{ width: valor, height: altura }} />
                    <div className='rel-esqueleto' style={{ width: contexto, height: 14 }} />
                  </div>
                );
              })}
            </div>
          ) : (
            <GradeKpis className='rel-kpis' aria-label={mobile ? 'Indicadores do período' : undefined}>
              <Kpi
                id={ALVO.relKpiFaturamento}
                rotulo='Faturamento'
                valor={formatBRL(kpis.faturamento.atual)}
                variacao={kpis.faturamento.variacaoPercentual}
                spark={sparkFaturamento}
                monetario
                destaque={mobile}
                oculto={oculto}
              />
              <Kpi
                id={ALVO.relKpiOs}
                rotulo='Ordens de serviço'
                valor={`${formatarNumero(kpis.ordensServico.atual)} OS`}
                variacao={kpis.ordensServico.variacaoPercentual}
                spark={mobile ? undefined : sparkOrdens}
                oculto={oculto}
              />
              <Kpi
                rotulo='Ticket médio'
                valor={formatBRL(kpis.ticketMedio.atual)}
                variacao={kpis.ticketMedio.variacaoPercentual}
                spark={mobile ? undefined : sparkTicket}
                monetario
                oculto={oculto}
              />
              {mediaDiaria && (
                <div className='rel-kpi'>
                  <span className='rel-kpi__rotulo'>Média diária de OS</span>
                  <span className='rel-kpi__valor'>{formatarMedia(mediaDiaria.atual.media)} OS/dia</span>
                  <span className='rel-kpi__contexto'>
                    {mediaDiaria.atual.rotulo}: {formatarNumero(mediaDiaria.atual.total)} OS
                    {mediaDiaria.anterior && (
                      <>
                        {' · '}
                        {mediaDiaria.anterior.rotulo}: {formatarMedia(mediaDiaria.anterior.media)} OS/dia ({formatarNumero(mediaDiaria.anterior.total)} OS)
                      </>
                    )}
                  </span>
                </div>
              )}
            </GradeKpis>
          )}

          {/* No celular os cartões são empilhados e os Destaques ficam entre Serviços e Estoque.
              A ordem é a do DOM (não só a do CSS), para leitura e foco seguirem o que se vê. */}
          {mobile ? (
            <>
              {cartaoFaturamento}
              {cartaoOrdens}
              {cartaoServicos}
              {cartaoDestaques}
              {cartaoEstoque}
            </>
          ) : (
            <>
              <div className='rel-fileira rel-fileira--dupla'>
                {cartaoFaturamento}
                {cartaoOrdens}
              </div>
              <div className='rel-fileira rel-fileira--dupla'>
                {cartaoServicos}
                {cartaoEstoque}
              </div>
              {cartaoDestaques}
            </>
          )}
        </div>
      )}
    </div>
  );
}