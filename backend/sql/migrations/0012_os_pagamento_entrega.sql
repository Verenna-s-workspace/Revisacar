-- 0012 — Pagamento dentro da OS (total, parcial e dividido), entrega do veículo e correção da revisão paga
-- Rode no SQL Editor do Supabase (ou via Supabase CLI). Idempotente.
-- Pré-requisitos: orcamentos.sql, ordens_execucao.sql, 0000, 0008 (reserva) e 0009 (taxa).
--
-- ATENÇÃO: esta migration substitui duas funções criadas em orcamentos.sql
-- (orcamento_aplicar_efeitos e orcamento_desfazer_efeitos). Se você rodar orcamentos.sql de novo no
-- futuro, rode ESTE arquivo outra vez logo depois.
--
-- O que muda
--   • `os_recebimentos`: cada vez que o cliente paga (inteiro, uma parte, ou uma das formas de um pagamento
--     dividido). A cobrança continua em `financeiro_transacoes` (peças e serviços): o recebimento separa a
--     parte paga em uma linha 'pago' e deixa o restante na linha 'pendente'. Os totais do Financeiro não mudam.
--   • O índice "um lançamento de orçamento por OS e categoria" passa a valer só para o PENDENTE (agora podem
--     existir várias linhas pagas). Mantém o mesmo nome para orcamentos.sql não recriar a versão antiga.
--   • Revisão de orçamento com valor já recebido: pendente = novo total − já recebido. Antes, a diferença de um
--     lançamento pago nunca era cobrada.
--   • `ordens.entrega_*`: saída do veículo, separada da conclusão do serviço.
--
-- Sem rodar este script o sistema segue como antes; só as rotas novas (/ordens/<id>/pagamento e /entrega)
-- respondem 503 mandando rodar esta migration.

begin;

-- ── Recebimentos ─────────────────────────────────────────────────────────────
create table if not exists public.os_recebimentos (
  id                  uuid primary key default gen_random_uuid(),
  oficina_doc         text not null,
  ordem_id            text not null,
  chave               text not null,                    -- idempotência da tentativa (vem do frontend)
  valor               numeric(12,2) not null check (valor > 0),
  taxa                numeric(12,2) not null default 0 check (taxa >= 0 and taxa < valor),
  forma_pagamento     text not null
                      check (forma_pagamento in ('pix', 'dinheiro', 'debito', 'credito', 'boleto', 'transferencia')),
  data                date not null,
  status              text not null default 'ativo' check (status in ('ativo', 'desfeito')),
  registrado_por_nome text not null default '',
  created_at          timestamptz not null default now(),
  desfeito_em         timestamptz,
  desfeito_por_nome   text,
  constraint os_recebimentos_chave_uk unique (oficina_doc, ordem_id, chave),
  foreign key (oficina_doc, ordem_id) references public.ordens (oficina_doc, id) on delete cascade
);

alter table public.os_recebimentos enable row level security;
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('revoke all on public.os_recebimentos from %I', r);
    end if;
  end loop;
end $$;
grant all on public.os_recebimentos to service_role;

-- Linha paga que nasceu de um recebimento. Se a OS for apagada, o lançamento (histórico) fica e solta o vínculo.
alter table public.financeiro_transacoes
  add column if not exists recebimento_id uuid references public.os_recebimentos(id) on delete set null;
create index if not exists financeiro_recebimento_idx
  on public.financeiro_transacoes (recebimento_id) where recebimento_id is not null;

drop index if exists public.financeiro_orcamento_os_uk;
create unique index financeiro_orcamento_os_uk
  on public.financeiro_transacoes (oficina_doc, ordem_servico_id, categoria)
  where origem = 'orcamento' and status = 'pendente';

-- ── Entrega do veículo ───────────────────────────────────────────────────────
alter table public.ordens add column if not exists entrega_data     date;
alter table public.ordens add column if not exists entrega_hora     text;
alter table public.ordens add column if not exists entrega_km       text;
alter table public.ordens add column if not exists entrega_por_nome text;
alter table public.ordens add column if not exists entrega_em       timestamptz;

-- ── Orçamento → Financeiro (substitui a versão de orcamentos.sql) ────────────
-- Regra: o que falta receber = total do orçamento − o que já foi recebido (nunca negativo). O restante é
-- dividido entre peças e serviços na proporção do que falta em cada uma. Sem nada pago, o resultado é
-- exatamente o de antes (pendente = total da categoria). Linha paga nunca é alterada.
create or replace function public.orcamento_aplicar_efeitos(
  p_oficina_doc  text,
  p_ordem_id     text,
  p_orcamento_id uuid,
  p_hoje         date,
  p_nome         text
) returns jsonb
language plpgsql
set search_path = public
as $$
declare
  v_versao   integer;
  v_os_num   text;
  v_cliente  text;
  v_cats     constant text[] := array['pecas', 'servicos'];
  v_total    numeric[] := array[0, 0];
  v_pago     numeric[] := array[0, 0];
  v_falta    numeric[] := array[0, 0];
  v_pend     numeric[] := array[0, 0];
  v_restante numeric;
  v_soma     numeric;
  i          integer;
  v_cat      text;
  v_row      public.financeiro_transacoes%rowtype;
  v_desc     text;
  v_fin      jsonb := '[]'::jsonb;
  v_avisos   jsonb := '[]'::jsonb;
  v_faltas   jsonb;
  v_reservas integer;
begin
  select versao into v_versao from public.orcamentos where id = p_orcamento_id;
  select os_num, cliente into v_os_num, v_cliente
    from public.ordens where id = p_ordem_id and oficina_doc = p_oficina_doc;

  for i in 1..2 loop
    v_total[i] := coalesce((
      select sum(round(quantidade * preco_unitario, 2)) from public.orcamento_itens
       where orcamento_id = p_orcamento_id
         and tipo = case v_cats[i] when 'pecas' then 'peca' else 'servico' end
    ), 0);
    v_pago[i] := coalesce((
      select sum(valor) from public.financeiro_transacoes
       where oficina_doc = p_oficina_doc and ordem_servico_id = p_ordem_id
         and origem = 'orcamento' and categoria = v_cats[i] and status = 'pago'
    ), 0);
    v_falta[i] := greatest(v_total[i] - v_pago[i], 0);
  end loop;

  v_restante := greatest(v_total[1] + v_total[2] - v_pago[1] - v_pago[2], 0);
  v_soma := v_falta[1] + v_falta[2];
  if v_soma > 0 then
    v_pend[1] := round(v_restante * v_falta[1] / v_soma, 2);
    v_pend[2] := v_restante - v_pend[1];
  end if;

  for i in 1..2 loop
    v_cat := v_cats[i];
    -- Recebido nesta categoria passou do que o orçamento novo cobra por ela: avisa (devolução/ajuste).
    if v_pago[i] > v_total[i] then
      v_avisos := v_avisos || jsonb_build_object('codigo', 'lancamento_pago', 'categoria', v_cat);
    end if;

    v_desc := format('%s · %s (orçamento v%s)', coalesce(v_os_num, p_ordem_id),
                     case v_cat when 'pecas' then 'Peças' else 'Serviços' end, v_versao);

    select * into v_row from public.financeiro_transacoes
     where oficina_doc = p_oficina_doc and ordem_servico_id = p_ordem_id
       and origem = 'orcamento' and categoria = v_cat and status = 'pendente'
     for update;

    if found then
      if v_pend[i] > 0 then
        update public.financeiro_transacoes
           set taxa = case when valor = v_pend[i] then taxa else 0 end, valor = v_pend[i], descricao = v_desc, orcamento_id = p_orcamento_id
         where id = v_row.id;
        v_fin := v_fin || jsonb_build_object('categoria', v_cat, 'acao', 'atualizado', 'valor', v_pend[i]);
      else
        update public.financeiro_transacoes set status = 'cancelado' where id = v_row.id;
        v_fin := v_fin || jsonb_build_object('categoria', v_cat, 'acao', 'cancelado', 'valor', v_row.valor);
      end if;
    elsif v_pend[i] > 0 then
      insert into public.financeiro_transacoes (
        oficina_doc, tipo, categoria, descricao, valor, status, data_competencia,
        cliente_nome, ordem_servico_id, origem, orcamento_id, criado_por_nome, criado_por_tipo
      ) values (
        p_oficina_doc, 'entrada', v_cat, v_desc, v_pend[i], 'pendente', p_hoje,
        coalesce(v_cliente, ''), p_ordem_id, 'orcamento', p_orcamento_id, coalesce(p_nome, ''), 'orcamento'
      );
      v_fin := v_fin || jsonb_build_object('categoria', v_cat, 'acao', 'criado', 'valor', v_pend[i]);
    end if;
  end loop;

  -- Reserva de estoque: igual à versão anterior.
  delete from public.estoque_reservas where oficina_doc = p_oficina_doc and ordem_id = p_ordem_id;
  insert into public.estoque_reservas (oficina_doc, item_id, ordem_id, orcamento_id, quantidade)
  select p_oficina_doc, i2.estoque_item_id, p_ordem_id, p_orcamento_id, sum(i2.quantidade)
    from public.orcamento_itens i2
    join public.estoque_itens e on e.oficina_doc = p_oficina_doc and e.id = i2.estoque_item_id
   where i2.orcamento_id = p_orcamento_id and i2.tipo = 'peca' and i2.estoque_item_id is not null
   group by i2.estoque_item_id;
  get diagnostics v_reservas = row_count;

  select coalesce(jsonb_agg(jsonb_build_object(
           'item_id', x.item_id, 'nome', x.nome, 'reservado', x.reservado, 'disponivel', x.disponivel
         ) order by x.nome), '[]'::jsonb)
    into v_faltas
    from (
      select r.item_id, e.nome, r.quantidade as reservado,
             greatest(e.quantidade - coalesce((
               select sum(o.quantidade) from public.estoque_reservas o
                where o.oficina_doc = p_oficina_doc and o.item_id = r.item_id and o.ordem_id <> p_ordem_id
             ), 0), 0) as disponivel
        from public.estoque_reservas r
        join public.estoque_itens e on e.oficina_doc = r.oficina_doc and e.id = r.item_id
       where r.oficina_doc = p_oficina_doc and r.ordem_id = p_ordem_id
    ) x
   where x.reservado > x.disponivel;

  return jsonb_build_object('financeiro', v_fin, 'reservas', v_reservas, 'faltas', v_faltas, 'avisos', v_avisos);
end;
$$;

-- Recusa/cancelamento: igual à anterior, com UM aviso por categoria (agora pode haver várias linhas pagas).
create or replace function public.orcamento_desfazer_efeitos(
  p_oficina_doc text,
  p_ordem_id    text
) returns jsonb
language plpgsql
set search_path = public
as $$
declare
  v_fin    jsonb := '[]'::jsonb;
  v_avisos jsonb;
  v_row    public.financeiro_transacoes%rowtype;
  v_reservas integer;
begin
  for v_row in
    select * from public.financeiro_transacoes
     where oficina_doc = p_oficina_doc and ordem_servico_id = p_ordem_id
       and origem = 'orcamento' and status = 'pendente'
     order by categoria
     for update
  loop
    update public.financeiro_transacoes set status = 'cancelado' where id = v_row.id;
    v_fin := v_fin || jsonb_build_object('categoria', v_row.categoria, 'acao', 'cancelado', 'valor', v_row.valor);
  end loop;

  select coalesce(jsonb_agg(jsonb_build_object('codigo', 'lancamento_pago', 'categoria', c.categoria)
                            order by c.categoria), '[]'::jsonb)
    into v_avisos
    from (select distinct categoria from public.financeiro_transacoes
           where oficina_doc = p_oficina_doc and ordem_servico_id = p_ordem_id
             and origem = 'orcamento' and status = 'pago') c;

  delete from public.estoque_reservas where oficina_doc = p_oficina_doc and ordem_id = p_ordem_id;
  get diagnostics v_reservas = row_count;

  return jsonb_build_object('financeiro', v_fin, 'reservas', 0, 'liberadas', v_reservas,
                            'faltas', '[]'::jsonb, 'avisos', v_avisos);
end;
$$;

-- ── Rateio de um recebimento entre as cobranças em aberto ────────────────────
-- FONTE ÚNICA da divisão: usada pela prévia e pelo registro. Proporcional ao que está em aberto em cada
-- linha; os centavos que sobram do arredondamento vão para a última. A taxa é dividida na mesma proporção,
-- sempre menor que o pedaço de cada linha (o que não couber numa linha passa para outra). Pedaço de
-- R$ 0,00 não é devolvido. Se a taxa não couber de jeito nenhum, a soma devolvida fica menor que p_taxa.
create or replace function public.os_pagamento_ratear(
  p_oficina_doc text,
  p_ordem_id    text,
  p_valor       numeric,
  p_taxa        numeric
) returns jsonb    -- [{transacao_id, categoria, aberto, parte, parte_taxa}]
language plpgsql
stable
set search_path = public
as $$
declare
  v_resto      numeric := p_valor;
  v_resto_ab   numeric;
  v_sobra_taxa numeric := p_taxa;
  v_extra      numeric;
  v_ids        uuid[]    := '{}';
  v_cats       text[]    := '{}';
  v_abertos    numeric[] := '{}';
  v_partes     numeric[] := '{}';
  v_taxas      numeric[] := '{}';
  v_parte      numeric;
  v_taxa       numeric;
  v_saida      jsonb := '[]'::jsonb;
  v_row        record;
  i            integer;
begin
  select coalesce(sum(f.valor), 0) into v_resto_ab from public.financeiro_transacoes f
   where f.oficina_doc = p_oficina_doc and f.ordem_servico_id = p_ordem_id
     and f.origem = 'orcamento' and f.status = 'pendente';

  for v_row in
    select f.id, f.categoria as cat, f.valor from public.financeiro_transacoes f
     where f.oficina_doc = p_oficina_doc and f.ordem_servico_id = p_ordem_id
       and f.origem = 'orcamento' and f.status = 'pendente'
     order by f.categoria, f.id
  loop
    -- Proporção sobre o que RESTA: a última linha recebe exatamente a sobra.
    v_parte := least(round(v_resto * v_row.valor / v_resto_ab, 2), v_row.valor);
    v_resto_ab := v_resto_ab - v_row.valor;
    v_resto := v_resto - v_parte;
    if v_parte <= 0 then
      continue;
    end if;
    v_taxa := greatest(least(round(p_taxa * v_parte / p_valor, 2), v_parte - 0.01, v_sobra_taxa), 0);
    v_sobra_taxa := v_sobra_taxa - v_taxa;
    v_ids := v_ids || v_row.id;
    v_cats := v_cats || v_row.cat;
    v_abertos := v_abertos || v_row.valor::numeric;
    v_partes := v_partes || v_parte;
    v_taxas := v_taxas || v_taxa;
  end loop;

  -- Centavos de taxa que sobraram: da última linha para a primeira, onde couber.
  for i in reverse coalesce(array_length(v_ids, 1), 0)..1 loop
    exit when v_sobra_taxa <= 0;
    v_extra := greatest(least(v_sobra_taxa, v_partes[i] - 0.01 - v_taxas[i]), 0);
    v_taxas[i] := v_taxas[i] + v_extra;
    v_sobra_taxa := v_sobra_taxa - v_extra;
  end loop;

  for i in 1..coalesce(array_length(v_ids, 1), 0) loop
    v_saida := v_saida || jsonb_build_object(
      'transacao_id', v_ids[i], 'categoria', v_cats[i], 'aberto', v_abertos[i],
      'parte', v_partes[i], 'parte_taxa', v_taxas[i]);
  end loop;
  return v_saida;
end;
$$;

-- ── Registrar um recebimento ─────────────────────────────────────────────────
-- Trava a OS (mesma ordem das funções do orçamento): dois cliques ou dois aparelhos entram em fila.
-- {ok: true, repetido} ou {ok: false, codigo: nao_encontrado | os_status | nada_em_aberto |
--  valor_acima_do_aberto | chave_reutilizada | taxa_invalida, mensagem}
create or replace function public.os_pagamento_registrar(
  p_oficina_doc   text,
  p_ordem_id      text,
  p_os_permitidos jsonb,
  p_valor         numeric,
  p_taxa          numeric,
  p_forma         text,
  p_data          date,
  p_chave         text,
  p_nome          text
) returns jsonb
language plpgsql
set search_path = public
as $$
declare
  v_os_status text;
  v_antigo    public.os_recebimentos%rowtype;
  v_aberto    numeric;
  v_rec_id    uuid;
  v_parte     record;
  v_row       public.financeiro_transacoes%rowtype;
  v_pago_em   timestamptz := (p_data + time '12:00') at time zone 'America/Sao_Paulo';
  v_taxa_ok   numeric;
  v_rateio    jsonb;
begin
  select status into v_os_status from public.ordens
   where id = p_ordem_id and oficina_doc = p_oficina_doc for update;
  if not found then
    return jsonb_build_object('ok', false, 'codigo', 'nao_encontrado', 'mensagem', 'OS não encontrada.');
  end if;

  select * into v_antigo from public.os_recebimentos
   where oficina_doc = p_oficina_doc and ordem_id = p_ordem_id and chave = p_chave;
  if found then
    if v_antigo.valor = p_valor and v_antigo.taxa = p_taxa
       and v_antigo.forma_pagamento = p_forma and v_antigo.data = p_data then
      return jsonb_build_object('ok', true, 'repetido', true);
    end if;
    return jsonb_build_object('ok', false, 'codigo', 'chave_reutilizada',
      'mensagem', 'Esta tentativa já foi usada em outro recebimento. Recarregue a tela e tente de novo.');
  end if;

  if not (p_os_permitidos ? coalesce(v_os_status, 'rascunho')) then
    return jsonb_build_object('ok', false, 'codigo', 'os_status',
      'mensagem', 'Esta OS não pode receber pagamento agora. O orçamento precisa estar aprovado.');
  end if;

  perform 1 from public.financeiro_transacoes
   where oficina_doc = p_oficina_doc and ordem_servico_id = p_ordem_id
     and origem = 'orcamento' and status = 'pendente'
   order by id for update;
  select coalesce(sum(valor), 0) into v_aberto from public.financeiro_transacoes
   where oficina_doc = p_oficina_doc and ordem_servico_id = p_ordem_id
     and origem = 'orcamento' and status = 'pendente';

  if v_aberto <= 0 then
    return jsonb_build_object('ok', false, 'codigo', 'nada_em_aberto',
      'mensagem', 'Não há valor em aberto nesta OS.');
  end if;
  if p_valor > v_aberto then
    return jsonb_build_object('ok', false, 'codigo', 'valor_acima_do_aberto',
      'mensagem', 'O valor é maior do que o que está em aberto nesta OS.');
  end if;

  -- Calcula o rateio ANTES de mexer nas linhas (a função lê o que está pendente).
  v_rateio := public.os_pagamento_ratear(p_oficina_doc, p_ordem_id, p_valor, p_taxa);
  select coalesce(sum(x.parte_taxa), 0) into v_taxa_ok
    from jsonb_to_recordset(v_rateio) as x(parte_taxa numeric);
  if v_taxa_ok <> p_taxa then
    return jsonb_build_object('ok', false, 'codigo', 'taxa_invalida',
      'mensagem', 'A taxa é alta demais para este recebimento. Confira o valor da taxa.');
  end if;

  insert into public.os_recebimentos (oficina_doc, ordem_id, chave, valor, taxa, forma_pagamento, data,
                                      registrado_por_nome)
  values (p_oficina_doc, p_ordem_id, p_chave, p_valor, p_taxa, p_forma, p_data, coalesce(p_nome, ''))
  returning id into v_rec_id;

  for v_parte in
    select * from jsonb_to_recordset(v_rateio) as x(transacao_id uuid, categoria text, aberto numeric, parte numeric, parte_taxa numeric)
  loop
    if v_parte.parte >= v_parte.aberto then
      -- Quitou a linha: ela mesma vira 'pago' (o gatilho da reserva de caixa age aqui).
      update public.financeiro_transacoes
         set status = 'pago', taxa = v_parte.parte_taxa, forma_pagamento = p_forma,
             data_pagamento = v_pago_em, recebimento_id = v_rec_id
       where id = v_parte.transacao_id;
    else
      -- Parcial: o pendente encolhe e a parte paga vira uma linha própria.
      update public.financeiro_transacoes set valor = valor - v_parte.parte, taxa = 0 where id = v_parte.transacao_id
      returning * into v_row;
      insert into public.financeiro_transacoes (
        oficina_doc, tipo, categoria, descricao, valor, taxa, forma_pagamento, status, data_competencia,
        data_vencimento, data_pagamento, cliente_nome, ordem_servico_id, origem, orcamento_id,
        recebimento_id, criado_por_nome, criado_por_tipo
      ) values (
        v_row.oficina_doc, 'entrada', v_row.categoria, v_row.descricao, v_parte.parte, v_parte.parte_taxa,
        p_forma, 'pago', v_row.data_competencia, v_row.data_vencimento, v_pago_em, v_row.cliente_nome,
        v_row.ordem_servico_id, 'orcamento', v_row.orcamento_id, v_rec_id, coalesce(p_nome, ''), 'orcamento'
      );
    end if;
  end loop;

  return jsonb_build_object('ok', true, 'repetido', false);
end;
$$;

-- ── Desfazer um recebimento lançado por engano ───────────────────────────────
-- `p_id` é um os_recebimentos.id OU, para pagamento marcado direto na tela Financeiro (antes desta
-- migration ou por fora dela), o id do próprio lançamento pago de orçamento.
create or replace function public.os_pagamento_desfazer(
  p_oficina_doc text,
  p_ordem_id    text,
  p_id          uuid,
  p_nome        text
) returns jsonb
language plpgsql
set search_path = public
as $$
declare
  v_rec       public.os_recebimentos%rowtype;
  v_eh_rec    boolean;
  v_row       public.financeiro_transacoes%rowtype;
  v_pend      public.financeiro_transacoes%rowtype;
  v_orc       public.orcamentos%rowtype;
  v_pago      numeric;
  v_devolvido numeric := 0;
  v_excesso   numeric := 0;
  v_corte     numeric;
begin
  perform 1 from public.ordens where id = p_ordem_id and oficina_doc = p_oficina_doc for update;
  if not found then
    return jsonb_build_object('ok', false, 'codigo', 'nao_encontrado', 'mensagem', 'OS não encontrada.');
  end if;

  -- Todas as cobranças travadas ANTES de mexer: o gatilho da reserva pega uma trava da oficina, e pegar a
  -- segunda linha depois dela daria deadlock com um "marcar como pago" na tela Financeiro.
  perform 1 from public.financeiro_transacoes
   where oficina_doc = p_oficina_doc and ordem_servico_id = p_ordem_id
     and origem = 'orcamento' and status <> 'cancelado'
   order by id for update;

  select * into v_rec from public.os_recebimentos
   where id = p_id and oficina_doc = p_oficina_doc and ordem_id = p_ordem_id;
  v_eh_rec := found;
  if v_eh_rec and v_rec.status = 'desfeito' then
    return jsonb_build_object('ok', true);            -- repetir é inofensivo
  end if;
  if not v_eh_rec then
    perform 1 from public.financeiro_transacoes
     where id = p_id and oficina_doc = p_oficina_doc and ordem_servico_id = p_ordem_id
       and origem = 'orcamento' and status = 'pago' and recebimento_id is null;
    if not found then
      return jsonb_build_object('ok', false, 'codigo', 'nao_encontrado', 'mensagem', 'Recebimento não encontrado.');
    end if;
  end if;

  -- Orçamento que vale hoje (o último que saiu do rascunho).
  select * into v_orc from public.orcamentos
   where oficina_doc = p_oficina_doc and ordem_id = p_ordem_id and status in ('enviado', 'aprovado', 'recusado')
   order by versao desc limit 1;
  select coalesce(sum(valor), 0) into v_pago from public.financeiro_transacoes
   where oficina_doc = p_oficina_doc and ordem_servico_id = p_ordem_id and origem = 'orcamento' and status = 'pago';
  if v_orc.id is not null then
    v_excesso := greatest(v_pago - v_orc.total, 0);   -- recebido a mais depois de uma revisão para baixo
  end if;

  for v_row in
    select * from public.financeiro_transacoes
     where oficina_doc = p_oficina_doc and ordem_servico_id = p_ordem_id and origem = 'orcamento'
       and status = 'pago'
       and ((v_eh_rec and recebimento_id = p_id) or (not v_eh_rec and id = p_id))
     order by categoria, id
     for update
  loop
    v_devolvido := v_devolvido + v_row.valor;
    select * into v_pend from public.financeiro_transacoes
     where oficina_doc = p_oficina_doc and ordem_servico_id = p_ordem_id and origem = 'orcamento'
       and categoria = v_row.categoria and status = 'pendente'
     for update;
    if found then
      update public.financeiro_transacoes set status = 'cancelado' where id = v_row.id;
      update public.financeiro_transacoes set valor = valor + v_row.valor, taxa = 0 where id = v_pend.id;
    else
      update public.financeiro_transacoes
         set status = 'pendente', taxa = 0, forma_pagamento = null, data_pagamento = null, recebimento_id = null
       where id = v_row.id;
    end if;
  end loop;

  if v_orc.id is not null and v_orc.status = 'recusado' then
    -- Orçamento recusado/cancelado não gera cobrança.
    update public.financeiro_transacoes set status = 'cancelado'
     where oficina_doc = p_oficina_doc and ordem_servico_id = p_ordem_id
       and origem = 'orcamento' and status = 'pendente';
  else
    -- O que tinha sido recebido além do orçamento não volta como dívida.
    v_corte := least(v_devolvido, v_excesso);
    for v_pend in
      select * from public.financeiro_transacoes
       where oficina_doc = p_oficina_doc and ordem_servico_id = p_ordem_id
         and origem = 'orcamento' and status = 'pendente'
       order by categoria for update
    loop
      exit when v_corte <= 0;
      if v_pend.valor <= v_corte then
        update public.financeiro_transacoes set status = 'cancelado' where id = v_pend.id;
        v_corte := v_corte - v_pend.valor;
      else
        update public.financeiro_transacoes set valor = valor - v_corte, taxa = 0 where id = v_pend.id;
        v_corte := 0;
      end if;
    end loop;
  end if;

  if v_eh_rec then
    update public.os_recebimentos
       set status = 'desfeito', desfeito_em = now(), desfeito_por_nome = nullif(p_nome, '')
     where id = p_id;
  end if;

  return jsonb_build_object('ok', true);
end;
$$;

-- ── Entrega do veículo ───────────────────────────────────────────────────────
-- {ok: true} ou {ok: false, codigo: nao_encontrado | os_status | entrega_ja_registrada | saldo_em_aberto}
create or replace function public.os_registrar_entrega(
  p_oficina_doc text,
  p_ordem_id    text,
  p_data        date,
  p_hora        text,
  p_km          text,
  p_confirmar   boolean,
  p_nome        text,
  p_agora       text
) returns jsonb
language plpgsql
set search_path = public
as $$
declare
  v_os public.ordens%rowtype;
begin
  select * into v_os from public.ordens
   where id = p_ordem_id and oficina_doc = p_oficina_doc for update;
  if not found then
    return jsonb_build_object('ok', false, 'codigo', 'nao_encontrado', 'mensagem', 'OS não encontrada.');
  end if;
  if v_os.status is distinct from 'finalizada' then
    return jsonb_build_object('ok', false, 'codigo', 'os_status',
      'mensagem', 'Conclua o serviço antes de registrar a entrega.');
  end if;
  if v_os.entrega_data is not null then
    if v_os.entrega_data = p_data and v_os.entrega_hora = p_hora and coalesce(v_os.entrega_km, '') = p_km then
      return jsonb_build_object('ok', true);          -- reenvio da mesma entrega
    end if;
    return jsonb_build_object('ok', false, 'codigo', 'entrega_ja_registrada',
      'mensagem', 'A entrega desta OS já foi registrada. Recarregue a tela para ver os dados.');
  end if;

  if not coalesce(p_confirmar, false) and exists (
    select 1 from public.financeiro_transacoes
     where oficina_doc = p_oficina_doc and ordem_servico_id = p_ordem_id
       and origem = 'orcamento' and status = 'pendente'
  ) then
    return jsonb_build_object('ok', false, 'codigo', 'saldo_em_aberto',
      'mensagem', 'Ainda há pagamento pendente nesta OS. Confirme para entregar mesmo assim.');
  end if;

  update public.ordens
     set entrega_data = p_data, entrega_hora = p_hora, entrega_km = p_km,
         entrega_por_nome = coalesce(p_nome, ''), entrega_em = now(), updated_at = p_agora
   where id = p_ordem_id and oficina_doc = p_oficina_doc;

  return jsonb_build_object('ok', true);
end;
$$;

-- Só o backend (service_role) executa.
do $$
declare f text;
begin
  foreach f in array array[
    'public.os_pagamento_ratear(text, text, numeric, numeric)',
    'public.os_pagamento_registrar(text, text, jsonb, numeric, numeric, text, date, text, text)',
    'public.os_pagamento_desfazer(text, text, uuid, text)',
    'public.os_registrar_entrega(text, text, date, text, text, boolean, text, text)'
  ] loop
    execute format('revoke execute on function %s from public', f);
    execute format('grant execute on function %s to service_role', f);
  end loop;
end $$;

notify pgrst, 'reload schema';

insert into public.schema_migrations (versao, descricao)
values ('0012', 'pagamento dentro da OS (parcial/dividido), entrega do veículo e cobrança correta na revisão paga')
on conflict (versao) do nothing;

commit;
