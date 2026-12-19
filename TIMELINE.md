# TIMELINE — RevisaCar (guia de desenvolvimento, um módulo por vez)

Fluxo: analisar → planejar → backend → banco → APIs → frontend → integração → testes → validação.

## Status dos módulos
| Módulo | Status |
|---|---|
| Estoque | 🟡 Backend + SQL + testes prontos; hooks/telas do frontend ajustados (tsc + build ok). Falta: rodar SQL no Supabase e validar fim-a-fim |
| Clientes | ⏸️ Pausado a pedido (backend feito na cópia anterior, fora deste repo) |
| Catálogo (Serviços) | 🟡 Backend + SQL + testes + hook/telas prontos (tsc + build ok). Falta: rodar `servicos.sql`, relogar, validar no navegador |
| Visão Geral | 🟡 Backend + SQL + testes + frontend prontos (tsc + build ok, smoke no navegador com API simulada). Falta: rodar `visao_geral.sql`, relogar, validar contra o Supabase real |
| Financeiro | 🟡 Backend + SQL + testes + hook/telas prontos (tsc + build ok, smoke no navegador com API simulada). Falta: rodar `financeiro.sql`, validar contra o Supabase real |
| Orçamento — Fase 0 (status da OS) | 🟡 Backend + SQL + testes + front prontos (tsc + build ok, 296 testes). Falta: rodar `ordens_status.sql` no Supabase e validar no navegador |
| Orçamento — Fase 1 (backend) | 🟡 SQL + API + testes prontos (361 testes). Sem frontend ainda (Fase 2). Falta: rodar `orcamentos.sql` (depois de `ordens_oficina.sql` e `ordens_status.sql`) e validar contra o Supabase real |
| Orçamento — Fase 2 (tela da etapa 3) | 🟡 Frontend pronto (tsc + build ok; smoke no navegador com API simulada: desktop dono/mecânico/atendente, mobile 390px e fluxo entrada→diagnóstico→orçamento). Falta: rodar os SQLs no Supabase e validar contra o backend real |
| Orçamento — Fase 3 (PDF) | 🟡 Backend + front prontos (385 testes; smoke no navegador com API simulada). Falta: `pip install -r requirements.txt` (reportlab, pillow), rodar `orcamentos.sql` de novo (acrescenta 3 colunas) e validar com o Storage real |
| Orçamento — Fase 4 (Financeiro + reserva de estoque) | 🟡 SQL + API + front prontos (403 testes; smoke no navegador com API simulada). Falta: rodar `orcamentos.sql` de novo (precisa de `estoque.sql` e `financeiro.sql` antes) e validar contra o Supabase real |
| Orçamento — Fase 5 (execução e fechamento) | 🟡 SQL + API + front prontos (429 testes; smoke no navegador com API simulada). Falta: rodar `ordens_execucao.sql` (depois de `ordens_status.sql`, `estoque.sql` e `orcamentos.sql`) e validar contra o Supabase real |
| Alertas (tela dedicada) | 🟡 Frontend pronto (tsc + build ok; smoke no navegador com API simulada: lista, filtros, atalhos, vazio, erro, mobile 390px). 4 tipos: OS bloqueada, estoque baixo, cliente a avisar, quarentena. Sem backend novo. Orçamento/financeiro ficam pra depois (ver seção) |
| Alertas — cliente avisado no banco + orçamento/financeiro | 🟡 SQL + API + front prontos (474 testes; smoke no navegador com API simulada: 8 tipos, filtros, atalhos, fallback sem script, migração do navegador, mecânico sem financeiro, mobile). Falta: rodar `alertas.sql` (depois de `ordens_oficina.sql`) e validar contra o Supabase real |
| Alertas — adiar/dispensar | 🟡 SQL + API + front prontos (509 testes; smoke no navegador com API simulada: adiar 1/3/7 dias, dispensar, desfazer, voltar a mostrar, persistência, limpeza quando o problema se resolve, 503, mobile). Falta: rodar `alertas.sql` de novo (acrescenta a tabela `alertas_dispensados`) e validar contra o Supabase real |
| Orçamento — Fase 6A (link público do cliente) | 🟡 SQL + API + front prontos (584 testes; smoke no navegador com API simulada: bloco "Link para o cliente", página pública `/o/<código>` — ver, aprovar, recusar, vencido/aprovado/recusado/substituído, erros 404/410/429/rede, celular 390px — e o grupo de alertas "Clientes que responderam"). Falta: rodar `orcamento_link.sql` (depois de `orcamentos.sql`), garantir que a hospedagem entrega o `index.html` em `/o/*` e validar contra o Supabase real. Conta do cliente (parte B) não iniciada |
| Entrada — fotos obrigatórias | 🟡 SQL + API + front prontos (647 testes; smoke no navegador 390px com API simulada: 5 itens, "3 de 5", refazer, pular com motivo, bloqueio nas duas etapas, reenvio, modo sem script). Falta: rodar `ordens_fotos.sql` (depois de `ordens_oficina.sql`) e validar contra o Supabase/Storage reais |
| Cadastro — etapa 2 (dados da oficina) | 🟡 Front pronto (tsc + build ok; smoke no navegador com API de cadastro simulada: desktop e 390px, validação, gravação em Configurações). Só frontend, grava no `localStorage` como a tela de Configurações. Etapa 3 (boas-vindas) não iniciada |
| Veículos ↔ Clientes (vínculo, fotos, Nova OS) | 🟡 Backend + SQL + testes + front prontos (796 testes; tsc + build ok; smoke no navegador com API simulada, 35 verificações). Falta: rodar `0007_fotos_veiculos.sql` e validar contra o Supabase real |
| Regras dos campos dos checklists | 🟡 Front + backend + testes prontos (853 testes; tsc + build ok; navegador com API simulada). Falta: validar contra o Supabase real (OS antigas com valor fora do padrão pedem correção ao salvar) |
| Financeiro — reserva de caixa | 🟡 SQL + API + front + testes prontos (931 testes; tsc + build ok; smoke no navegador com API simulada: 25 verificações, desktop, 390px, dono/gerente, migration ausente). Desligada por padrão. Falta: rodar `0008_reserva_caixa.sql` (depois de `financeiro.sql`) e validar contra o Supabase real |
| Financeiro — taxa da maquininha | 🟡 SQL + API + front + testes prontos (976 testes; tsc + build ok). Falta: rodar `0009_taxa_maquininha.sql` (depois da 0008) e validar contra o Supabase real; ainda não testado no navegador |
| Agenda — duração variável | 🟡 Front + testes prontos (980 testes backend; tsc + build ok). Sem migration nem mudança de API: o backend já aceitava `horaFim` livre. A oficina define a duração (30 min–12 h) ao agendar, remarcar, ajustar ("Ajustar horário") e confirmar pedido pendente ("Confirmar pedido"). Início a cada 30 min; conflito checado só no front. Ainda não testado no navegador |
| Financeiro — "Ver mais" em contas a pagar/receber | 🟡 Só frontend (tsc + build ok; ordenação/limite verificados com dados de exemplo). O widget mostrava só 6 contas e sem ordem de urgência; agora ordena (vencidas primeiro) e, passando de 6, mostra "Ver mais · +N", que abre a tela com todas as contas (resumo total/vencido, filtros Todas/Vencidas/A vencer, busca, marcar como pago e editar). Sem migration nem mudança de API: o backend já devolvia todos os pendentes. Ainda não testado no navegador |
| Minha conta — trocar o nome e excluir a conta | 🟡 SQL + API + front + testes prontos (1026 testes backend; tsc + build ok; navegador com API simulada, desktop dono e 390px funcionário). Falta: rodar `0010_excluir_conta.sql` no Supabase (depois da 0004 e das demais) e validar contra o Supabase/Storage reais |
| Veículos, Agendamentos | 🔴 não iniciados |
| Relatórios | 🟡 Backend + SQL + testes + hook prontos (tsc + build ok). Falta: rodar `ordens_oficina.sql`, relogar, validar no navegador |
| Travas do frontend (Fase 0) | ✅ Na `main` (#63): ESLint, Prettier, alias `@/` e lint no CI, todas as regras como aviso; dependências instaladas e `package-lock.json` commitado |
| Código morto do frontend (Fase 1) | 🟡 Fechada em arquivos: #91, #93–#96, #101–#105, #107–#110 na `main`; knip barra arquivo sem uso no CI (0 arquivos). Abertos: #111 (ramo morto do Financeiro) e #112–#114 (exports e tipos sem uso). Falta: `Clientes/Client*` (depois de arquivar `feat/convites-clientes`, adiado) e decidir `KpiCards`/`ContasWidget` (ver seção de fechamento) |
| Busca global (⌘K / Ctrl+K) | 🟡 Backend + front + testes prontos (1092 testes; tsc + build ok; paleta exercitada no navegador com API simulada, 44 verificações em Windows/Linux e Mac). Sem migração. Falta: validar contra o Supabase real e conferir à mão a abertura do registro em cada tela |
| OS — pagamento, entrega e redesign do Orçamento ao Fechamento | 🟡 SQL + API + front + testes prontos (1183 testes; flake8 nos arquivos Python tocados, tsc + build ok; navegador com o backend real sobre Postgres de teste). Falta: rodar `0012_os_pagamento_entrega.sql` e validar contra o Supabase real |

## Estoque — backend (2026-10-04)
**Arquivos:** `backend/sql/estoque.sql`, `backend/orders/estoque_views.py`, seção "Estoque" em `serializers.py`, rotas em `urls.py`, `backend/tests/*`, `requirements-dev.txt`.

**Rotas:** `GET/POST /estoque`, `GET /estoque/movimentos[?desde=ISO]`, `GET/PATCH/DELETE /estoque/<id>`, `GET/POST /kits`, `GET/PATCH/DELETE /kits/<id>`, `POST /kits/<id>/aplicar`.

**Decisões**
- Multi-tenant por `oficina_doc` em toda query; FKs compostas `(oficina_doc, id)` no banco.
- Operações multi-tabela são funções Postgres via `supabase.rpc` (atomicidade + `FOR UPDATE`): `estoque_ajustar_quantidade`, `estoque_aplicar_kit`, `estoque_salvar_kit`.
- JSON camelCase; opcionais vazios são omitidos; PATCH mescla com o estado atual; `null` explícito limpa campo opcional.
- Erros: validação 422; item em kit 409; tabelas ausentes 503 (manda rodar `estoque.sql`); aplicar kit rejeitado = 200 `{ok:false, mensagem}`.
- RBAC: `estoque.ver` lê; `estoque.editar` (dono/gerente) cria/edita/exclui e **aplica kit** (mecânico/atendente não aplicam — decisão pendente do usuário).
- `CATEGORIAS_ESTOQUE` (serializers) deve ficar igual a `CATEGORIA_GRUPOS` do frontend.

**Validado:** 63 testes (`cd backend && pip install -r requirements-dev.txt && pytest`) contra Postgres real descartável, incluindo concorrência e isolamento entre oficinas. As views rodam via emulador do supabase-py (`tests/fake_supabase.py`).
**NÃO validado:** nada contra o Supabase/PostgREST reais (cache de schema, limite de 1000 linhas, chave usada).

## Pendências Estoque
1. Rodar `backend/sql/estoque.sql` no SQL Editor do Supabase.
2. Conferir no `supabase.env` se a chave é `service_role` (se for `anon`, RLS pode bloquear; ver bloco comentado no SQL).
3. ~~Frontend: hooks geram IDs locais~~ FEITO (2026-10-04): `useEstoque` em produção só mostra o que o servidor confirmou (id real, item devolvido, `aplicarKit` usa itens/movimentos da resposta); movimentos recarregados após criar/ajustar. Modo demo (DEV com API fora) mantém a lógica local antiga. Erros do servidor (422/409) aparecem no modal (salvar) ou em aviso na página (excluir). `undefined` em foto/serviço vira `null` no PATCH (senão o backend entende "não mexer"). Falta o mesmo ajuste nos hooks de Clientes.
4. Decidir RBAC de aplicar kit para mecânico.
5. Teste manual fim-a-fim com build de produção (`npm run build && npm run preview`), pois em `npm run dev` o fallback demo mascara erros.

## Estoque — frontend (2026-10-04)
Arquivos: `hooks/useEstoque.ts`, `EstoquePage.tsx`, `Estoque/ProdutoModal.tsx`, `Estoque/CriarKitModal.tsx`, `Estoque/ConfirmDeleteModal.tsx`.
Validado: `tsc --noEmit` limpo e `vite build` ok. NÃO validado: execução no navegador contra o backend (sem testes de frontend no projeto).
Obs.: `useEstoque` é chamado também em Relatórios, Serviços e Atendimento — cada um tem seu próprio estado e carrega por conta própria.

## Catálogo de Serviços (2026-10-06) — branch feat/catalogo-servicos (parte de feat/estoque-backend)
**Arquivos:** `backend/sql/servicos.sql`, `orders/servicos_views.py`, `ServicoSerializer` em serializers.py, rotas em urls.py, permissões em rbac.py, `tests/test_servicos.py`; frontend: `hooks/useServicos.ts`, `utils/api_erro.ts` (helpers compartilhados com useEstoque), `ServicosPage.tsx`, `Servicos/ServicoFormModal.tsx`, `Servicos/DeleteConfirmModal.tsx`.
**Rotas:** `GET/POST /servicos`, `GET/PATCH/DELETE /servicos/<id>`.
**Decisões**
- Tabela `servicos` multi-tenant (`oficina_doc`), preço ≥ 0 (o modal exige > 0), `duracao` e `categoria` texto livre.
- Novas permissões `servicos.ver` (todos os cargos) e `servicos.editar` (dono e gerente). **Tokens emitidos antes disso não têm as permissões novas: relogar.**
- Excluir é a função SQL `servicos_excluir`: limpa `estoque_kits.servico_id` (texto, sem FK) da mesma oficina e apaga, na mesma transação. Kit nunca fica apontando pra serviço inexistente.
- Frontend igual ao Estoque: com a API no ar mostra só o que o servidor confirmou; erros aparecem no modal (salvar) ou em aviso (excluir/ativar). Demo local só em DEV com API fora.
- Erro 42501 (permissão no banco) vira mensagem clara apontando o supabase.env (também no Estoque).
**Validado:** 86 testes (pytest) contra Postgres real; `tsc --noEmit` e `vite build` limpos. **Não validado:** navegador contra o Supabase real.
**Pendências:** rodar `servicos.sql` (depois de `estoque.sql`); relogar; testar criar/editar/ativar/excluir; botões ainda não são escondidos por permissão na UI (a proteção real é o backend).

## Relatórios (2026-10-07) — branch feat/relatorios-backend (parte de feat/catalogo-servicos)
**O que faltava (diagnóstico)**
1. `ordens` não tinha `oficina_doc` e `/ordens` não filtrava: toda oficina via as OS de todas (inclusive nos relatórios).
2. Relatórios baixava todas as OS e calculava no navegador, sem exigir `relatorios.ver`.
3. Bug: `payload` é `text` no banco e chega como string JSON; `payload.servicos_selecionados` dava `undefined` → "serviços mais realizados" vazio e todo valor caía no ticket fixo (R$ 480). Só funcionava no demo (payload objeto).
4. Faturamento era estimativa fixa (tabela chumbada no front).
5. `created_at` das OS era gravado sem fuso (`datetime.now().isoformat()`).

**Arquivos:** `backend/sql/ordens_oficina.sql`, `orders/relatorios_views.py`, ajustes em `orders/views.py` (ordens escopadas por oficina; `_now()` com fuso), rota em `urls.py`, `tests/test_relatorios.py` (+ stubs de `ordens`/`financeiro_transacoes` no conftest, `lt/lte/neq` no emulador), `tzdata` em requirements.txt; frontend: `types/relatorios.ts`, `utils/api.ts` (`api.relatorios`), `utils/relatorios.ts`, `hooks/useRelatorios.ts`, texto do card em `RelatoriosPage.tsx`.
**Rota:** `GET /relatorios?de&ate[&de_anterior&ate_anterior][&tz]` (permissão `relatorios.ver`: dono e gerente). Devolve `totais` (atual/anterior), `dias` (série esparsa por dia no fuso `tz`), `servicos` (OS finalizadas do período) e `faturamentoOrigem`.
**Decisões**
- Faturamento: se a oficina tem ao menos uma entrada não cancelada no Financeiro → soma das entradas por `data_competencia` (mesma conta de `/financeiro/resumo`, pendentes incluídas); senão estimativa por OS finalizada (tabela de preços + ticket R$ 480, espelho do que o front usava). A tela diz qual está em uso.
- Dia da OS = dia no fuso do navegador (`tz`; padrão America/Sao_Paulo). OS antigas sem fuso são lidas como horário do servidor.
- `anterior = null` quando não há nenhuma OS no período anterior (a tela esconde a variação).
- Semana/mês continuam sendo agrupados no front a partir dos dias; presets de período continuam no front.
- Itens de estoque mais movimentados seguem vindo de `useEstoque` (`GET /estoque/movimentos`), não de `/relatorios`.
- Todas as rotas de `/ordens` filtram por `oficina_doc`; OS de outra oficina = 404. Se a coluna não existe, 503 mandando rodar `ordens_oficina.sql`.
**Validado:** 133 testes (pytest) contra Postgres real; `tsc --noEmit` e `vite build` limpos; série do front confere com os totais. **Não validado:** navegador contra o Supabase real.
**Pendências**
1. Rodar `backend/sql/ordens_oficina.sql` ANTES de subir o backend novo (sem a coluna, `/ordens` responde 503). Com uma oficina só, as OS antigas são associadas sozinhas; com mais de uma, preencher na mão (exemplo no fim do script) — OS sem oficina deixam de aparecer.
2. Relogar (tokens antigos não têm permissões novas).
3. `useDashboard` (Visão Geral) ainda lê `o.payload?.servicos_selecionados` direto: mesmo bug do payload em string (top serviços vazio). Não mexido (fora de Relatórios).
4. `GET /fotos/<path>` não exige login (já era assim).
5. App do cliente / `customers`: continua sem `oficina_doc` (ver `customer_app_oficina_doc.sql`, não aplicado).

## Visão Geral (2026-10-09) — branch feat/visao-geral (parte de feat/relatorios-backend)
**O que estava errado**
1. Mesmo bug do `payload` em string: Top serviços vazio fora do demo.
2. Faturamento = nº de OS finalizadas × R$ 480 (contradizia os Relatórios); mês parcial comparado com o mês anterior INTEIRO.
3. Meta mensal fixa em R$ 20.000, sem onde editar.
4. Resumo Financeiro: custos e lucro sempre 0; frase "seu lucro aumentou X%" inventada (usava % de receita, `Math.abs`, sempre "aumentou").
5. Alertas fictícios ("aguardando aprovação" contava rascunhos) — a sidebar já tinha os reais (`useAlertasResumo`).
6. Mapa de calor: 6 colunas (sem domingo), rótulos "Seg Ter Qua Qux Sáb Dom" (sem Sex, "Qux") → tudo deslocado.
7. Selects do gráfico (7/30 dias/mês) e do Top serviços não faziam nada.
8. Mecânico/atendente viam faturamento. Saudação com nome fixo ("Lucas Andrelo"). Eixo Y quebrado (`${v/1000}.000` → "0.48.000"). Falha da API virava zeros silenciosos.

**Arquivos:** `backend/sql/visao_geral.sql`, `orders/visao_geral_views.py`, `MetaMensalSerializer`, rotas em `urls.py`, `tests/test_visao_geral.py` (45), refatoração mínima em `relatorios_views.py` (`_buscar_lancamentos`); frontend: `types/visao_geral.ts`, `utils/visao_geral.ts`, `hooks/useVisaoGeral.ts`, `hooks/useOrdens.ts` (lista de OS; `useDashboard.ts` removido), `pages/Dashboard.tsx`, `Primitives.tsx` (MetaCard editável, heatmap 7 colunas), `FaturamentoChart.tsx`, `utils/dashboard.ts` (HEAT_DAYS), `ClientesPage`/`ClientDetailsModal` (imports), `utils/api.ts`.
**Rotas:** `GET /visao-geral[?tz]` (qualquer usuário logado), `PUT /visao-geral/meta` (`configuracoes.editar`, `{"valor": n|null}`).
**Decisões**
- Blocos de dinheiro só vêm pra quem pode: `faturamento`/`meta`/`serie[].faturamento`/`servicos[].valorEstimado` (relatorios.ver ou financeiro.ver), `financeiro` (financeiro.ver), `financeiro.lucro*` (financeiro.ver_margem). A UI desenha pela presença do bloco; sem dinheiro, o gráfico vira "Ordens por dia" e o Top serviços mostra quantidade.
- Mês = dia 1 até hoje × MESMO trecho do mês anterior. Faturamento igual ao dos Relatórios (entradas do Financeiro, senão estimativa por OS).
- Resumo Financeiro = lançamentos do Financeiro no mês (receitas/custos); sem nenhum lançamento mostra "lance no Financeiro" em vez de zeros. Variação do lucro só quando há lucro anterior ≠ 0.
- Top serviços: OS **finalizadas** dos últimos 30 dias (antes: todas as OS, desde sempre); valor é ESTIMADO (tabela de preços × quantidade; fora da tabela = R$ 200) — cabeçalho "Fat. est.". Ordenação Faturamento/Quantidade funciona. Dia da semana: 0 = segunda.
- Série de 31 dias (o "Este mês" no dia 31 precisa do dia 1); o front recorta 7/30/mês.
- Meta por oficina em `admins.meta_mensal` (null = não definida). Sem a coluna a tela segue, só sem meta editável (PUT responde 503 com instrução).
- Alertas = os da sidebar (`useAlertasResumo`). Sem dados demo na Visão Geral: API fora do ar = erro com "tentar novamente".
**Validado:** 178 testes (pytest) contra Postgres real; `tsc` e `vite build` limpos; smoke no Chromium com API simulada (dono e mecânico; definir meta envia o valor certo). **Não validado:** contra o Supabase real.
**Pendências**
1. Rodar `backend/sql/visao_geral.sql` (depois de `ordens_oficina.sql`); relogar.
2. Alertas: `useAlertasResumo` é chamado na sidebar e na página (2 buscas de ordens/estoque); dá pra compartilhar depois.
3. `GET /ordens` ainda devolve TODAS as OS (com payload) pro "Ordens recentes", Ordens e Clientes — paginar é trabalho futuro.
4. "Gastos estimados" no perfil do cliente ainda usa OS finalizadas × R$ 480 (fora da Visão Geral).

## Financeiro (2026-10-11) — branch feat/financeiro (parte de feat/visao-geral)

**Problemas achados:** (1) a tabela `financeiro_transacoes` não tinha script no repositório (sem índices, travas nem FK); (2) listagem e resumo sem paginação — o Supabase corta em 1000 linhas e os totais ficavam errados; `/resumo` baixava o histórico inteiro da oficina; (3) `de`/`ate` sem validação; "hoje" (período padrão e `vencido`) vinha do relógio do servidor; (4) erros do banco viravam 500 sem explicação; (5) PATCH buscava por id e só depois checava a oficina, devolvia só "Atualizado" e dava 422 em linha antiga com `descricao` nula; voltar para pendente mantinha `data_pagamento`; (6) front: data padrão do lançamento e limites do período usavam `toISOString()` (UTC — depois das 21h no Brasil viravam o dia seguinte), erros genéricos, sem edição de lançamento, resposta antiga podia sobrescrever a nova.

**Arquivos:** `backend/sql/financeiro.sql` (idempotente: cria a tabela ou só completa colunas; CHECKs de tipo/status/valor e FK da oficina como NOT VALID; índices por oficina+competência e pendentes), `orders/financeiro_views.py` (reescrito), limites de tamanho em `FinanceiroTransacaoSerializer`, `tests/test_financeiro.py` (76 testes; conftest roda `financeiro.sql` 2×); frontend: `hooks/useFinanceiro.ts`, `FinanceiroPage.tsx`, `Financeiro/TransacaoModal.tsx` (criar/editar), `utils/financeiro_utils.ts` (`isoLocal`/`hojeLocal`), `utils/api.ts` (`tz`).

**Regras:**
- Respostas continuam em snake_case (formato que o front já usava). PATCH/POST devolvem a linha completa.
- `de`+`ate` juntos ou nenhum (aí é o mês atual no fuso `?tz`, padrão America/Sao_Paulo); inválido/invertido/maior que 800 dias → 422. `vencido` = pendente com vencimento antes de "hoje" no fuso do usuário.
- Pendente nunca guarda `data_pagamento`; marcar pago grava agora; voltar a pendente apaga. Não se cria lançamento já cancelado; cancelado não se edita (409); cancelar é `DELETE` (soft, idempotente). `tipo` não muda.
- `/resumo`: totais do período por `data_competencia` (pendentes contam como faturamento, igual Relatórios/Visão Geral); `a_receber/a_pagar/vencido_*` são a dívida em aberto agora, sem corte de período; soma em Decimal; lucro/margem só com `financeiro.ver_margem`.
- Tabela ausente/coluna faltando → 503 mandando rodar `financeiro.sql`; chave sem service_role → 500 apontando o `supabase.env`.

**Pendências / decisões:**
- Rodar `backend/sql/financeiro.sql` no Supabase (as travas entram NOT VALID; para checar o histórico: `alter table ... validate constraint <nome>`).
- OS finalizada ainda NÃO gera entrada no Financeiro (`ordem_servico_id` fica vazio). Gerar automático mudaria o faturamento de Relatórios/Visão Geral (regra "tem ≥1 entrada → só entradas") — decisão de produto.
- `saldo` = recebido − saídas pagas por competência (não por data de pagamento).

## Orçamento — Fase 0: status da OS (2026-10-12) — branch feat/os-status (parte de feat/financeiro)

**Problema:** salvar o checklist completo marcava a OS como `finalizada` (que conta como faturamento antes do serviço existir) e todo salvamento sobrescrevia o status. "Checklist preenchido" e "serviço concluído" eram a mesma coisa.

**Vocabulário** (`backend/orders/ordem_status.py`, espelho em `frontend/src/utils/ordem_status.ts`): `rascunho`, `em_orcamento`, `pendente_aprovacao`, `aprovada`, `em_execucao`, `aguardando`, `finalizada` (= serviço CONCLUÍDO; nome mantido para não quebrar Relatórios/Visão Geral), `recusada`.

**Transições:** rascunho→{em_orcamento, recusada}; em_orcamento→{rascunho, pendente_aprovacao, aprovada, recusada}; pendente_aprovacao→{em_orcamento, aprovada, recusada}; aprovada→{pendente_aprovacao, em_execucao, recusada}; em_execucao→{aguardando, pendente_aprovacao, finalizada}; aguardando→{em_execucao, rascunho, finalizada}; finalizada→∅; recusada→{em_orcamento}.

**Regras**
- POST/PUT de OS: o front só pode mandar `rascunho`/`em_orcamento` (checklist incompleto/completo) e só enquanto a OS está nessas fases; depois disso o salvamento mantém o status atual. Qualquer outro valor vira `rascunho` (OS nova).
- `PATCH /ordens/<id>/status` (`ordens.editar`): 400 sem status, 422 desconhecido, 404, 409 transição proibida ou OS alterada por outra pessoa (update otimista `.eq("status", atual)`); mesmo status = 200.
- Front: Kanban (fila / em execução / bloqueado / concluído hoje; recusada fora), filtros de Ordens (Em andamento / Aguardando / Concluídas / Recusadas), selos de todos os status; `desbloquear` usa o PATCH (o PUT só com `{status}` sempre dava 422).

**Arquivos:** `backend/orders/ordem_status.py`, `views.py`, `serializers.py`, `backend/sql/ordens_status.sql` (default, NULL→rascunho, CHECK `ordens_status_check` NOT VALID, aviso de linhas fora do vocabulário), `tests/test_ordem_status.py` (~40), ajustes em `tests/test_relatorios.py`; front: `utils/ordem_status.ts`, `useOrdemServico`, `useAtendimento`, `api.definirStatusOrdem`, `Primitives`, `atendimento_utils`, `OSKanbanCard`, `OrdensPage`, `dashboard.css`.

**Pendências**
- Rodar `backend/sql/ordens_status.sql` no Supabase. OS antigas já `finalizada` NÃO são alteradas e seguem contando como concluídas.
- Próxima: Fase 1 (modelos/backend do orçamento) — só quando for pedido.

## Orçamento — Fase 1: modelo e API (2026-10-12) — branch feat/orcamento (parte de feat/os-status)

**Modelo** (`backend/sql/orcamentos.sql`, idempotente): `orcamentos` = uma linha por VERSÃO da OS (`versao` 1, 2…; status `rascunho → enviado → aprovado | recusado | substituido`; validade em dias, total, dados de aprovação/recusa) e `orcamento_itens` (tipo `peca`/`servico`, descrição, marca, quantidade, `preco_unitario` = o que o cliente paga, `custo_unitario` interno, motivo, `estoque_item_id`/`servico_id` SEM FK — o item guarda um retrato e sobrevive se o cadastro for apagado). FK composta `(oficina_doc, ordem_id)` → `ordens` (exige o `unique (oficina_doc, id)` que o script acrescenta em `ordens`); apagar a OS leva os orçamentos. Índices únicos parciais: no máximo 1 rascunho e 1 orçamento ativo (enviado/aprovado) por OS.

**Funções SQL (atômicas, travam OS e orçamento nesta ordem):** `orcamento_criar_versao`, `orcamento_salvar` (troca a lista de itens inteira + recalcula total), `orcamento_enviar`, `orcamento_aprovar`, `orcamento_recusar`. Os status de OS que aceitam cada operação vêm do backend (`ordem_status.origens_para`, `ACEITAM_NOVO_ORCAMENTO`) — a tabela de transições continua só em Python.

**Rotas** (`orders/orcamento_views.py`, JSON camelCase): `GET/POST /ordens/<id>/orcamentos`, `GET/PATCH /orcamentos/<id>`, `POST /orcamentos/<id>/enviar|aprovar|recusar`. Leitura: `ordens.ver`; escrita: `ordens.editar` (atendente só lê). 422 validação / `sem_itens`; 409 estado (`status_invalido`, `os_status`, `rascunho_existente`, `vencido`); 404 outra oficina ou id ruim; 503 sem o script.

**Regras**
- Criar versão copia itens (e custo) e validade da mais recente. Não mexe na OS, exceto OS `recusada` → `em_orcamento` ("refazer"). Aceitam: em_orcamento, pendente_aprovacao, aprovada, em_execucao, recusada. Rascunho (checklist incompleto), aguardando e finalizada → 409.
- Enviar: exige ≥1 item; versões ativas anteriores viram `substituido`; OS → `pendente_aprovacao` (também a partir de aprovada/em_execucao = revisão). Validade = dia do envio no fuso do usuário (`?tz`, padrão America/Sao_Paulo) + `validadeDias` (padrão 7, 1–90).
- Aprovar (mecânico registra a resposta do cliente: `canal` whatsapp|presencial|telefone|app|outro, `observacao`): só `enviado`; **orçamento vencido NÃO aprova** (refazer = nova versão); OS → `aprovada`. Recusar (`motivo` opcional): de `enviado` ou `aprovado`, exceto se a OS já está em execução; OS → `recusada`.
- Editar orçamento aprovado = nova versão; a aprovação antiga segue valendo até a nova ser enviada.
- Custo/margem: `custoUnitario`, `custoTotal`, `margem`, `margemPercentual` só vão pra quem tem `financeiro.ver_margem` (hoje só o dono). Quem edita sem essa permissão não apaga o custo gravado: item com `id` conhecido e sem `custoUnitario` preserva; `null` limpa.
- Totais: por linha `round(qtd × preço, 2)` (meio pra cima), somados — banco e API calculam igual.

**Pendências / decisões**
- Rodar `backend/sql/orcamentos.sql` no Supabase (depois de `ordens_oficina.sql`).
- Fase 4 acrescenta nas funções aprovar/recusar/enviar: lançamento pendente no Financeiro e reserva de estoque (mesma transação). Hoje aprovar NÃO cria entrada no Financeiro nem reserva estoque.
- A validade padrão é fixa em 7 dias por orçamento (configuração da oficina fica pra depois).
- Próxima: Fase 2 (tela da etapa 3) — feita, ver abaixo.

## Orçamento — Fase 2: tela da etapa 3 (2026-10-13) — branch feat/orcamento-front (parte de feat/orcamento)

**Correção estrutural descoberta:** as etapas 1 e 2 não compartilhavam estado (cada uma criava seu `useOrdemServico`) e abrir uma OS existente nunca a carregava. Agora há UMA instância no `App` (`os`), passada para Entrada, Diagnóstico e Orçamento. Efeitos: não cria OS duplicada ao ir da etapa 1 para a 2, abrir OS existente carrega os dados, "nova OS" zera tudo (`novaOrdem()`), e o orçamento enxerga o diagnóstico. `saveOrder()` agora devolve `Promise<boolean>`; o botão "Ir para o orçamento" (último passo do diagnóstico) salva e só navega se salvou. O hook também guarda `ordemStatus`.

**Tela** (`features/Orcamento/`: `OrcamentoPage`, `ItensEditor`, `ItensLeitura`, `VersoesLista`, `DecisaoModais`; `hooks/useOrcamento.ts`, `types/orcamento.ts`, `utils/orcamento_utils.ts`, métodos em `utils/api.ts`): cabeçalho com cliente/veículo/status da OS, versão atual (rascunho editável ou leitura), histórico de versões, resumo com total, validade e observações; modais de enviar/aprovar (canal + observação)/recusar (motivo).

**Regras de pré-preenchimento (sugestões, nada é gravado sem o usuário montar):**
- Peças vêm do diagnóstico (`tabela_pecas` e itens do checklist em atenção/crítico); serviços vêm de sugestões do diagnóstico — **serviços NÃO são preenchidos automaticamente**, só sugeridos.
- Casamento com Estoque/Catálogo é unidirecional: o nome do item de estoque precisa CONTER o digitado (evita "Vela"/"Óleo" genéricos casarem com peças específicas). Sugestão some quando o diagnóstico já citou o item.
- Preço padrão da peça = `preco` do Estoque (Estoque não tem custo separado); do serviço = preço do Catálogo. Sugestões via `datalist`; digitar não desvincula, há botão "desvincular".
- Selo "do diagnóstico" existe só no cliente e some após ir ao servidor (aceito).
- Custo/margem só aparecem para quem tem `financeiro.ver_margem`; quem edita sem a permissão não envia `custoUnitario` (o backend preserva o gravado).
- Atendente só lê (sem botão de montar/editar).

**Limitações / pendências**
- O orçamento ainda não gera lançamento no Financeiro nem reserva estoque (Fase 4); não há PDF (Fase 3).
- Frontend sem runner de testes: utils puros checados por bundle esbuild + node; UI por smoke Playwright com API simulada (fora do repo).
- Rodar `ordens_status.sql` e `orcamentos.sql` no Supabase e validar fim a fim.
- Próxima: Fase 3 (PDF) — feita, ver abaixo.

## Orçamento — Fase 3: PDF (2026-10-13) — branch feat/orcamento-pdf (parte de feat/orcamento-front)

**Gerador** (`orders/orcamento_pdf.py`, reportlab, função pura): cabeçalho (oficina = `admins.nome`, OS, versão, data), status, validade, cliente/veículo (do payload da OS), tabela de itens (descrição, tipo/marca, motivo, qtd, valor un., subtotal), total, observações e bloco de aprovação com a assinatura. **Só o preço cobrado**: quem monta o dict (`_dados_para_pdf`) usa lista branca de campos — custo, margem e vínculos de estoque/catálogo nunca chegam ao gerador (teste confere que o custo não aparece no texto do PDF). Rascunho sai com marca d'água "RASCUNHO".

**Quando é gerado/guardado:** ao ENVIAR (documento enviado ao cliente) e REFEITO ao APROVAR (com aprovação e assinatura). Arquivo em `<ordem_id>/orcamento-vN.pdf` (e `-assinatura.png`) no mesmo bucket das fotos — apagar a OS já apaga junto (teste). Colunas novas em `orcamentos`: `pdf_path`, `pdf_gerado_em`, `assinatura_path` (idempotente em `orcamentos.sql`). Falha no Storage/PDF NÃO desfaz envio nem aprovação: a resposta traz `pdfGerado`/`assinaturaSalva` = false (a tela mostra aviso) e o `GET /pdf` gera na hora e tenta guardar de novo. Rascunho: `GET /pdf` gera pré-visualização sem guardar.

**Rota:** `GET /orcamentos/<id>/pdf` (`ordens.ver`; 404 outra oficina/id ruim; 422 sem itens). `application/pdf`, `Cache-Control: private, no-store`. API de orçamento ganha `pdfDisponivel` e `assinado`.

**Assinatura:** `POST /orcamentos/<id>/aprovar` aceita `assinatura` (data URL PNG do canvas, opcional). Validação: só PNG, ≤400 KB, 20–1600 × 10–800 px; é reencodada (fundo branco, sem metadados); traço em branco = sem assinatura; inválida → 422 e a aprovação NÃO acontece. É a assinatura do CLIENTE, desenhada na tela (sem validade jurídica — fora de escopo).

**Frontend:** `components/AssinaturaPad.tsx` (pointer events, funciona em touch); modal de aprovação ganha o campo de assinatura; botão "Baixar PDF" / "Pré-visualizar PDF" (rascunho salvo) na tela do orçamento; avisos quando o PDF/assinatura não foi guardado.

**Pendências / decisões**
- Instalar dependências novas (`reportlab`, `pillow`; `pypdf` só nos testes) e rodar `orcamentos.sql` de novo.
- O PDF de versão `recusado`/`substituido` fica como foi enviado (reflete o estado do envio/aprovação).
- Não há envio automático do PDF ao cliente (WhatsApp/e-mail) nem link público — Fase 6 (app do cliente) consome pela API.
- Próxima: Fase 4 — feita, ver abaixo.

## Orçamento — Fase 4: Financeiro + reserva de estoque (2026-10-13) — branch feat/orcamento-financeiro (parte de feat/orcamento-pdf)

Tudo em `backend/sql/orcamentos.sql` (idempotente; agora exige `estoque.sql` e `financeiro.sql` rodados antes) e dentro das MESMAS funções/transações de enviar/aprovar/recusar — não existe estado "aprovou mas o lançamento não foi criado".

**Financeiro** (`financeiro_transacoes` ganha `origem` e `orcamento_id`; índice único parcial: 1 lançamento vivo por OS+categoria de orçamento):
- **Aprovar** → até 2 lançamentos de ENTRADA `pendente`, ligados à OS (`ordem_servico_id`): categoria `pecas` e `servicos` (cada um com a soma `round(qtd×preço,2)` dos itens do tipo; categoria com total 0 não gera). Competência = dia da aprovação (fuso do usuário), cliente = da OS, descrição "OS-77 · Peças (orçamento v1)". Total do orçamento = soma dos lançamentos (teste).
- **Revisar** (nova versão de orçamento aprovado) → ao ENVIAR a versão nova, os lançamentos pendentes passam a refletir o novo total (categoria que zerou é cancelada), a OS volta a `pendente_aprovacao`; reaprovar não duplica.
- **Recusar/cancelar** (também da revisão) → lançamentos pendentes viram `cancelado`. **Lançamento já PAGO nunca é alterado**: vira o aviso `lancamento_pago` (ajuste manual no Financeiro). Apagar a OS faz o mesmo cancelamento.
- Editar/excluir o lançamento à mão no Financeiro vale até a próxima sincronização (nova versão enviada sobrescreve o valor dos pendentes).

**Estoque** (`estoque_reservas`, única por OS+item; some com a OS ou com o item): só itens ligados ao Estoque (`estoqueItemId`) reservam. Aprovar/enviar revisão REFAZ as reservas da OS a partir do orçamento. **Reservar além do que há não bloqueia** (a peça pode ser comprada): a resposta traz `efeitos.faltas` (reservado × disponível, descontando reservas de outras OS) e a tela avisa. `GET /estoque` traz `reservado` por item (omitido se 0; funciona sem o script). A BAIXA real do estoque é da Fase 5 (conclusão do serviço) — hoje a reserva não altera `quantidade`.

**API:** respostas de enviar/aprovar/recusar trazem `efeitos` (omitido se nada mudou): `financeiro[{categoria, acao: criado|atualizado|cancelado, valor}]`, `reservas`, `liberadas`, `faltas[{itemId, nome, reservado, disponivel}]`, `avisos[{codigo, categoria}]`. `orcamento_enviar` ganhou o parâmetro `p_nome` (o script remove a assinatura antiga da função).

**Frontend:** caixa de resumo na tela do orçamento depois de cada operação (verde; amarela quando há falta de estoque ou lançamento pago); "N reservado" no card do Estoque e no seletor de peças do orçamento.

**Pendências / decisões**
- Rodar de novo `backend/sql/orcamentos.sql` (e antes `estoque.sql`, `financeiro.sql` se ainda não rodou).
- Os lançamentos entram como PENDENTES por competência na data da aprovação, então Relatórios/Visão Geral já os contam como faturamento (regra atual: entradas não canceladas). Se for melhor contar só o pago, é ajuste nessas telas — não feito.
- A tela do Financeiro ainda não marca visualmente "veio de orçamento" (o campo `origem` já vem na API).
- Próxima: Fase 5 — feita, ver abaixo.

## Orçamento — Fase 5: execução e fechamento (2026-10-14) — branch feat/orcamento-fechamento (parte de feat/orcamento-financeiro)

Novo script `backend/sql/ordens_execucao.sql` (idempotente; exige `ordens_status.sql`, `estoque.sql` e `orcamentos.sql` rodados antes).

**Conclusão atômica** (`ordem_concluir`, via RPC; trava a OS e os itens de estoque): status → `finalizada` e BAIXA do estoque o que a OS reservou (1 movimento de `saida` por item, ligado à OS; reserva liberada). Se reservado > quantidade física, **nada muda** e a API responde 409 `estoque_insuficiente` com `faltas`; com `ignorarFaltas: true` baixa só o que existe (estoque nunca negativo) e informa o que faltou em `baixasFeitas`. Concluir de novo é 409 (não baixa duas vezes). `ordens` ganha `concluida_em`, `concluida_por_nome`, `obs_conclusao`.
- `POST /ordens/<id>/concluir` `{observacao, ignorarFaltas}` (permissão `ordens.editar`).
- `PATCH /ordens/<id>/status` com `finalizada` passa pelo MESMO caminho (não há como finalizar sem baixar o estoque).
- `GET /ordens/<id>/fechamento`: orçamento aprovado, reservas (com `falta`), baixas e, só com `financeiro.ver`, os lançamentos da OS. Custo/margem só com `financeiro.ver_margem`.
- **Concluir NÃO recebe pagamento**: os lançamentos pendentes continuam pendentes até alguém registrar o recebimento no Financeiro.
- **Relatórios e Visão Geral usam os valores reais** do orçamento aprovado (serviços e `valorReal`); nome do serviço agrupado é determinístico.

**Frontend:** tela `Fechamento` (etapa 4, opcional): Iniciar execução (aprovada), Pausar/Retomar (em_execucao/aguardando), Concluir serviço com observação e aviso de estoque insuficiente ("Tentar de novo" / "Concluir mesmo assim"); depois de concluída mostra quem/quando, baixas e lançamentos. Botão "Fechamento" na tela do orçamento; OS em execução/aguardando/finalizada abre direto no fechamento. Atendente só consulta.

**Pendências / decisões**
- Rodar `ordens_execucao.sql` no Supabase (e os anteriores se faltar algum).
- Não há reabrir OS finalizada nem estorno da baixa (ajuste manual no Estoque).
- Itens do orçamento sem vínculo com o Estoque não baixam nada (só os ligados via `estoqueItemId`).
- Fase 6 (cliente aprova pelo link) → ver a seção "Orçamento — Fase 6A" no fim. Conta/app do cliente (parte B) segue pendente.

## Alertas — tela dedicada (2026-10-15) — branch feat/alertas (parte de feat/orcamento-fechamento)

Só frontend; nenhum SQL/endpoint novo. Antes, o sino/bloco da sidebar levavam ao Atendimento (provisório) e o sino do cabeçalho desktop mostrava um "8" fixo.

- **Tela `Alertas`** (`NavPage 'alertas'`, `features/Dashboard/Alertas/AlertasPage.tsx`): alertas agrupados por tipo, com filtro Todos/Urgentes/Atenção, "Atualizar", estado "Tudo em dia" e erro com "Tentar de novo" (falha de API nunca vira "nenhum alerta"). Cada alerta tem um botão de ação (ex.: "Ver no Estoque" já abre o Estoque com a busca no item) e, nos de OS, "Abrir OS". Entrada: sino (desktop e mobile — no mobile agora sempre visível), bloco da sidebar e card "Alertas importantes" do painel (inclusive "Ver todas" e cada linha, que antes não faziam nada).
- **Regra em um lugar só:** `utils/alertas.ts`. `useAlertas` entrega a lista; `useAlertasResumo` virou só uma contagem por cima dela (sidebar, sino e tela nunca divergem). Buscas simultâneas de ordens/estoque são compartilhadas.
- **Tipos atuais (mesmas regras de antes):** OS bloqueada (status `aguardando`, com motivo e há quanto tempo), estoque baixo (ativo, mínimo > 0 e quantidade ≤ mínimo), cliente a avisar (finalizada hoje e não avisada) e item em quarentena. Ordem dos grupos = ordem em `FONTES_ALERTA`.
- **Como incluir um tipo novo (orçamento vencido, lançamento pendente…):** 1) acrescentar o id em `FonteAlertaId`; 2) acrescentar a fonte em `FONTES_ALERTA` (`gerar` devolve `AlertaItem[]` com título, detalhe e `acao`); 3) se precisar de dado novo, pôr o campo em `ContextoAlertas` e buscá-lo em `hooks/useAlertas.ts`. A tela não muda. Candidatos já mapeados: orçamento enviado sem resposta/vencido, peça reservada sem estoque pra concluir, lançamento pendente de OS concluída.

**Pendências / decisões**
- ~~Os alertas de "cliente a avisar" dependem do overlay local~~ → resolvido na seção abaixo (vai pro banco).
- Não há "dispensar/adiar" alerta (o `id` de cada alerta já é estável pra isso).
- A tela de Alertas, como a de Atendimento, não tem o cabeçalho com sino no desktop (só a sidebar).

## Alertas — cliente avisado no banco + alertas de orçamento/financeiro (2026-10-17) — branch feat/alertas-backend

**Passo do usuário:** rodar `backend/sql/alertas.sql` no Supabase SQL Editor (depois de `ordens_oficina.sql`). Sem ele nada quebra: o front mostra um aviso e segue com os 4 alertas locais.

- **Cliente avisado no banco:** `alertas.sql` acrescenta `ordens.cliente_avisado` (bool, default false), `cliente_avisado_em`, `cliente_avisado_por_nome`. `PATCH /ordens/<id>/cliente-avisado` `{avisado: bool}` grava (quem tem `ordens.ver`). Quando a coluna existe, **o banco é a fonte da verdade**; o overlay local (`revisacar:atendimento-overlay`) só vale se o banco não respondeu (script não rodado). Marcações antigas do navegador sobem uma única vez pro banco (sem repetir). "Finalizada hoje" agora usa `concluida_em ?? updated_at` (editar a OS não "refinaliza" mais).
- **`GET /alertas`** (blocos independentes; o que o usuário não pode ver vem omitido e o que depende de script ausente vem em `indisponiveis`): `orcamentosSemResposta` (orçamento `enviado` vencido por `validade_ate` ou há ≥ 2 dias), `aprovadasParadas` (OS `aprovada` há ≥ 1 dia do aceite, execução não iniciada), `reservasSemEstoque` (por item, reservas somadas > quantidade em estoque, lista as OS), `semPagamento` (entrada pendente de OS `finalizada` há ≥ 1 dia; `vencido` se `data_vencimento` < hoje; **só dono/gerente**, exige `financeiro.ver`).
- **Front:** 8 fontes em `FONTES_ALERTA` (4 locais + 4 do backend). Severidade do grupo = a do item mais grave; sem pagamento vira urgente com ≥ 7 dias (`DIAS_PAGAMENTO_URGENTE`) ou vencido. Atalhos: Abrir orçamento, Abrir OS, Ver no Financeiro/Estoque/Atendimento. Falha parcial do `/alertas` mostra aviso e mantém os alertas locais.
- **Testes:** `tests/test_alertas.py` (44), suíte total 474.

**Pendências / decisões**
- Limiares (2 dias orçamento, 1 dia aprovada/pagamento, 7 dias urgência) são constantes — ajustar se a oficina quiser.
- Alerta de pagamento só considera lançamentos com `ordem_servico_id`; lançamentos avulsos não entram.
- O passo 3 (dispensar/adiar) está na seção abaixo. Ideias não pedidas: auto-atualizar, alertas por papel.

## Alertas — adiar e dispensar (2026-10-18) — branch feat/alertas-backend

**Passo do usuário:** rodar `backend/sql/alertas.sql` de novo no Supabase (idempotente; agora também cria `alertas_dispensados`, com RLS ligada e sem policy — só o backend acessa). Sem ele, esconder um alerta responde 503 com essa instrução e o resto da tela segue normal.

- **Por usuário, no banco:** cada um esconde só pra si (o que o gerente dispensa continua aparecendo pro dono). Chave = oficina + usuário (`dono` ou `func:<id>`) + id do alerta (`<fonte>:<id do objeto>`). Vale em qualquer aparelho. Qualquer cargo pode (é preferência do próprio usuário, não precisa de permissão).
- **Dois jeitos:** *Adiar* (1, 3 ou 7 dias; a API aceita 1–30): some até o prazo e volta sozinho. *Dispensar*: some até a causa se resolver — quando o alerta deixa de existir, a tela apaga o registro (`POST /alertas/dispensados/limpar`), então, se o problema voltar, o alerta reaparece.
- **Quando NÃO limpa o dispensado:** se o bloco do banco falhou, se o usuário não tem a permissão do bloco (ex.: mecânico e financeiro) ou se o script daquela origem não rodou — `fontesCompletas` em `utils/alertas.ts`. Evita apagar o que foi dispensado por causa de uma falha momentânea.
- **API:** `GET /alertas` traz `dispensados` (adiados vigentes + dispensados); `PUT /alertas/dispensados/<id>` `{modo:'adiar',dias}` | `{modo:'dispensar'}`; `DELETE` volta a mostrar (204, idempotente); `POST .../limpar {ids}` (até 200; só apaga dispensados). Id validado (`<fonte conhecida>:<id>`). Escrever apaga de passagem os adiados vencidos do usuário.
- **Tela:** cada alerta tem "Adiar ou dispensar" (abre 1 dia / 3 dias / 7 dias / Dispensar / Cancelar). Depois de esconder, aviso com **Desfazer** por 8 s. Seção "Adiados e dispensados · N" no fim, com "Voltar a mostrar" e "Adiado até dd/mm às hh:mm". O número da sidebar, do sino, do painel e dos filtros já desconta o que está escondido (estado único em `useAlertas`). Esconde na hora e desfaz sozinho se o servidor recusar (mostra o erro).
- **Testes:** 35 novos em `tests/test_alertas.py` (509 no total); `fake_supabase` ganhou `upsert`.

**Pendências / decisões**
- Um alerta adiado/dispensado **não volta se piorar** (ex.: estoque baixo que zerou, orçamento que venceu). Dá pra fazer "volta se a severidade subir" depois.
- Adiar é em dias corridos a partir de agora (não "até amanhã 8h").
- Dois alertas com o mesmo título (ex.: "Filtro de óleo" em reserva e em estoque baixo) são independentes — esconder um não esconde o outro.

## Orçamento — Fase 6A: link público do cliente (2026-10-18) — branch feat/alertas-backend

O cliente **não precisa de conta nem de app**: a oficina gera um link, manda (copiar ou WhatsApp) e o cliente abre no celular, vê os valores e aprova ou recusa. Parte B (conta/app do cliente) **não foi iniciada**.

**Passos do usuário**
1. Rodar `backend/sql/orcamento_link.sql` no Supabase SQL Editor, **depois** de `orcamentos.sql` (idempotente; RLS ligada e sem policy — só o backend acessa). Sem ele, o bloco do link na tela do orçamento mostra a instrução (503) e o resto segue normal; o alerta de resposta do cliente fica fora até o script rodar.
2. **Hospedagem:** o painel não tem roteador; a página pública é montada pelo `main.tsx` quando o caminho é `/o/<código>`. O host precisa devolver o `index.html` para `/o/*` (Vercel: rewrite no `vercel.json`; Netlify: `_redirects`). O repo não tem nenhum desses arquivos e a hospedagem não foi verificada. O `sw.js` já cai no `/index.html` em navegações.

**Como funciona**
- **Código do link** = `<id>.<HMAC>` derivado do `id` da tabela `orcamento_links` com a `SECRET_KEY` do servidor. **O código não fica no banco** (vazar o banco não dá link nenhum) e a oficina consegue ver o mesmo link de novo. Código malformado ou com assinatura errada é rejeitado **antes de tocar no banco**, com 404 uniforme (não dá pra distinguir "não existe" de "assinatura errada").
- **Um link ativo por orçamento** (índice único parcial). Só orçamento **enviado** tem link. O link vale 30 dias (`LINK_DIAS`); aprovar só dentro da validade do orçamento. "Gerar link novo" revoga o anterior (o antigo passa a dizer "link substituído", 410); "Desativar" revoga sem criar outro. Orçamento já respondido, vencido ou substituído **continua abrindo, mas só mostra a situação** e não deixa responder de novo.
- **Oficina** (`ordens.ver` pra ver, `ordens.editar` pra gerar/renovar/desativar): `GET|POST|DELETE /orcamentos/<id>/link`. A tela do orçamento (versão enviada e atual) ganha o bloco **Link para o cliente**: copiar, "Enviar por WhatsApp" (mensagem pronta com nome, veículo e link; só monta o número com DDD brasileiro válido — sem telefone válido o WhatsApp abre pra escolher o contato), quantas vezes o cliente abriu e quando, "Gerar link novo", "Desativar link", "Ver se o cliente abriu". Quando o cliente responde, o bloco mostra "O cliente aprovou/recusou pelo link" e **Atualizar o orçamento**. **Nada é enviado automaticamente.**
- **Cliente** (sem login; `GET /publico/orcamentos/<código>`, `/pdf`, `POST .../aprovar`, `.../recusar`): só recebe o preço cobrado (**nunca custo, margem, status interno da OS, ids ou scripts**). Aprovar exige **nome (≥ 2 letras) + caixa "Li e aceito"**; guarda data/hora, **IP**, nome e observação. Recusar aceita motivo opcional. Os dois reaproveitam `orcamento_aprovar`/`orcamento_recusar` (mesmos efeitos de Financeiro, reserva de Estoque e status da OS) com trava extra: pelo link **não dá pra recusar um orçamento já aprovado**. Ordem de trava no banco: OS → orçamento → link (sem deadlock). Aprovado pelo link grava `aprovacao_canal = 'link'` (a oficina vê "Aprovado pelo cliente … pelo link do orçamento").
- **Abuso:** limite por IP (120 req/min; 20 códigos inválidos/10 min; 10 decisões/10 min) e por link (20 decisões/10 min) → 429. IP = último salto do `X-Forwarded-For`. Erros públicos nunca vazam detalhe interno (mensagens amigáveis; 404/410/429/409/422).
- **Página pública** (`features/OrcamentoPublico/OrcamentoPublicoPage.tsx`): uma coluna, botões ≥ 44 px, campos 16 px (sem zoom no iPhone), sem rolagem horizontal em 390 px; **fora** do `AuthProvider`/`App` (não lê a sessão da oficina nem manda `Authorization`); `noindex` e `referrer: no-referrer`; estados aprovado/recusado/vencido/substituído mostram a situação e escondem os botões; 409/410 ao responder recarrega e mostra a situação real; falha de rede/500 mantém o formulário.
- **Alertas:** novo grupo **"Clientes que responderam"** (aprovado = informativo, recusado = atenção, com motivo; some depois de 3 dias — `respostaClienteDias`) e os "Orçamentos sem resposta" passam a dizer "link enviado, ainda não aberto" / "link aberto pelo cliente". Bloco `respostasDoCliente` no `GET /alertas` (permissão `ordens.ver`; script ausente vai em `indisponiveis`).
- **Testes:** `tests/test_orcamento_link.py` (~75: token, rotas da oficina, vazamento na rota pública, decisões, abuso/limites, script ausente, alertas); suíte total **584**. Front: sem runner — checagens de funções puras via esbuild+node e `smoke12.py` no navegador com API simulada (124 verificações) + regressão dos smokes 5–11.

**Pendências / decisões**
- Aprovação pelo link **não tem assinatura desenhada** (o registro é nome + caixa + data/hora + IP); a oficina ainda pode aprovar com assinatura na tela de sempre.
- **Limite de requisições é em memória, por processo**: com vários workers cada um conta o seu (e zera no reinício). Pra rigor total, mover pro banco/Redis.
- A "validade" que o cliente vê usa o dia de hoje em America/Sao_Paulo.
- O painel da oficina **não atualiza sozinho** quando o cliente responde: vale o alerta (ao abrir/atualizar a tela de Alertas) ou "Ver se o cliente abriu".
- Link expirado/revogado não é reativável: gerar um novo.
- Parte B (conta do cliente, histórico de orçamentos no app) não iniciada.

## Auditoria QA (17/10) — itens 1 e 2 do roteiro (2026-10-20) — branch feat/alertas-backend

Base: relatório "Avaliação de Qualidade & Segurança" (só o lado da oficina; o app do cliente ficou de fora). Pendentes do roteiro, nesta ordem: #17 estado de login no banco, #18 isolamento entre oficinas no banco, #21 refresh token em cookie httpOnly, #22 README + testes de front, #23 limpeza.

**#19 — CI roda o pytest.** Novo job `backend-tests` em `.github/workflows/ci.yml` (instala `requirements-dev.txt`, que traz o Postgres descartável dos testes). O lint passou a usar `backend/.flake8`: ele já falhava (292 avisos); corrigidos os reais (imports sem uso, linhas em branco, fim de arquivo) e silenciados os que são estilo/idioma do pytest (`l` como nome de variável, fixtures importadas nos testes, imports no meio de `views.py`/`serializers.py`). **O CI só roda em pull request para `main`** — ele só será exercitado de verdade quando o PR for aberto.

**#20 — configuração de produção** (`DjangoSet/setting.py`):
- `DEBUG` agora é **falso por padrão** (aceita true/1/yes/on). Para desenvolver, `DEBUG=True` no `supabase.env`.
- `ALLOWED_HOSTS` é **obrigatório** em produção e não aceita `*` (o servidor nem inicia). O `RENDER_EXTERNAL_HOSTNAME` que o Render injeta é aceito sozinho. Em desenvolvimento sem a variável vale localhost/127.0.0.1/testserver.
- `SecurityMiddleware` + `XFrameOptionsMiddleware` (nosniff, referrer-policy, COOP, X-Frame-Options DENY). Só em produção: `SECURE_PROXY_SSL_HEADER` (HTTPS do Render), HSTS de 30 dias (`SECURE_HSTS_SECONDS`; subir pra 31536000 depois de confirmar) e `SECURE_SSL_REDIRECT` opcional (desligado: o Render já redireciona).
- **Antes de subir no Render confira as variáveis:** `DEBUG` (pode ficar sem ou `False`), `DJANGO_SECRET_KEY` (se não existir o deploy não sobe), `ALLOWED_HOSTS`. Atenção: sem `DJANGO_SECRET_KEY` o sistema antes usava uma chave de desenvolvimento pública — que também assina os links de orçamento; defina uma chave nova e secreta.
- Testes: `tests/test_settings.py` (9). Suíte total: 593.

## Segurança do banco — RLS em todas as tabelas (2026-10-21) — PR #25

Novo script `backend/sql/seguranca_rls.sql` (idempotente; testado num Postgres descartável). Liga o RLS em toda tabela de `public` **sem policies** e tira de `anon`/`authenticated` o acesso a tabelas, sequências e funções (inclusive as de orçamento/estoque, que por padrão ficam executáveis por todos). O `service_role` (backend das duas apps) ignora RLS: nada muda pra elas. Não usa FORCE (o app do cliente conecta como `postgres`, dono). **Pré-requisito:** o `SUPABASE_KEY` do Render ser a chave `service_role` — senão o sistema para. Ligar o RLS por oficina (policies) fica como etapa futura (item #18 da auditoria).

## Entrada — fotos obrigatórias (2026-10-22) — branch feat/fotos-obrigatorias (parte de main)

**Pedido:** na tela de fotos da entrada, 5 fotos obrigatórias fixas (hodômetro com o painel aceso mostrando os avisos, frente, traseira, lateral direita, lateral esquerda) + fotos adicionais livres; não avançar ao diagnóstico sem as 5 resolvidas; saída "Não consigo tirar esta foto" com motivo curto; registrar quem e quando; comprimir antes de enviar; usável com uma mão em 390px.

**Como era:** `ordens.fotos_paths` (lista de caminhos `<ordem_id>/<uuid>.<ext>` no bucket `test-bucket`) sem nenhuma informação de qual foto é, quem tirou ou quando; as fotos só subiam em lote no `saveOrder()`; só a câmera (`CameraCapture`) comprimia; nenhum bloqueio.

**Passo do usuário:** rodar `backend/sql/ordens_fotos.sql` no SQL Editor do Supabase (idempotente, depois de `ordens_oficina.sql`; RLS ligada e sem policy — só o backend acessa). Sem ele nada quebra: a tela avisa, não exige as 5 e as fotos adicionais seguem como antes.

**Banco** (`ordem_fotos`, uma linha por OS+item): `slot` (CHECK nos 5 ids), `situacao` (`foto`|`pulada`), `path` ou `motivo` (CHECK de coerência: foto exige caminho e proíbe motivo; pulada exige motivo de 3–120 caracteres e proíbe caminho), `por_nome`/`por_tipo`/`por_id`/`em`, `refeitas`. FK composta `(oficina_doc, ordem_id)` → `ordens` com `on delete cascade`. As fotos adicionais continuam em `fotos_paths`.

**Rotas** (`orders/fotos_obrigatorias.py`, JSON camelCase): `GET /ordens/<id>/fotos-obrigatorias` (`ordens.ver`) → `itens`, `total`, `resolvidas`, `completo`, `faltam`; `PUT .../<slot>` (multipart, campo `file`, uma foto por vez) e `POST .../<slot>/pular` `{motivo}` (`ordens.editar` OU `ordens.criar`, como o "cliente avisado": o atendente cria OS). Respondem com o `item` alterado + o resumo, pra tela atualizar o "3 de 5" sem outra chamada.

**Regras**
- Quem e quando vêm do TOKEN e do relógio do servidor, nunca do corpo. Tirar de novo substitui a linha, apaga a foto velha do Storage e soma 1 em `refeitas`; pular um item que tinha foto também a remove. Se o banco recusa depois do upload, o arquivo novo é removido (sem órfão); se falha o upload, nada é gravado (502).
- Arquivos em `<ordem_id>/obrig-<slot>-<uuid>.<ext>`, na pasta da OS: apagar a OS já limpa tudo. Validação por magic bytes (JPEG/PNG/WebP/HEIC), máx 5 MB.
- **Bloqueio no servidor:** `PUT /ordens/<id>` com a OS em `rascunho` só sobe para `em_orcamento` com as 5 resolvidas. Faltando, o salvamento NÃO falha: grava tudo, a OS fica em rascunho e a resposta traz `fotos_obrigatorias_pendentes`. OS que já passou da entrada NÃO é cobrada (decisão do usuário: só rascunho). Só dá pra mexer nos itens enquanto a OS é rascunho/em_orcamento (409 `os_status` depois disso; ler continua valendo).
- Frontend: o bloqueio vale no botão "Encerramento" da tela de fotos, nas abas da entrada e no "Próxima etapa" do encerramento (que também mostra um aviso com atalho "Ir para as fotos").

**Frontend:** `useFotosObrigatorias` (dentro de `useOrdemServico`, estado único), `utils/fotos_obrigatorias.ts` (espelho dos 5 ids/limites do backend — manter igual), `utils/imagem.ts` (compressão), `Steps/Initial/StepPhoto.tsx` reescrito + `FotosObrigatorias/` (`FotoObrigatoriaItem`, `PularFotoSheet`, ícones). Ao chegar nas fotos sem OS, salva o rascunho (um salvamento por vez: `saveOrder` agora reaproveita o que já está em curso, senão dois disparos criariam duas OS). Cada foto sobe na hora; se a internet cair a foto já comprimida fica guardada pra "Tentar enviar de novo". Mantido o `react-webcam` (decisão do usuário: no iOS a câmera nativa devolve a foto sozinha e aqui dá pra tirar em sequência e controlar a qualidade). Compressão: lado maior 1600 px, JPEG 0,75 — vale também pras fotos adicionais. As 5 entram no PDF da OS antes das adicionais, com o nome do item.

**Correções feitas no caminho**
- `api.ts` fixava `Content-Type: application/json` em todo `authFetch`, inclusive em upload `FormData` (o navegador precisa montar o boundary). Agora ignora o fixo quando o corpo é `FormData`.
- O `StepWrapper` usa `will-change: transform`, o que prende elementos `position: fixed` ao tamanho da PÁGINA e não da tela. A câmera e a folha do motivo agora renderizam por portal no `<body>`.

**Validado:** 647 testes (pytest, Postgres real descartável; 54 novos em `tests/test_fotos_obrigatorias.py`; o teste de status ganhou as 5 fotos resolvidas, pois a regra mudou de propósito) e lint limpo; `tsc` + `vite build` limpos; funções puras do front (esbuild + node); smoke no Chromium em 390px com API simulada e câmera falsa (fluxo completo, bloqueio por botão e por aba, refazer, motivo por atalho e texto livre, falha de rede + reenvio, 4 de 5, modo sem script, alvos ≥ 44 px, sem rolagem horizontal, câmera/folha dentro da tela). **NÃO validado:** nada contra o Supabase/Storage reais nem em celular de verdade (câmera do iPhone/Android, permissão, EXIF/rotação reais).

**Pendências / decisões**
- Rodar `ordens_fotos.sql`; testar no celular com o build de produção (`npm run build && npm run preview`).
- A faixa de abas (`StepTabs`) fica mais larga que 390 px com a aba "Encerramento" ativa (já era assim; não mexido).
- Lista de itens fixa no código (sem configuração por oficina, como pedido). Se virar configurável, é tabela nova + o espelho do front sai.
- `GET /fotos/<path>` continua sem login (já anotado) — as 5 fotos usam o mesmo endpoint pra miniatura.
- Foto escolhida da galeria só existe nas adicionais; as 5 obrigatórias são sempre pela câmera (evita foto antiga fora do registro de confiabilidade).
- Itens "pulados" não têm prazo nem alerta pra serem refeitos depois; o motivo fica visível na tela de fotos e no registro, mas ainda não aparece no PDF.

## Cadastro — etapa 2: dados da oficina (2026-10-25, branch `feat/cadastro-etapa-2-dados-oficina`)
O cadastro do dono tem 3 etapas no painel da marca (`authFlows.ts`): 1 Registre sua conta, 2 Cadastre as informações da sua oficina, 3 Seja bem-vindo ao Revisacar. Antes só a 1 existia e `criarAdmin` já autenticava direto. Esta entrega faz a **etapa 2**; a 3 fica pra depois.

**Arquivos:** `pages/auth/OficinaStep.tsx` (novo, formulário), `utils/oficina_config.ts` (novo, validação + gravação), `pages/AuthScreen.tsx`, `pages/AuthPage.tsx`.

**Fluxo:** etapa 1 → `criarAdmin` cria a conta, mas o `AuthScreen` guarda o resultado em vez de chamar `onAuthenticated` → etapa 2 (painel acende o quadrado 2, o 1 vira ✓) → ao continuar, grava os dados e só então chama `onAuthenticated` e cai no dashboard. Campos: nome da oficina, telefone/WhatsApp, endereço, taxa de mão de obra (R$/hora), abre às/fecha às (padrão 08:00–19:00). Todos obrigatórios; fechamento tem que ser depois da abertura (mesma regra de Configurações).

**Onde grava:** no blob `oficina_config` do `localStorage`, o mesmo que a tela de Configurações lê/grava e de onde `horario_funcionamento.ts` lê o horário (a etapa avisa as telas de Agendamento por `notificarHorarioAtualizado`). CNPJ e e-mail vêm da etapa 1, então Configurações já abre com os dados reais e não com os de exemplo (`WORKSHOP_DEFAULTS`).

**Decisões**
- Sem etapa 2 não há sessão: o login só é efetivado ao concluí-la. O seletor Dono/Funcionário some enquanto a etapa 2 está ativa (trocar de lado desmontaria o formulário e perderia a sessão recém-criada).
- Sem botão "voltar": a conta já existe.

**Validado:** `tsc` + `vite build` limpos; smoke no Chromium (API de cadastro simulada, desktop 1440 e mobile 390): conta criada sem sessão, quadrado 2 aceso, 4 erros ao tentar continuar vazio, horário inválido recusado, gravação completa em `oficina_config`, sessão só depois da etapa 2, Configurações exibindo nome/CNPJ/e-mail/telefone/endereço/taxa/horário cadastrados, sem erro de JS e sem rolagem horizontal. **NÃO validado:** contra o backend/Supabase reais.

**Pendências / decisões**
- Os dados ficam só no navegador (como Configurações já fazia): não vão pro banco nem acompanham a conta em outro dispositivo. Levar `oficina_config` pro backend é um passo à parte, e vale pra Configurações inteira.
- Se a pessoa fechar a aba entre as etapas 1 e 2, a conta existe mas sem dados da oficina: ela entra pelo login normal e Configurações abre com os valores de exemplo até ela preencher.
- Etapa 3 (boas-vindas): quando existir, `onConcluir` em `AuthScreen.tsx` passa a avançar pra ela (`onProgress('cadastro', 2)`) em vez de autenticar direto (há um TODO no lugar).

## Cabeçalho com o cargo e fim do "modo demonstração" (2026-10-30, branch `feat/cabecalho-cargo-sem-demo`)
- **Cargo no cabeçalho:** o canto superior direito do painel mostrava "Administrador" para todo mundo. Agora mostra o cargo de quem está logado (Dono, Gerente, Mecânico, Atendente) via `utils/cargo.ts` (`rotuloDoCargo`). Sessões antigas sem `cargo` caem no `tipo` (Dono / Funcionário).
- **Modo demonstração removido.** Em desenvolvimento, qualquer falha de API (backend local fora do ar, `VITE_API_URL` errada) trocava a tela por dados fictícios e mostrava o selo "dados de demonstração". Agora a falha mostra o erro real, em todos os ambientes. Saíram o fallback dos hooks (Estoque, Financeiro, Relatórios, Serviços, Veículos, Clientes, Agendamentos, Atendimento, Alertas), o selo das 7 telas e os geradores de dados falsos (`buildSeed*`, `agregarOrdensLocal`, ~900 linhas); o `useEstoque` também perdeu os caminhos de escrita locais do modo demo.
- **Consequência:** sem backend, as telas mostram erro/vazio em vez de dados de exemplo. Pra desenvolver, suba o backend local (o `API_BASE` cai em `http://127.0.0.1:8000`).
- **Validado:** `tsc` + `vite build` limpos (cópia temporária com os conflitos de merge da `main` resolvidos), "demonstração" ausente do bundle, helper de cargo testado em Node. **NÃO validado:** no navegador contra o backend real.
- **Não mexido:** nos hooks de Veículos/Clientes/Agendamentos/Serviços o ramo de escrita "sem API" (`usingApi` falso) continua; só deixou de ser alcançado por dados fictícios. A barra lateral e o menu mobile ainda rotulam o nome como "Oficina", inclusive para funcionário.
## Acesso da equipe — login de funcionário em qualquer aparelho (2026-10-29, branch `feat/acesso-equipe-link`)
**Problema:** o login de funcionário (nome + PIN) depende do CNPJ da oficina guardado no `localStorage` do aparelho (`revisacarDeviceOficinaDoc`). Funcionário e PIN já ficavam no banco, mas num computador novo ele caía em "Configurar este dispositivo" e tinha que saber o CNPJ de cabeça. E não havia como trocar a oficina pareada: um CNPJ digitado errado prendia o aparelho.

**Entrega**
- **Código da oficina + link `/f/<código>`.** Migração `0006_codigo_acesso_equipe.sql` (`admins.codigo_acesso`, único). Código de 8 caracteres sem 0/O/1/I/L (≈ 8,5e11 combinações), gerado com `secrets`. Em Configurações, o card "Acesso da equipe" (`AcessoEquipeCard.tsx`, só com `funcionarios.gerenciar`, ou seja, o dono) gera o código, copia código/link, manda por WhatsApp, gera um novo (o antigo para de valer) ou desativa o link.
- **Backend** (`orders/acesso_equipe_views.py`): `GET/POST/DELETE /oficina/acesso-equipe` (login + `funcionarios.gerenciar`) e `GET /publico/oficina/<código>` (sem login) → `{oficinaDoc, nome}`. Formato inválido é descartado antes de tocar no banco; código errado e desativado respondem o mesmo 404; limite de 30 consultas/min por IP; `Cache-Control: no-store` e `noindex`. Coluna ausente (0006 não rodada) → 503 com mensagem clara.
- **Frontend:** `/f/<código>` (`features/AcessoEquipe/AcessoEquipePage.tsx`, montada no `main.tsx`) troca o código pela oficina, grava a mesma chave que o login já lia e abre o login no lado do funcionário, já com a lista de nomes. Link inválido/desativado explica e deixa seguir pro login normal.
- **Tela do funcionário:** o pareamento pede o código da oficina (CNPJ continua como alternativa) e o seletor ganhou "Não é a sua oficina? Trocar". No login do dono entrou "É funcionário? Entre com seu PIN".

**Arquivos:** backend `orders/acesso_equipe_views.py`, `orders/urls.py`, `sql/migrations/0006_codigo_acesso_equipe.sql`, `tests/test_acesso_equipe.py` (21 testes), `tests/conftest.py`. Frontend `utils/acesso_equipe_utils.ts`, `utils/api.ts`, `main.tsx`, `App.tsx`, `pages/AuthPage.tsx`, `pages/AuthScreen.tsx`, `pages/FuncionarioLogin/FuncionarioLoginScreen.tsx`, `features/Dashboard/Configuracoes/AcessoEquipeCard.tsx`, `features/Dashboard/ConfiguracoesPage.tsx`.

**Rodar no Supabase antes de usar:** `backend/sql/migrations/0006_codigo_acesso_equipe.sql` (idempotente).

**Validado:** testes do backend (21 novos, Postgres real descartável; suíte inteira 774 passando); `tsc` e `vite build` limpos numa cópia temporária com os conflitos de merge abaixo resolvidos; funções puras do código/link conferidas em Node. **NÃO validado:** fluxo no navegador contra o backend/Supabase reais (link aberto em outro computador, WhatsApp, cópia pro clipboard).

**Decisões e pendências**
- O código dá acesso só ao que o CNPJ já dá (nome da oficina e a lista nome/cargo). O PIN segue protegido pelo bloqueio anti-força-bruta. Desativar o link não desfaz aparelhos já configurados nem o pareamento por CNPJ: o que protege o acesso é o PIN, e `ativo=false` no funcionário.
- Sem QR code por enquanto (exigiria uma dependência nova); copiar link e WhatsApp resolvem. Fácil de somar depois.
- O host precisa devolver o `index.html` para `/f/*`, como já precisa para `/o/*` (ver Fase 6A). O `vite preview` já faz isso.
- **`main` com conflitos de merge commitados** (commit `96dfcf2`): `frontend/index.html` (linhas 17–21) e `frontend/src/components/Topbar.tsx` (linhas 199–234) têm `<<<<<<<`/`>>>>>>>`, então `npm run build` falha na `main` hoje. Não mexido nesta entrega (é escolher entre os dois lados); precisa resolver antes do próximo deploy.
- Falha pré-existente na `main`: `tests/test_estoque_sql.py::test_item_que_esta_numa_receita_nao_pode_ser_apagado`. Não mexido.

## Regras dos campos dos checklists (2026-11-03)

**Problema:** os campos dos checklists (entrada, inspeção, encerramento e orçamento) aceitavam qualquer coisa — ano com letras, km livre, telefone/CPF/e-mail sem padrão, textareas sem limite.

**Como ficou (duas camadas, uma fonte única em cada ponta):**
- Front: `utils/campos_checklist.ts` (limites `LIM`, validadores, `sanitizarPrefill`) + `components/inputs/masks.ts` (`FILTRO` = regex dos caracteres removidos ao digitar). O `Input` ganhou os tipos `nome`, `ano`, `km`, `chassi` e as props `filter` (regex) e `validate` (formato conferido ao sair do campo). `validateStep1`/`validateStep5` somam formato + obrigatório e bloqueiam "Próximo"/"Gerar PDF".
- Backend: `orders/campos_os.py` espelha as mesmas regras e é ligado nos serializers da OS (`serializers.py`). Telefone, CPF/CNPJ e km são gravados só com dígitos.
- Regras: nome (letras, espaço, `'`, `.`, `-`; 2–100), CPF/CNPJ com dígito verificador, telefone BR (DDD + 8/9 dígitos), e-mail (≤120), placa antiga/Mercosul, ano 4 dígitos (1900 … ano+1), chassi VIN 17 (sem I/O/Q), km até 7 dígitos, datas reais (2000 até hoje; saída não anterior à entrada), textareas com limite e contador, tabela de peças (quantidade 1–999, código/marca/modelo com charset e tamanho), item livre do checklist (≤60, sem repetir, ≤50), orçamento (números só com dígito/ponto/vírgula, validade 2 dígitos).
- Achados corrigidos junto: o backend **descartava** `obs_cliente` (Relato do cliente), `itens_adicionais`, `troca_set` e `tabela_pecas` ao salvar a OS (o front já os lia de volta); a data de saída padrão usava UTC (depois das 21h virava "amanhã"); o nome com hífen/apóstrofo era mutilado pelo `onlyText`.
- O servidor continua aceitando o Nº da OS no formato antigo (`OS-1`); o formulário só deixa digitar números.
- Prefill (veículo/agendamento) passa pelas mesmas regras antes de entrar no formulário.

## Veículos ↔ Clientes: vínculo, fotos e "Nova OS" (2026-10-31)
**Arquivos:** backend `orders/carteira.py`, `orders/clientes_views.py`, `orders/veiculos_views.py`, `sql/migrations/0007_fotos_veiculos.sql`, `tests/test_carteira.py` (+21), `tests/conftest.py`. Frontend `features/Dashboard/Veiculos/OwnerPicker.tsx` (novo), `VehicleFormModal.tsx`, `ChangeOwnerModal.tsx`, `VeiculosPage.tsx`, `features/Dashboard/Clientes/ClientFormModal.tsx`, `ClientesPage.tsx`, `hooks/useVeiculos.ts`, `hooks/useClientes.ts`, `utils/veiculos_utils.ts`, `utils/clientes_utils.ts`, `pages/InitialChecklist.tsx`, `pages/Dashboard.tsx`, `types/*`.

**Vínculo veículo ↔ cliente.** O backend/banco já tinham (`customer_vehicles.customer_id`, `proprietario.clienteId` conferido contra a carteira); faltava a tela: o formulário só aceitava texto e dizia "em breve". Agora `OwnerPicker` (cadastro/edição do veículo e "Alterar proprietário") escolhe um cliente da carteira (manda `clienteId`) ou cadastra um novo (texto, como antes). Na edição, o dono só é reenviado se mudou. A tela de Clientes passa a cruzar veículos pelo `clienteId` (antes só por nome).

**Fotos.** Estavam sendo ignoradas pelo backend (cliente e veículo) e o formulário mandava o arquivo cru. Agora seguem o estoque: comprime no navegador (cliente 480px; veículo 800px/640px), envia data URL, backend valida (jpeg/png/webp/gif ou https, ≤ 700 mil caracteres) e grava. Cliente em `customers.avatar_url` (sem migration; conta do app continua sendo do próprio cliente → 403 se a oficina tentar trocar); veículo em `foto_data_url` + `fotos_adicionais` (máx. 5), migration 0007. `null` limpa; chave ausente não mexe. **Salvar veículo sem foto não depende da 0007.**

**"Nova OS" a partir do veículo.** `veiculoParaPrefill` + `OSPrefillInput.apenasPreencher`: com proprietário preenche cliente (nome, CPF/CNPJ, telefone, e-mail) e veículo (modelo, placa, ano, cor, combustível, chassi); sem proprietário, só o veículo. Só preenche — a OS é criada quando o mecânico salvar (o "Iniciar Atendimento" continua criando na hora, como antes). Não leva a quilometragem cadastrada (o Km da entrada é o do hodômetro de agora).

**Rodar no Supabase antes de usar fotos de veículo:** `backend/sql/migrations/0007_fotos_veiculos.sql` (idempotente).

**Decisões e pendências**
- Fotos ficam no próprio registro (como o estoque), então `GET /veiculos` e `GET /clientes` devolvem todas. Com a frota crescendo, vale migrar para o Storage (a coluna `foto_principal_path` da 0003 já está reservada para isso).
- `foto_principal_path` não foi reaproveitada: é caminho de Storage lido pelo app do cliente.
- ~~`ProdutoModal.tsx` (Estoque) ainda exibe "A foto fica salva só nesta sessão", o que já não é verdade.~~ Resolvido em 2026-11-21: o aviso (que também existia no `CriarKitModal.tsx`) foi removido; o backend já gravava a foto em `estoque_itens`/`estoque_kits.foto_data_url` desde o módulo de Estoque.
## Auditoria UX/UI e responsividade do painel (2026-10-30, branch `feat/ux-responsivo`)
**Auditoria:** 11 telas medidas por script e por print no build de produção ligado ao backend do Render, em 390×844, 768×1024, 844×390 (celular deitado), 1024×768 e 1366/1440. O pior caso era o notebook (980–1279 px): larguras fixas pensadas para 1440 px.

**Corrigido**
- **Visão Geral:** as grades `1fr 420px` e `320px 1fr 310px` viraram classes com `minmax` (`.visao-geral__*` em `dashboard.css`). Abaixo de 1280 px o gráfico ocupa a linha toda, Resumo e Alertas dividem uma linha e Ordens Recentes ocupa a largura inteira. Antes, em 1024 px, o card de Ordens ficava com cerca de 20 px e o seletor de período era cortado. No tablet (≥ 720 px) os KPIs saem do carrossel e ficam em grade de 3, e os cards vão em pares. O mini-gráfico dos KPIs desceu para o lado do valor (passava por cima do título).
- **Tabela de OS:** as colunas fixas somavam cerca de 780 px, então as ações saíam do card em 1024 px. Agora as colunas são flexíveis, e abaixo de 1280 px a coluna Placa some e a placa aparece sob o cliente. O nº da OS virou `<button>` e as ações têm 34 px com rótulo.
- **Veículos e Clientes:** os cards usam `auto-fill, minmax(250px)` pelo espaço real (antes eram 4 colunas fixas a partir de 980 px, mesmo com a sidebar). Os rótulos dos indicadores quebram linha em vez de cortar.
- **Sidebar:** fica parada de verdade. Um `position: relative` inline anulava o `sticky`, e a altura era `auto`. Agora tem `100dvh` com rolagem própria, e o botão "Criar Nova Solicitação" ficou compacto (tinha 56 px de padding vertical). Os ícones do dock ganharam `aria-label`.
- **Toque (layout compacto ou `pointer: coarse`):** regra única em `index.css` deixa todo botão e `role=button/tab/radio` com no mínimo 44×44 px. Os ícones quadrados que não podem crescer usam `.tap-area` (área estendida pelo `::after`). Campos com 44 px também no tablet. O voltar das telas virou `.dashboard-back-button` (era 24 px). Os links "Ver todas" e "Editar" ganharam alvo de 44 px sem mudar o desenho.
- **Teclado:** a linha de OS e os itens de alerta da Visão Geral recebem foco e abrem com Enter/Espaço.
- **Celular deitado (altura < 500 px):** a barra inferior caiu de 93 para 56 px (ícone ao lado do rótulo), e a topbar rola junto com a página. Antes as duas ocupavam 37 % da tela.
- **Linha de OS no celular:** a margem negativa fixa de −20 px gerava 6 px de rolagem horizontal na tela de Ordens.
- **Troca de tela:** volta ao topo (a rolagem é da página e a tela nova abria no meio).

**Validado:**
- `tsc` e `vite build` limpos;
- no navegador, nas 11 telas em 390, 768 e 1024 px: zero rolagem horizontal e nenhum alvo de toque menor que 44 px (em 390 e 768);
- prints em 844×390 e 1440 px.

**NÃO validado:**
- iPhone e Android reais (só emulação de viewport);
- modais e formulários abertos um a um;
- leitor de tela.

**Não mexido (pendências):**
- A casca (Sidebar, MobileTopbar, MobileNav) continua copiada em 12 telas. Vale um `AppShell` único depois do PR #38, que mexe em `Dashboard.tsx`.
- A cor da marca no código é `#CC1400` (59 valores fixos), e o briefing fala em Coral Red `#FF3231`. Decisão da equipe.
- Sobraram variáveis de tema escuro sem uso.
- Configurações e Financeiro não têm o botão "voltar" no celular.
- Esta branch evita as linhas que o PR #38 altera (imports e topo do `Dashboard.tsx`, `App.tsx`, `main.tsx`, `vite.config.ts`).

**2ª rodada — celular (2026-10-30, mesma branch).** O usuário achou o celular ainda ruim. Revi tela por tela em 360 px (Android pequeno) olhando os prints, não só as medições.
- **Causa grande:** `styles/ui.css` nunca era importado. O `PanelFooter` das etapas da OS dependia de `.panel-footer` (fixo embaixo, safe-area, "Salvar rascunho" + "Próximo" ocupando a largura), e o rodapé ficava solto no fim da página, com botões pequenos. Agora `components/ui.tsx` importa o arquivo. Ele também vale no desktop, como o código já previa.
- **Densidade:**
  - Os indicadores de Clientes, Veículos, Estoque e Agenda viram uma faixa de uma linha que desliza (`.stats-faixa`). Antes eram 2–3 linhas de cartões (cerca de 250 px) antes do primeiro item.
  - Os filtros da tela de Ordens ficam numa linha deslizante (antes eram 3 linhas).
  - A linha de OS perdeu o ícone genérico de carro abaixo de 640 px, e o cliente e o veículo não quebram mais em 3 linhas.
  - Veículo sem foto mostra uma faixa decorativa baixa (16:5) em vez de cerca de 185 px vazios.
- **Texto:**
  - O valor dos KPIs não quebra mais "R$" numa linha e o número na outra (fonte com `clamp` e o mini-gráfico encolhe primeiro).
  - "BLOQUEADOS" não passa mais da coluna no Atendimento.
  - O cabeçalho dos modais não espreme mais o título: as ações descem de linha.
  - O carrossel da Visão Geral ficou sem barra de rolagem visível.
- **Financeiro:** o seletor de período ocupa o espaço que sobra ao lado de "Novo Lançamento".
- **Erro evitado:** a faixa de filtros, sem `minWidth: 0` dentro de uma coluna com `flex-wrap`, alargava a página inteira para 604 px (o celular daria "zoom out"). Foi corrigido e a varredura agora mede `innerWidth`.
- **Não mexido:** a Agenda mobile (feita por outro integrante) tem dois botões "+" na tela ("Novo Agendamento" e a nova OS da barra). Vale a equipe decidir.
## Desempenho — telas lentas no Render (2026-10-30, branch `perf/telas-mais-rapidas`)
**Medido em produção antes da mudança (conta de teste):** ida e volta até o backend sem banco ≈ 0,47 s; cada consulta ao Supabase ≈ +0,3 s. `/alertas` 3,5 s, `/visao-geral` 2,7 s, `/relatorios` 2,5 s, `/agendamentos` 2,3 s. E o principal: **8 chamadas simultâneas saíam em fila** (0,97 s → 4,75 s, uma atrás da outra), porque o Render roda `gunicorn DjangoSet.wsgi` sem configuração = 1 processo que atende uma requisição por vez. Cada tela dispara 5 a 10 chamadas juntas.

**Entrega**
- **`backend/gunicorn.conf.py`** (o gunicorn lê sozinho, sem mudar o painel do Render): 2 processos × 8 threads (`gthread`), timeout 60 s, recicla processo a cada ~1000 requisições, log com o tempo de cada chamada (`%(M)sms`). Ajustável por `WEB_CONCURRENCY`, `GUNICORN_THREADS`, `GUNICORN_TIMEOUT`. Teste local com um app que demora 0,5 s: 8 chamadas simultâneas de 4,05 s → 0,52 s.
- **Consultas em paralelo dentro das rotas** (`orders/paralelo.py`, `em_paralelo`/`em_paralelo_cada`): `/alertas` (5 blocos + dispensados juntos), `/visao-geral` (5 consultas juntas), `/relatorios` (2 rodadas em vez de 6 consultas em fila), `/agendamentos` (clientes, mecânicos e OS ligadas juntos). O supabase-py é seguro entre threads (cada consulta monta os próprios cabeçalhos). As entradas do Financeiro passaram a ser buscadas antes de saber se a oficina usa o Financeiro; se não usar, o resultado (e o erro, se a tabela não existir) é ignorado — regra de faturamento igual.
- **Frontend dividido por tela** (`utils/telaSobDemanda.ts`, `React.lazy`): o pacote inicial caiu de 1.288 KB (335 KB gzip) para 183 KB (60 KB gzip). A tela de login não baixa mais os gráficos; as outras telas são baixadas em segundo plano depois que a Visão Geral aparece (troca de tela continua instantânea) e a troca usa `startTransition` (a tela atual fica à mostra até a próxima chegar). Depois de um deploy, uma aba antiga que peça um arquivo que não existe mais recarrega uma vez. `vite.config.ts`: o `manualChunks` antigo deixava o React dentro do arquivo dos gráficos (563 KB) — agora só o React tem arquivo próprio.

**Validado:** pytest 781 (6 novos em `test_paralelo.py`), flake8, `tsc`, `vite build`; build novo em `localhost:3000` contra o backend de produção, conta de teste: todas as telas abrem (Visão Geral, OS, Atendimento, Agenda, Clientes, Veículos, Estoque, Catálogo, Relatórios, Financeiro, Configurações, Alertas, Dicas, Entrada, Diagnóstico, Orçamento, Fechamento) em ~0,1 s depois de pré-carregadas, sem erro de JS. **NÃO validado:** o ganho do backend em produção (só depois do deploy da `main`).

**Fora do código (decisão da equipe)**
- **Região:** cada consulta leva ~0,3 s entre o Render e o Supabase. Conferir no painel se o serviço do Render e o projeto do Supabase estão na mesma região; se não, mover o backend para a região mais próxima do Supabase reduz todas as telas.
- **Servidor dormindo:** no plano gratuito o backend dorme depois de 15 min sem uso e a primeira chamada demora ~1 min. Opções: plano pago, ou um "ping" a cada 10 min (consome as 750 h/mês gratuitas do workspace).
- Teste instável pré-existente: `test_publico_nao_vaza_custo_margem_nem_dados_internos` procura o texto "61" na página pública e às vezes o código aleatório do link contém "61".

## Cadastro pulava "Sua oficina" + mensagens de erro para o usuário (2026-11-04, branch `fix/cadastro-oficina-e-mensagens-erro`, parte de `main`)
**Problema 1 — etapa 2 do cadastro sumida.** Na `main` o `OficinaStep.tsx` existia, mas o `AuthScreen.tsx` nunca o renderizava (ainda tinha o TODO da etapa 2): `criarAdmin` ia direto para a animação de boas-vindas e depois para o painel. As branches `feat/cadastro-etapa-2-dados-oficina` e `fix/animacao-apos-etapa-2` nunca chegaram à `main` por inteiro. Agora o fluxo é conta → **Sua oficina** → animação → painel. O áudio da animação é destravado no clique de "Continuar" da etapa 2 (é lá que a animação começa). Os dados vão para `oficina_config` no navegador e `sincronizarOficinaConfig` os sobe ao servidor na primeira abertura do painel (já existia).

**Problema 2 — mensagens de erro de desenvolvedor.** O `handleResponse` jogava o corpo cru da API como `message` e as telas só tiravam as aspas: apareciam `{"doc":["CNPJ inválido"]}`, `Failed to fetch`, HTML de erro 500 e recados como "Rode backend/sql/… no SQL Editor do Supabase". Cadastro com e-mail repetido nem era checado (caía no erro do banco → 500).
- **Frontend:** `utils/api_erro.ts` ganhou `ApiError` e `criarErroDaResposta`; todo erro de `api.ts` (e falha de rede) sai com `message` em português: usa o texto do servidor quando é legível, tira o nome interno do campo (`doc` → só "CNPJ inválido"), troca as mensagens em inglês do DRF, esconde recado técnico (banco, migration, supabase, SQL, stack trace, HTML) e cai numa frase por status (401, 403, 404, 409, 429, 5xx, sem conexão). `mensagemDoErro`/`corpoDoErro` continuam iguais para os hooks; o corpo original fica em `ApiError.corpo`. Em desenvolvimento o detalhe técnico vai para o `console.warn`, nunca para a tela. `erros.ts` agora só reexporta.
- **Telas de entrada** (`AuthScreen`, `FuncionarioLoginScreen`, `ResetPasswordScreen`, cadastro de funcionário em Configurações): usam `mensagemDoErro`; o login/cadastro do dono confere antes de enviar (CNPJ com dígito verificador, nome, e-mail, senha de 6+ caracteres e confirmação) e o pareamento do funcionário por CNPJ também recusa CNPJ inválido.
- **Backend (`views.py`):** cadastro confere **e-mail já cadastrado** além do CNPJ (409 com frase clara) e trata a corrida de dois cadastros iguais (unique 23505 → 409; outra falha → 503 sem detalhe). Login: "Doc ou senha incorretos" → "CNPJ ou senha incorretos". Redefinição de senha, "esqueci o e-mail", e-mail repetido de funcionário, "Parâmetro 'status' obrigatório", fotos sem arquivo e o `Erro ao baixar foto: {e}` (vazava a exceção) agora falam com o usuário; o detalhe técnico fica no log.

**Validado:** pytest 878 (9 novos em `tests/test_cadastro_login_mensagens.py`), `tsc` e `vite build` limpos, e as regras de tradução de erro conferidas com um script Node (corpo JSON, inglês do DRF, recado técnico, HTML 500, rede, compatibilidade com erros antigos). **NÃO validado:** o fluxo no navegador (clicar no cadastro até o painel) nem contra o Supabase real.

**Pendências / decisões**
- Se a pessoa fechar a aba entre a etapa 1 e a 2, a conta existe sem os dados da oficina (já era assim na entrega original da etapa 2).
- Mensagens de "tabela/coluna ainda não existe no banco" continuam no backend (e no log) para quem opera o deploy; na tela viram "O servidor está indisponível…".
- Não criei um handler global de exceção do DRF: mexeria em todas as rotas. O front já trata qualquer 500 sem JSON com uma frase simples.

## Reserva de caixa — percentual de cada pagamento guardado à parte (2026-11-05, branch `feat/reserva-caixa`, parte de `main`)
**Pedido.** Um cliente da oficina guarda 20% do valor de cada serviço num "caixa de emergência" (só fica guardado). Outras oficinas não fazem isso, ou usam outro percentual: tem que ser opcional por oficina, sem mudar nada para quem não liga. A oficina escolhe também **onde** a reserva incide: só serviços, só peças ou os dois.

**Conceito.** Não é desconto: o cliente paga o mesmo valor e a receita continua inteira (Resumo, Relatórios, Alertas e Visão Geral não mudam). A reserva é uma separação interna, com saldo e histórico próprios, que continua dentro do Saldo do caixa.

**Arquivos:** `backend/sql/migrations/0008_reserva_caixa.sql`, `orders/reserva_views.py`, `ReservaConfigSerializer`/`ReservaRetiradaSerializer` em `serializers.py`, rotas em `urls.py`, permissão `financeiro.reserva` em `rbac.py`, `tests/test_reserva.py`; frontend: `Configuracoes/ReservaCaixaCard.tsx`, `Financeiro/ReservaCard.tsx`, `Financeiro/RetiradaReservaModal.tsx`, `hooks/useReserva.ts`, `utils/reserva_utils.ts`, tipos em `Financeiro/types.ts`, métodos em `api.ts`.

**Rotas:** `GET/PUT /financeiro/reserva/config`, `GET /financeiro/reserva`, `POST /financeiro/reserva/retiradas`, `DELETE /financeiro/reserva/retiradas/<id>`.

**Decisões**
- **Desligada por padrão.** `admins.reserva_config` (jsonb `{ativa, percentual, escopo}`) nasce vazia: nenhuma oficina muda de comportamento até o dono ligar em Configurações. Escopo: `servicos` | `pecas` | `ambos` (as categorias de entrada `servicos` e `pecas`, as mesmas que o orçamento aprovado já gera separadas por OS). Percentual de 1 a 100 na tela (o servidor aceita casas decimais).
- **Tabela própria** `financeiro_reservas` (depósitos e retiradas), em vez de um tipo novo em `financeiro_transacoes`: assim nenhuma consulta existente enxerga a reserva e não há risco para quem não usa.
- **Gatilho no banco** (`reserva_sincronizar`) em vez de código nas rotas: cobre qualquer caminho que marque uma entrada como paga (e o que vier no futuro), na mesma transação do pagamento. Quem não usa a reserva sai nas primeiras linhas do gatilho.
- **Quando nasce:** a entrada passa a `pago`. Pendente não reserva. Voltou a pendente / cancelada / saiu do escopo → o depósito é cancelado; valor editado → recalculado. Pagamento antigo nunca ganha reserva retroativa (ligar a reserva vale só para os próximos pagamentos).
- **Snapshot:** o depósito guarda o percentual e o escopo da época; mudar a configuração depois não reescreve o histórico.
- **Retirada** confere o saldo sob trava por oficina (duas retiradas ao mesmo tempo não estouram; testado com threads). Desfazer marca como cancelada (nunca apaga). A retirada só abate o saldo da reserva — se pagou uma despesa, o dono lança a saída em Novo Lançamento.
- **RBAC:** ver saldo/config = `financeiro.ver` (dono e gerente); configurar e retirar = `financeiro.reserva` (só dono; ajustável em `rbac.py`).
- **Sem a migration 0008** o sistema segue normal: as rotas da reserva respondem 503, o Financeiro não mostra o card nem erro, e Configurações avisa que ainda não está disponível.
- Configuração corrompida no jsonb (percentual inválido, escopo desconhecido) nunca derruba um lançamento financeiro: o gatilho lê de forma defensiva e simplesmente não reserva.

**Validado:** pytest 931 (53 novos em `test_reserva.py`; conferi que os testes falham de verdade quando o gatilho é removido ou vira retroativo), flake8, `tsc`, `vite build`, e navegador (Playwright) com API simulada: oficina sem reserva não vê nada, dono liga/salva/vê no Financeiro, retirar/desfazer, recusa por saldo, gerente só vê, migration ausente, 390px sem rolagem horizontal. **NÃO validado:** nada contra o Supabase/PostgREST reais (gatilho e funções rodaram em Postgres real descartável); a ordem de aplicação (`financeiro.sql` antes da 0008).

**Pendências / ideias para depois**
1. Rodar `backend/sql/migrations/0008_reserva_caixa.sql` no SQL Editor do Supabase (idempotente).
2. Saldo livre no Resumo (Saldo do caixa − reserva) e a reserva no resumo da OS (`/ordens/<id>/fechamento`): não incluídos para não mexer em rotas que todo mundo usa.
3. Reserva só sobre mão de obra (sem peças dentro de "serviços") depende de separar mão de obra de serviço no orçamento; hoje o escopo segue as categorias do Financeiro.
4. Retirada que vira saída automática no caixa (hoje o dono lança a saída à parte).
5. Se um pagamento já reservado for estornado depois de a reserva ser gasta, o saldo fica negativo e a tela avisa (decisão: não bloquear o estorno).

## Taxa da maquininha nas entradas + reserva de caixa sobre o líquido (2026-11-09, branch `feat/taxa-maquininha`, parte de `main`)

**Problema.** Entrada paga em maquininha (Mercado Pago etc.) sofre uma taxa que o sistema ignorava: saldo, lucro e reserva contavam o valor cheio. A taxa varia por maquininha, por forma de pagamento e por oficina, então não dá para estimar: **o dono informa** (o valor está no extrato da maquininha).

**Arquivos:** `backend/sql/migrations/0009_taxa_maquininha.sql`, `orders/taxa.py` (novo), `serializers.py`, `financeiro_views.py`, `relatorios_views.py`, `visao_geral_views.py`, `tests/test_taxa_maquininha.py`; frontend: `Financeiro/TransacaoModal.tsx`, `Financeiro/KpiCards.tsx`, `Financeiro/types.ts`, `FinanceiroPage.tsx`.

**Decisões**
- **`valor` continua sendo o bruto** (o que o cliente pagou); nova coluna `taxa` (R$, padrão 0). **Líquido = `valor - taxa`, sempre calculado**, nunca gravado (dois números gravados podem divergir).
- **Onde cada número aparece:** Faturamento, Relatórios, Visão Geral (receitas) e preço da OS seguem **brutos**. `recebido`, `saldo`, `a_receber` e o fluxo de caixa usam o **líquido**. **Lucro = faturamento − taxas − despesas** (a taxa é custo), no Resumo e na Visão Geral (os dois batem). O Resumo ganhou `taxas`; cada lançamento volta com `taxa` e `valor_liquido`.
- **Travas:** `taxa >= 0`, `taxa < valor` e só entrada pode ter taxa — na API (422) e no banco (`financeiro_taxa_check`).
- **Reserva sobre o líquido:** `reserva = (valor − taxa) × percentual`; `financeiro_reservas.base_valor` passa a guardar o líquido. O gatilho também escuta `taxa`, então corrigir a taxa depois recalcula o depósito. Depósitos **já existentes não são reescritos** pela migration: seguem sobre o bruto até a entrada ser editada.
- **Tela:** no lançamento de entrada com débito, crédito ou pix aparece "Taxa da maquininha (opcional)" com a prévia "Cai na conta". Dá para deixar vazio e preencher depois editando. A lista mostra "líquido" abaixo do valor quando há taxa; o card Faturamento mostra o total de taxas.
- **Quem não usa nada muda:** o backend só grava `taxa` quando é maior que zero; sem a migration 0009 o Resumo, a Visão Geral e os Relatórios repetem a consulta sem a coluna (`com_taxa`) e seguem como antes. Só salvar uma taxa maior que zero exige a migration (503 explicando).

**Validado:** pytest 976 (25 novos; conferi que os de reserva falham se o gatilho voltar a usar o bruto), flake8, `tsc`, `vite build`. **NÃO validado:** nada contra o Supabase/PostgREST reais, nem a tela no navegador.

**Pendências / ideias para depois**
1. Rodar `backend/sql/migrations/0009_taxa_maquininha.sql` no SQL Editor do Supabase (idempotente; depois da 0008).
2. Preencher a taxa em **%** (hoje só em R$), tabela de taxas por oficina que sugira o valor, e parcelamento (recebimento em datas diferentes) — ficaram de fora de propósito.
3. Pendentes e entradas geradas pela OS (orçamento aprovado) nascem sem taxa; o dono edita ao receber.
4. Resumo da OS (`/ordens/<id>/fechamento`) ainda lista só o bruto de cada lançamento.

## Minha conta: trocar o nome e excluir a conta (2026-11-17, branch `feat/minha-conta-nome-excluir`, parte de `main`)

**Pedido.** Só dava para mudar o nome da oficina; o nome de quem usa a conta (dono e funcionário) não. E não havia como excluir a conta.

**O que entrou**
- **Trocar o nome** (`PATCH /conta`): vale para dono (`admins.nome`) e funcionário (`funcionarios.nome`), qualquer cargo, sem permissão especial — cada um mexe só na **própria** conta (o alvo vem do token, nunca do corpo). **Não** mexe no nome da oficina (`config_oficina`). Devolve um **token novo** com o nome novo (o nome vai dentro do token e é usado em `criado_por_nome`), e o app atualiza o topo sem sair da sessão. Regras: 2–80 caracteres, espaços repetidos/quebras de linha viram um espaço, sem caracteres de controle. Funcionário desativado/removido recebe 404 (o token ainda vale por minutos).
- **Excluir a conta** (`POST /conta/excluir`): exige a palavra **EXCLUIR** e a confirmação de identidade — **senha** para o dono, **PIN** para o funcionário. Errar a senha/PIN responde **403** (não 401, para o app não achar que a sessão caiu) e conta no limite de 5 tentativas em 15 min (dono: contador próprio `conta:<CNPJ>`; funcionário: o mesmo do PIN do login).
  - **Funcionário:** remove só o cadastro e as sessões dele. Agendamentos em que era o mecânico ficam sem mecânico; ordens e lançamentos antigos guardam o nome como texto e continuam.
  - **Dono: apaga a oficina inteira** (ordens, fotos, orçamentos e links, estoque, serviços, financeiro e reserva de caixa, agenda, convites, carteira, funcionários, sessões e a conta). Tudo no banco numa **transação só** — função `conta_excluir_oficina` (migração **0010**): ou apaga tudo ou nada (uma FK inesperada desfaz tudo e o app responde "nada foi apagado"). Só o `service_role` executa. Arquivos do Storage (`<ordem_id>/...`) saem **depois**, em segundo plano; falha ali só é registrada em log (não desfaz a exclusão).
  - **Não é apagado:** conta do app do cliente (`customers.origem = 'app'`) e o veículo dela — só some o vínculo com a oficina (`oficina_clientes`) e a marca `oficina_origem_doc` do veículo. Cadastros de balcão (`origem = 'oficina'`) são apagados.
- **Tela:** card "Minha conta" no fim de Configurações (todos os cargos veem): campo "Seu nome" + "Salvar nome" e zona de perigo com modal de confirmação (texto diferente para dono e funcionário). Ao concluir, sai da sessão e, no dono, apaga a cópia local da oficina (`oficina_config`, overlay do atendimento, aparelho lembrado); o tema fica.

**Arquivos:** `backend/sql/migrations/0010_excluir_conta.sql`, `orders/conta_views.py` (novo), `orders/serializers.py` (`ContaNomeSerializer`), `orders/auth_store.py` (limite de tentativas), `orders/urls.py`, `tests/test_conta.py` (46 testes, Postgres real), `tests/conftest.py` (carrega a 0004/0010 e cria os papéis `anon`/`authenticated`); frontend: `Configuracoes/MinhaContaCard.tsx`, `utils/conta_utils.ts`, `utils/api.ts`, `context/AuthContext.tsx` (`atualizarNome`), `ConfiguracoesPage.tsx`.

**Validado:** pytest 1026, flake8, `tsc`, `vite build`; navegador (Chromium, API simulada): dono no desktop e funcionário a 390px — renomear (espaços limpos, token trocado, topo atualizado), nome inválido bloqueado, modal com botão travado até senha/PIN + EXCLUIR, erro de senha/PIN mantém a sessão, sucesso sai e limpa a cópia local. **NÃO validado:** contra o Supabase/PostgREST/Storage reais (a função SQL foi testada em Postgres local, não no Supabase).

**Pendências / ideias para depois**
1. Rodar `backend/sql/migrations/0010_excluir_conta.sql` no SQL Editor do Supabase (idempotente). Sem ela, excluir a conta do dono responde 503 explicando; **trocar o nome e excluir funcionário funcionam sem a migração**.
2. Se uma tabela nova passar a referenciar `admins(doc)`, incluí-la na função (senão a exclusão é barrada e desfeita — por desenho, nunca apaga pela metade).
3. Exclusão "suave" (período para desfazer / exportar os dados antes) e avisar o dono por e-mail ficaram de fora.
4. O dono pode excluir a conta mesmo com funcionários cadastrados: eles são apagados junto (o modal avisa).

## Cadastro automático de cliente e veículo pelo checklist, sem duplicar (2026-11-18, branch `feat/checklist-cadastro-automatico`, parte de `main`)

**Pedido.** Se no checklist de entrada o cliente ou o veículo ainda não existe no sistema, cadastrar sozinho pelo próprio checklist — sem duplicar. Veículo: a placa. Cliente: nome repete, telefone não é confiável e CPF é opcional, então não havia chave óbvia.

**Regra adotada: só reaproveita por sinal forte; sinal fraco vira sugestão na tela, nunca fusão automática.** Tudo dentro da carteira da própria oficina.
- **Veículo:** placa normalizada (sem hífen, maiúscula). Existe → reaproveita; senão cadastra. Se a placa está no nome de **outra pessoa** (carro vendido), a OS fica com a pessoa digitada, o dono do veículo **não** muda sozinho e a resposta avisa (trocar o dono é na tela Veículos).
- **Cliente, nesta ordem:** (1) cadastro escolhido na sugestão da tela (`cliente.id`); (2) CPF/CNPJ; (3) e-mail; (4) dono da placa, se o digitado for compatível (mesmo nome **ou** mesmo telefone); (5) **telefone E nome** iguais (nome sem acento/caixa e sem "da/de/do"; telefone sem máscara, sem 55, com o 9); (6) o vínculo que a OS já tinha (corrigir digitação não cria outra pessoa); (7) nada bateu → cliente de balcão novo.
- **Telefone sozinho e nome sozinho NÃO juntam cadastros** (família usa o mesmo número; existem homônimos; "João Silva" ≠ "João Silva Neto"). Nesses casos a tela mostra "Já existe um cadastro parecido. É a mesma pessoa?" e a pessoa confirma com um toque ou diz "É outra pessoa".
- **Permissão:** só cadastra quem tem `clientes.editar` (dono, gerente, atendente). **Mecânico não tem**: a OS dele é salva e ligada ao que já existe, sem criar cadastro; a resposta avisa.

**Marca e ano.** `customer_vehicles` exige `brand` e `year` no banco (compartilhado com o app do cliente) e o checklist não tem "Marca". O texto de "Modelo" vai inteiro para `model` e `brand` fica vazio. **Sem o ano o veículo NÃO é cadastrado** (nada é inventado): o cliente é cadastrado normalmente, a tela avisa "informe o ano" e o veículo entra no salvamento seguinte em que o ano estiver preenchido.

**Corrida (dois salvamentos ao mesmo tempo).** Migração **0011**: índice único parcial `(oficina_origem_doc, plate_norm)` em veículos não excluídos. Se o INSERT cair em 23505, o backend usa o veículo que o outro salvamento acabou de criar. Cliente **não** tem trava no banco (nome+telefone não dá índice único confiável): a janela de corrida existe, mas é estreita; a tela Clientes é a rede de segurança para mesclar manualmente.

**Marcas no cadastro:** cliente e veículo criados levam "Cadastrado automaticamente pelo checklist (OS …)" em `oficina_clientes.observacoes` / `customer_vehicles.notes`, para o dono achar e completar.

**Tela (passo Identificação).** Painéis sob o bloco do cliente e do veículo: sugestões de cadastro existente (cliente: CPF, e-mail, nome+telefone, telefone, nome parecido; veículo: placa já cadastrada, com o dono) com "Usar este cadastro" / "Desfazer"; veículos do cliente escolhido para tocar em vez de digitar a placa; "Cliente novo / Veículo novo: será cadastrado ao salvar" (só para quem pode cadastrar e com a lista carregada). Depois de salvar, banner fechável "Cliente e veículo cadastrados automaticamente". Editar o **nome** para outra pessoa solta o vínculo com o cadastro escolhido; telefone/e-mail/CPF podem ser atualizados sem soltar (o checklist **não altera** o cadastro existente).

**Contrato que mudou:** `os_vinculo.py` deixou de ser "só liga, nunca cria". Três testes de `test_carteira.py` foram atualizados para o novo contrato (um deles mudou de nome). A resposta de `POST/PUT /ordens` ganhou `vinculo` (`customer_id`, `vehicle_id`, `cliente_criado`, `veiculo_criado`, `avisos`).

**Arquivos:** `backend/orders/cadastro_checklist.py` (novo), `os_vinculo.py`, `views.py`, `serializers.py` (`id` opcional em cliente/veículo da OS), `sql/migrations/0011_veiculo_placa_unica_oficina.sql`, `tests/test_cadastro_checklist.py` (41 testes, Postgres real), `tests/conftest.py`, `tests/test_carteira.py`; frontend: `utils/cadastro_existente.ts`, `hooks/useCadastrosExistentes.ts`, `Steps/Initial/CadastroExistente.tsx`, `StepIdentification.tsx`, `hooks/useOrdemServico.ts` (`cadastroInfo`), `pages/InitialChecklist.tsx`, `types/index.ts`.

**Validado:** testes de backend (carteira + cadastro automático: 145; inclui duplicidade, família no mesmo telefone, homônimos, pai/filho, placa de outro dono, mecânico, isolamento entre oficinas, id de outra oficina, corrida), flake8, `vite build`, e a lógica de sugestão do front rodada no Node. **NÃO validado:** a tela no navegador (nem a 390px), nem contra o Supabase/PostgREST reais. O `tsc --noEmit` já falha na `main` por 4 erros em `components/system/Badge.tsx` e `icons.tsx` (`ordem_status` sem `estiloFase`/`infoStatusOS`/`FaseOS`/`IconeFase`); esta branch não acrescenta nenhum.

**Pendências / ideias para depois**
1. Rodar `backend/sql/migrations/0011_veiculo_placa_unica_oficina.sql` no SQL Editor do Supabase (idempotente). Se houver placa repetida na mesma oficina, ela avisa quais são e **não** cria o índice; resolva na tela Veículos e rode de novo. Sem ela o cadastro automático funciona, só sem a trava do banco.
2. Decidir se **Ano** passa a ser obrigatório no checklist (hoje opcional): garantiria que todo veículo novo entre na frota. Hoje sem ano o veículo fica de fora.
3. Tela de **mesclar clientes duplicados** (a rede de segurança para o que escapar).
4. Mecânico não cadastra por falta de `clientes.editar`; se na prática for ele quem faz o checklist, avaliar uma permissão própria ou liberar cadastro rápido para o cargo.
5. Os cadastros automáticos ficam sem CPF/endereço (marcados na observação); a OS não preenche marca.


## Travas do frontend: ESLint, Prettier e alias `@/` (2026-11-20, branch `chore/travas-lint`, parte de `main`)

**Pedido.** O frontend é mexido por mais de uma pessoa e por IAs em paralelo, e o problema mais comum é duplicação e componentes não reaproveitados. A análise de `src/` (297 arquivos) mostrou que nada barra isso automaticamente: sem ESLint, sem Prettier, sem alias, `noUnusedLocals` desligado. Esta é a Fase 0 do roteiro de reorganização: instalar as travas **sem mudar nenhum comportamento**.

**Decisões**
- Todas as regras começam como **aviso**: o CI roda `npm run lint`, mas não quebra. Sobem para erro conforme as fases de migração terminam.
- **Não formatei o código com Prettier.** A configuração entra (aspas simples, `printWidth` 140), mas rodar em tudo reescreveria centenas de arquivos e conflitaria com todas as branches abertas (de pessoas e de IAs). Use `npm run format -- <arquivo>` só em arquivos novos ou que você já vai tocar.
- **Alias `@/` criado, nenhum import convertido** (são 435 imports com 3 ou mais `../`). Arquivos novos podem usar `@/`; os antigos migram quando forem tocados.
- `noUnusedLocals` continua `false`; quem acusa variável sem uso é o ESLint (aviso). `forceConsistentCasingInFileNames` ligado explicitamente: o build do Render roda em Linux, e um import com a caixa errada passa em macOS/Windows e quebra no deploy.
- Plugin `react-hooks` carregado porque o código já tem 7 `eslint-disable-next-line react-hooks/exhaustive-deps` e nunca houve ESLint para checá-los.
- Dependências **não** foram escritas à mão no `package.json`: o `npm install -D` atualiza `package.json` e `package-lock.json` juntos (o CI usa `npm ci`, que falha se o lock estiver fora de sincronia).

**Arquivos:** `frontend/eslint.config.js`, `frontend/.prettierrc.json`, `frontend/.prettierignore` (novos); `frontend/package.json` (scripts `lint`, `lint:fix`, `format`, `format:check`), `frontend/tsconfig.json` (`paths`, `forceConsistentCasingInFileNames`), `frontend/vite.config.ts` (alias); `.github/workflows/ci.yml` (passo ESLint).

**Validado:** sintaxe de `eslint.config.js`, de `vite.config.ts` (como ESM) e do `ci.yml`; `package.json` e `.prettierrc.json` são JSON válido; a função `comoAviso` (rebaixa erro para aviso, preserva `off` e opções) testada isolada; o patch aplica limpo sobre a `main` (`git apply --check`). **NÃO validado:** ESLint e Prettier **não foram executados** (o ambiente de trabalho não tinha rede para instalar os pacotes), então não se sabe quantos avisos o código gera hoje, nem se a configuração carrega sem erro com as versões que o npm resolver. `tsc` e `vite build` com o `paths` e o alias novos também não rodaram.

**Pendências / ideias para depois**
1. Rodar `npm install -D …`, `npm run lint`, `npx tsc --noEmit` e `npm run build`, e commitar `package.json` + `package-lock.json`.
2. Decidir quais regras sobem para erro depois de ver a contagem de avisos.
3. Fase 1 (remover código morto) com `knip` e `jscpd`; regras de fronteira e bloqueio de `<button>` cru só depois do kit de componentes.
4. O `package.json` da raiz do repositório declara `typescript ^7.0.2`, enquanto o frontend usa `^5.5.3` (5.9.3 no lock). Não mexi; vale conferir se é intencional.

## Financeiro redesign desktop (2026-11-22, branch `feat/financeiro-redesign-desktop`, parte de `main`)

**Pedido (saJ):** refazer a tela Financeiro (só desktop) a partir do Figma, com filtro de período em modal, filtros dos lançamentos em modal, gráfico de barras de entradas × saídas e rosca de despesas. Sem `position: absolute` na estrutura.

**Decisões**
- Desktop usa `FinanceiroDesktop` (Grid/Flex, tokens `.fin-page` copiados do Estoque); mobile continua no layout antigo.
- Período: Este mês, Mês passado, Esta semana, Última semana, Trimestre, Personalizado (máx. 800 dias, igual ao backend). Trimestre = trimestre civil; semana = domingo a sábado; "Última semana" = semana cheia anterior.
- Filtros dos lançamentos (tipo, status, origem, categoria, forma de pagamento, data, valor) agem sobre os lançamentos já carregados; gráfico e KPIs seguem o período inteiro. "Pendente" = em aberto e no prazo; "Vencido" é calculado, nunca gravado.
- Gráfico: barras por dia (≤8 dias), semana (≤45) ou mês; entradas pelo líquido. Cores #2F6FDE / #B35C00 validadas com `validate_palette.js`.
- Reserva compacta; movimentos em modal ("Ver movimentos"). Cancelar lançamento usa `ConfirmDialog`.
- Exportar = CSV dos lançamentos exibidos (`;`, vírgula decimal, BOM).
- Sem migração SQL.

**Arquivos:** `utils/financeiro_utils.ts`, `Financeiro/{FinanceiroDesktop,PeriodoModal,FiltrosLancamentosModal,FluxoCaixaBarras,ReservaDesktop,icones}.tsx`, `Financeiro/financeiroDesktop.css`, `FinanceiroPage.tsx`, `pages/Dashboard.tsx`.

**Validado:** `tsc --noEmit`, `npm run build`, eslint sem erros; funções de período/fluxo/filtro/CSV com 26 checagens; captura de tela em 1440px com dados fictícios (tela e os dois modais).
**NÃO validado:** com API real; modo escuro; telas < 1280px; leitor de tela; download do CSV no Excel; mobile (não alterado, exceto "Últimos 3 meses" mantido via período personalizado).

**Pendências:** meta de faturamento (depende de dados da Visão Geral); agrupar lançamentos por OS; `ContasListaCompleta` e `RetiradaReservaModal` ainda no visual antigo.

## Financeiro mobile (2026-11-23, branch feat/financeiro-mobile, parte de main)

**Pedido:** versão mobile da tela de Financeiro a partir da desktop, usando Clientes Mobile como referência visual/estrutural; adaptação real (não encolher); manter todas as funcionalidades; "Novo lançamento" só com o ícone + preto. Só mobile.

**Decisões**
- Nova `Financeiro/FinanceiroMobile.tsx` + `FinanceiroMobile.css` (prefixo `finm-`, tokens e padrões do `ClientesMobile.css`). `FinanceiroPage` escolhe Mobile ou Desktop com as mesmas props/ações; modais de Novo/Editar e o ConfirmDialog de cancelar agora valem também no celular (antes `window.confirm`).
- Hierarquia: topo (título, olhinho da privacidade, +) → chips de período (+ "Personalizado" abre o `PeriodoModal`) → KPIs (Faturamento em destaque, grade 2 colunas; `data-destaque-id` mantidos) → linha da Caixa de reserva (abre folha com retirar/movimentos/desfazer) → abas **Lançamentos · Contas · Gráficos**.
- Lançamentos: busca + Filtros (`FiltrosLancamentosModal` reaproveitado), pílulas removíveis, Exportar CSV, cartões com deslize (Receber/Pagar, Editar, Cancelar) e folha de detalhes (taxa, líquido, forma, datas, cliente, origem), "Mostrar mais".
- Contas: A receber / A pagar (totais e vencido), filtros Todas/Vencidas/A vencer, busca, botão Receber/Pagar. Substitui o "Ver todas" no celular (o desktop segue com `ContasListaCompleta`).
- Gráficos: `FluxoCaixaBarras` ganhou prop opcional `compacto` (padrão intacto) e rosca de despesas com lista.
- `ShellPage` (Dashboard.tsx) ganhou `mobileSemRecuo`: Financeiro mobile é borda a borda e traz o próprio olhinho.
- Sem migração SQL, sem mudança de backend.

**Arquivos:** `Financeiro/{FinanceiroMobile.tsx,.css,ReservaMobile.tsx,LancamentoSheet.tsx,lancamentoUtils.ts}`, `FluxoCaixaBarras.tsx`, `FinanceiroPage.tsx`, `pages/Dashboard.tsx`.

**Validado:** `tsc --noEmit`, ESLint (0 erros), `npm run build`; renderizado em Chrome headless a 390px com dados fictícios (abas, folhas, filtros, vazio, erro, escuro, somente leitura, privacidade ligada/desligada): sem erro de JS e sem rolagem horizontal.

**NÃO validado:** contra o backend/Supabase reais; em aparelho físico (iOS/Android); gesto de deslize por toque real (só renderização); download do CSV no iOS; retirada/desfazer da reserva ponta a ponta.

**Pendências:** o layout antigo do Financeiro (KpiCards, ReservaCard, ContasWidget etc.) ficou sem uso no celular e, fora `ContasListaCompleta`, também no desktop — candidato a limpeza; `nomeDoLancamento/rotuloStatus/classeStatus` duplicam helpers de `FinanceiroDesktop` (unificar depois).

## Busca global na top-bar, ⌘K / Ctrl+K (2026-11-25, branch `feat/busca-global`, parte de `refactor/shell-desktop-unico`)

**Pedido (saJ):** a busca da top-bar era só desenho e não funcionava; quer que procure no sistema e que clicar num resultado abra o registro direto.

**Decisões**
- Primeira versão com **Clientes, Veículos e Ordens de Serviço**. A OS abre o **modal de resumo** (o mesmo da lista de Ordens); cliente e veículo abrem o detalhe da própria tela.
- `GET /busca?q=` no backend, sem migração: traz só as colunas leves (sem fotos em data URL) e filtra em Python, ignorando acento e caixa. Se a oficina crescer a ponto de pesar, o próximo passo é uma função SQL com `unaccent`/`pg_trgm` (migração 0012).
- Relevância: código exato (placa/telefone/CPF/nº da OS) > prefixo de código > nome exato > prefixo do nome > trecho; empate vai para o mais novo. Telefone, CPF e placa casam em qualquer formatação (só dígitos/letras).
- Permissão por grupo, conferida no servidor: `clientes.ver` libera Clientes e Veículos (veículo é dado do cliente, mesma regra de `veiculos_views`); `ordens.ver` libera OS. Sem nenhuma das duas, 403. Cliente arquivado e veículo excluído não aparecem; oficina vem do token.
- Falha do banco em um grupo não derruba a busca: a resposta traz `indisponiveis` e a paleta avisa.
- Frontend: botão na top-bar abre a paleta; **o atalho e a paleta vivem no `BuscaGlobalProvider` (Dashboard)**, não na top-bar, que remonta a cada troca de tela. ⌘K no Mac, **Ctrl+K** no Windows/Linux (a tecla Windows/Super é do sistema e não chega à página); o rótulo se adapta. `preventDefault` evita o Ctrl+K do Firefox.
- Paleta: espera 250 ms, 2+ caracteres, resposta velha nunca sobrescreve a nova, setas/Enter/Esc, foco volta ao campo anterior, ARIA de combobox/listbox.
- "Abrir direto": o Dashboard guarda `abrirRegistro {tipo, id, nonce}` (mesmo molde de `agendaFocus`/`estoqueFocus`, limpo por `handleNav`); a tela de destino espera a **própria lista** carregar e abre o item pelo id com o hook `useAbrirRegistro`. O pedido é consumido mesmo se o registro não existir mais.
- O cache de GET de 5 s do `authFetch` vale para a busca; é limpo a cada escrita.

**Arquivos:** `backend/orders/{busca_views.py,carteira.py,urls.py}`, `backend/tests/test_busca.py`; `frontend/src/{components/BuscaGlobal.tsx,components/DesktopTopBar.tsx,context/BuscaGlobalContext.tsx,hooks/useAbrirRegistro.ts,styles/busca-global.css,styles/desktop-topbar.css,types/busca.ts,utils/api.ts,pages/Dashboard.tsx}`, `Dashboard/{OrdensPage,Veiculos/VeiculosPage,Clientes/ClientesPage}.tsx`.

**Rotas:** `GET /busca?q=` (mín. 2 caracteres; máx. 80).

**Validado:** `pytest` completo (1092, 16 novos em `test_busca.py`: acento/caixa, telefone/CPF/e-mail/placa, relevância, limite e total, arquivados, isolamento entre oficinas, permissão por grupo, falha de um grupo); `flake8`; `tsc --noEmit`, `npm run build`, eslint sem erros nos arquivos novos. Paleta no navegador (Chromium) com API simulada: atalho nas duas plataformas, alternar, foco, debounce, teclado, clique, vazio, erro sem texto técnico, corrida de respostas.
**NÃO validado:** contra o Supabase/PostgREST reais (a leitura usa as mesmas tabelas das telas); a **abertura do registro dentro de Clientes/Veículos/Ordens** (o hook compila e a lógica foi lida, mas o app completo não foi rodado); desempenho com oficina grande; 390px/mobile (a top-bar é só desktop; Ctrl+K funciona em tela larga com teclado); modo escuro; leitor de tela.

**Pendências/ideias:** Agendamentos, Estoque e Serviços na busca; "itens recentes" e "ir para" ao abrir sem texto; ícone de lupa no topo do celular; função SQL com `unaccent` se a lista crescer; realce do trecho que casou.

## Regressão do merge do redesign dos modais (2026-11-25, branch fix/regressao-merge-modal, parte de main)

**Problema:** depois do PR #80 (`feat/modal-redesign`), telas mobile voltaram ao design antigo. Os commits do redesign traziam cópias antigas de arquivos, que sobrescreveram trabalho mais novo sem gerar conflito.

**Arquivos:** 15 restaurados para a versão de `aee2b577` (main antes do PR #80): Agenda mobile (componentes, CSS, ícones, página), Financeiro mobile (página, fluxo de caixa, `pages/Dashboard.tsx`), Relatórios (desktop e mobile, `PeriodoModal`), `estoqueMobile.css` e ícones de veículo. Correções de tipo em `Modal.tsx` e import de `RodapeAcoes` em `MinhaContaCard.tsx`. Imports sem uso removidos de `OrdensPage.tsx`. Sem migração.

**Validado:** `tsc --noEmit` e `npm run build`; Agenda, Financeiro e Relatórios a 390px (API simulada, listas vazias/erro 503) idênticos pixel a pixel à versão anterior ao merge; filtros e novo agendamento da Agenda e o modal de período abrem sem erro.

**NÃO validado:** nada contra o backend real; telas com dados preenchidos; demais modais no navegador; desktop no navegador; Estoque e Veículos no navegador.

## Checklist de ENTRADA redesenhado por fases (2026-11-24, branch feat/checklist-entrada-redesign, parte de main)

**Pedido:** redesenhar só a fase de Entrada da OS (protótipo "Entrada da OS" + CSS do Figma + print do Diagnóstico), com a base (stepper de fases, sub-etapas, cabeçalho, painel de resumo, gaveta) reutilizável pelas próximas fases. Sem mudar regra de negócio.

**Problema:** dois menus competiam (stepper de processo + abas Resumo/Orçamento/Financeiro/Fotos/Histórico) e a tela parecia um visualizador da OS. "Previsão de entrega" não existia no payload.

**Decisões**
- Estrutura: stepper de 6 fases → 4 sub-etapas da Entrada (Cliente e veículo · Relato e avarias · Fotos · Responsável e assinatura; `os.step` 1–4) → card da etapa (com Voltar/Continuar) + painel fixo "Resumo da entrada". No celular o painel vai abaixo. Histórico virou gaveta (relógio); não há aba de Financeiro.
- Cabeçalho monta ao identificar o veículo (placa Mercosul pelo `Placa` existente, `StatusOSBadge` com o rótulo atual "Em andamento", linha "OS #… · cliente · entrada · km"); antes: "Nova OS" + placa tracejada. Breadcrumb "Operação / Ordens / Nova OS → OS #n" (`DesktopTopBar` ganhou prop opcional `trilha`).
- Regras mantidas: Relato e Avarias opcionais; responsável (técnico) obrigatório para sair de rascunho, sugerido pelo usuário logado; Etapa 1 pede nome+telefone do cliente, modelo e placa do veículo e nº/data/hora da OS (automáticos, editáveis, exigidos pelo servidor); "Concluir entrada" libera com Etapa 1 + 5 fotos resolvidas + responsável. A assinatura NÃO bloqueia.
- **Assinatura = do TÉCNICO, só para o PDF.** `AssinaturaPad` na sub-etapa 4; a imagem fica em `os.assinaturaTecnico` (memória da sessão), NÃO vai no payload nem é gravada no servidor (como era antes, quando era o canvas `sigRef` do hook). Sem assinatura, o PDF sai com a linha em branco e a tela avisa. A assinatura do cliente não existe na Entrada: será coletada no Fechamento (retirada) e na Aprovação (aceite do orçamento), em prompts futuros.
- **Reversão (correção desta entrega):** a primeira versão guardava `assinaturas.entrada` (status assinada/adiada/pendente, termo do cliente, "assinar depois", pendência no resumo). Foi removida por inteiro: `backend/orders/assinaturas_os.py`, o campo e os serializers de assinatura, o carimbo em `views.py` (que voltou idêntico à `main`) e os testes correspondentes. Ficou só `previsao_entrega`/`previsao_hora`.
- PDF da entrada: botão "Gerar PDF da entrada" na sub-etapa 4, no menu "…" do cabeçalho e no `Topbar` do celular (`onExportPDF` voltou a ser obrigatório, como na `main`); usa o `utils/exportPDF` de sempre. "Gerar laudo PDF" (OS concluída) continua fora da Entrada.
- Campos restaurados (nada recriado no PDF; o `exportPDF` já imprime todos): sub-etapa 1 → bloco recolhido "Dados da OS" (nº, data e hora de entrada), tipo de combustível e chassi (opcionais) além do nível; sub-etapa 4 → Registro/CREA (opcional) e bloco recolhido "Dados de saída" (km, data, hora de saída e parecer geral), com `TODO(Fechamento)` no código: pertencem ao Fechamento e devem ser movidos para lá. Não são pré-preenchidos (a tela antiga mostrava data/hora de agora sem gravar).
- Rascunho é criado ao identificar o veículo (antes: ao sair da Identificação). Salvamento automático usa `saveOrder({ manter: true })` (não promove nem rebaixa o status); só "Concluir entrada" (`saveOrder()`) promove rascunho → em_orcamento, e o servidor continua exigindo as 5 fotos.
- Previsão de entrega (sem migração): `os_header.previsao_entrega` (AAAA-MM-DD) e `previsao_hora` (HH:MM), opcionais; não pode ser anterior à data de entrada; hora exige data. Declarados no `OSHeaderSerializer` (o payload gravado é `serializer.data`: campo não declarado é descartado).
- Fotos: slots com legenda em todos ("Painel (km)", Frente, Traseira, "Lateral dir.", "Lateral esq."), contador real "x de 5", estados vazio/registrada/"Sem foto", "Não consigo tirar" e "Refazer"; lógica toda em `useFotosObrigatorias`/`CameraCapture`/`PularFotoSheet`. Avançar para a sub-etapa 4 sem as 5 resolvidas volta para Fotos e realça o que falta.
- Histórico da OS monta eventos só do que já está registrado (criação e fotos); não há log de eventos no servidor.

**Arquivos**
- Backend: `orders/serializers.py` (só a previsão), `tests/test_ordens_previsao.py` (novo).
- Front, compartilhado: `components/os/*` (StepperFases, SubEtapas, CabecalhoOS, PainelResumo, GavetaOS, RodapeEtapa, LayoutFaseOS, Recolhivel, IconeEtapa, os-fase.css), `utils/os_fases.ts`.
- Front, Entrada: `pages/InitialChecklist.tsx` (reescrita), `features/Checklist/Entrada/*`, `utils/{entrada_os,historico_os,usar_cadastro}.ts`, `hooks/useOrdemServico.ts` (previsão, `assinaturaTecnico`, `saveError`, `saveOrder({manter})`), `types/index.ts`, `utils/campos_checklist.ts`, `components/DesktopTopBar.tsx`, `styles/desktop-topbar.css`, `App.tsx` (voltar do Diagnóstico cai na sub-etapa 4).

**Validado:** regras de `utils/entrada_os.ts` executadas (relato opcional, assinatura não bloqueia, responsável obrigatório, fotos, cabeçalho da OS, etapas bloqueadas, contador); `py_compile` de serializers/views/testes; `views.py` idêntico ao da `main`; `tsc` sem erro de sintaxe nos arquivos tocados (os demais erros vêm de `@types/react` ausente, não de tipo real).

**Validado após mesclar com a `main` (fb1a2b0, 2026-11-26):** `tsc --noEmit` limpo, `npm run build` ok e `pytest` (167 passaram, 935 pulados). Os 6 `onClick={saveOrder}` dos Steps antigos viraram `onClick={() => saveOrder()}` por causa da nova assinatura `saveOrder(opts?)`. A top-bar manteve a busca global (⌘K) junto com a `trilha`.
**NÃO validado:** ESLint e `flake8`; contra o Supabase real; no navegador a 390px e em aparelho (câmera, toque da assinatura); fluxo "Fazer OS"/"Iniciar Atendimento" ponta a ponta; abrir o PDF gerado; reabrir OS antiga na tela nova.

**Pendências:** `Step1/Step2/Step3` antigos da Entrada (`features/Checklist/Steps/Initial/*`, `configs/initial.tsx`, `StepTabs`) ficaram sem uso — candidatos a limpeza após validar a tela nova; o PDF da entrada tem só a caixa de assinatura do técnico (não há linha em branco para o cliente assinar à mão — não foi criada) e não imprime a previsão de entrega; mover "Dados de saída" para o Fechamento; sem log de eventos no servidor para o Histórico.

## 2026-11-27 — Redesign da fase Diagnóstico (Serviços · Diagnóstico · Peças · Texto)

**O que mudou:** a tela passou para a estrutura da Entrada (`components/os`): cabeçalho, stepper de fases, sub-etapas, painel lateral e gaveta de histórico. Regras e dados continuam no hook `useOrdemServico`; a apresentação é nova.
- Menu lateral de sistemas (coluna ≥1180px; tira rolável abaixo disso) com contagem por sistema; "+ Adicionar sistema" abre a gaveta "Sistemas da OS" (selecionar/desmarcar um ou todos; "Inspeção Personalizada" continua sendo o grupo de itens digitados).
- Item de inspeção: 4 status (ícone + texto), Trocar, observação; Crítico abre a observação e destaca a linha; atalhos 1–4 e ↑/↓ no desktop; "Marcar N restantes como OK".
- Painel "Resumo da inspeção" (OK/Atenção/Crítico/Pendentes, aviso de críticos sem observação, lista "Para trocar") e ação principal por sub-etapa.
- Tabela de Peças no padrão das tabelas do Estoque (cartões no celular); etapa Texto com prévia somente leitura.
- Botão "Gerar PDF" removido desta página (`Topbar.onExportPDF` ficou opcional).
- CSS sem larguras/posições fixas do Figma: flex/grid e container query do card (`.osd-card`).

**Arquivos**
- Novos: `features/Checklist/Diagnostico/*` (EtapaServicos, EtapaDiagnostico, EtapaPecas, EtapaTexto, ItemInspecao, MenuSistemas, SeletorSistemas, TabelaPecas, PainelInspecao, icones, diagnostico.css), `utils/diagnostico_os.ts`, `utils/cabecalho_os.ts`.
- Alterados: `pages/InspectionChecklist.tsx` (reescrita), `pages/InitialChecklist.tsx` (usa `montarCabecalhoOS`), `components/os/{LayoutFaseOS,RodapeEtapa}.tsx` + `os-fase.css` (slot `menu`, slot `extra`), `components/Topbar.tsx`.
- Removidos (sem uso): `features/Checklist/Steps/inspection/*`, `configs/inspection.tsx`.

**Validado:** imports relativos resolvem e não há erro de sintaxe (`tsc` sem `@types/react` neste ambiente; os erros restantes são os mesmos dos arquivos antigos); layout conferido em HTML estático com os CSS reais a 360/390/1050/1280/1440px, sem estouro horizontal.
**NÃO validado:** `npm run build`, ESLint, comportamento real no app (atalhos, gaveta, autosave ao trocar de sub-etapa, "Limpar OS"), contra o Supabase, aparelho real.
**Mudanças de comportamento a conferir:** trocar de sub-etapa agora salva com `saveOrder({manter:true})` (como a Entrada); "Limpar OS" pede confirmação em modal e volta à visão geral; Voltar na sub-etapa 1 vai à Entrada.
**Pendências:** foto por item (câmera do Figma) — exige armazenamento novo; vários sistemas personalizados com nome próprio — exige campo novo no payload.

## 2026-11-29 — Pagamento na OS, entrega do veículo e redesign do Orçamento ao Fechamento

**O que mudou**
- Frontend (feito em outra sessão, recebido em zip): telas de Orçamento, Aprovação, Execução e Fechamento na estrutura `components/os`; pagamento dentro da OS (sinal na Execução, etapa Pagamento do Fechamento e Alertas); etapa Entrega. "Dados de saída" saiu da Entrada.
- Migration `0012_os_pagamento_entrega.sql`: tabela `os_recebimentos`, `financeiro_transacoes.recebimento_id`, colunas `ordens.entrega_*` e funções de ratear, registrar, desfazer e entregar. O índice de "um lançamento de orçamento por categoria" passa a valer só para o pendente.
- Rotas: `GET/POST /ordens/<id>/pagamento`, `GET .../pagamento/previa`, `DELETE .../pagamento/<recebimento>`, `POST /ordens/<id>/entrega`. `GET .../fechamento` ganhou `entrega` e `quitado` (sim/não, sem valores).
- Pagamento parcial e dividido: a parte paga vira linha própria; o total do Financeiro não muda. Reenvio com a mesma `chave` não duplica.
- **Correção:** revisão de orçamento depois de pago não cobrava a diferença. Agora pendente = novo total − recebido.
- Tela Financeiro: parte paga por recebimento da OS não muda valor, situação, taxa, categoria ou forma, nem é excluída (409); cobrança do orçamento não troca de categoria; edição simultânea a um pagamento dá 409 em vez de sobrescrever.
- PDFs e o modal da lista de OS usam a entrega registrada; OS antiga continua com `payload.tecnico`.
- Sem a 0012, só pagamento e entrega respondem 503.

**Atenção:** rodar `orcamentos.sql` de novo depois da 0012 recria as funções antigas; rode a 0012 em seguida.

**Em aberto**
- Lançamento manual ligado à OS (tela Financeiro) não entra no pagamento da OS; os Alertas "sem pagamento" ainda somam esses lançamentos.
- Recebido acima do orçamento (revisão para baixo): há aviso, mas não há campo de crédito/devolução.
- Atendente não recebe pagamento (sem `financeiro.*`); criar permissão "só receber" é decisão de produto.
- Entrega registrada não pode ser corrigida nem desfeita pela tela.
- Fora do escopo: garantia, mecânico e início da execução, assinatura final do cliente.

**Validado:** `pytest` completo em Postgres de teste (1183); `flake8` nos arquivos Python tocados; `tsc --noEmit` e `npm run build`; revisão independente do SQL (4 achados em edições pela tela Financeiro, corrigidos com testes); no navegador (1366px) com o backend real: sinal parcial com taxa, prévia da reserva, concluir serviço, entrega com saldo e confirmação, quitar, desfazer, receber de novo e Fechamento como mecânico, sem valores.
**NÃO validado:** Supabase real; celular nas telas de Orçamento a Fechamento; modal de pagamento dos Alertas no navegador; PDF aberto no navegador; teclado e leitor de tela. No primeiro teste no navegador, um registro de pagamento respondeu 500 uma vez; o log não ficou guardado e não reproduziu (13 execuções no navegador e 150 repetições pela API). O backend registra o código do erro no log ("Pagamento: erro do banco").
## Foco da busca global e gasto total do cliente (2026-11-28, branch fix/busca-foco-e-gasto-clientes, parte de main)

**Pedido:** tirar a borda vermelha do campo da busca global (só o cursor) e preencher "Gasto total" na tela de Clientes somando as OS de cada cliente.

**Problemas:** o `input:focus-visible` do `index.css` vencia o `outline: 0` da paleta; a coluna era um "—" fixo (desktop e mobile); o perfil usava OS finalizadas × R$ 480; OS e cliente eram cruzados só pelo nome (homônimos recebiam as mesmas OS).

**Decisões:** `calcularGastoTotal` (`utils/clientes_utils.ts`) soma o `valor_total` do `GET /ordens` (total do orçamento) nas OS `aprovada`, `em_execucao`, `aguardando` e `finalizada`; orçamento só enviado ou recusado não é gasto. É valor orçado/aprovado, não pagamento recebido. OS casa por `customer_id`; sem vínculo, por nome só quando não há homônimo. Valor segue a tela Ordens: exige `financeiro.ver` e respeita o modo privacidade. Sem migração.

**Validado:** `tsc --noEmit` e `npm run build`; Chromium com API simulada a 1440px e 390px (soma com centavos, recusada/pendente fora, homônimos sem contar em dobro; foco da busca com `outline: none` e sem borda).

**NÃO validado:** contra o Supabase real; perfil do cliente (modal) no navegador; usuário sem `financeiro.ver` no navegador.

**Pendências:** `GET /ordens` não pagina (o Supabase corta em 1000 linhas), então acima disso o total fica incompleto; a tela mobile de Clientes não tem o botão de mostrar valores.

## Landing page responsiva no celular (2026-11-30, branch fix/landing-responsiva-mobile, parte de main)

**Pedido:** no celular o botão "Criar conta" saía da tela e a página rolava para o lado.

**Problemas:** as entradas laterais (`data-reveal="esq"/"dir"`, ±56px) alargavam a página antes de aparecer (390px → 430px) e o topo fixo esticava junto; o `overflow-x: hidden` só no `body` não segurava. Em 320px os botões do topo também não cabiam.

**Decisões:** até 860px as telas entram de baixo; `overflow-x: clip` (com `hidden` de reserva) no `html` e `clip` em `.secao`; topo compacto abaixo de 380px e só o ícone da marca abaixo de 340px; botões do hero em largura total até 400px; rotação do celular do zigue-zague só no desktop. Só `frontend/src/landing/landing.css`; sem migração.

**Validado:** `npm run build`; Chromium (emulação de celular até 600px, fonte Outfit local) com animações ligadas e desligadas, de 320 a 1280px: largura da página igual à da tela no carregamento em todas as larguras medidas (320, 360, 375, 390, 430, 600, 768, 979, 980 e 1280px); rolagem completa em 320 e 390px sem alargar; capturas conferidas em 320 e 390px.

**NÃO validado:** aparelho físico e Safari/iOS; tamanho de fonte ampliado no sistema.

## "Operação" clicável na top-bar (2026-12-03, branch feat/topbar-operacao-hoje, parte de main)

**Pedido:** na top-bar do desktop, clicar em "Operação" volta para a tela Hoje (inicial).

**Decisões:** vale nas telas do grupo Operação (breadcrumb padrão) e na trilha das telas da OS, onde usa a mesma saída do item "Ordens" (`onBackToStart`). "Cadastros", "Gestão" e "Sistema" seguem como texto. Reusa o estilo `rv-tb__crumb-link`. Sem migração.

**Validado:** `tsc --noEmit` e `npm run build`.

**NÃO validado:** clique no navegador.


## Fase 1: remoção dos modais de exclusão sem uso (2026-12-04, branch `chore/fase-1-modais-exclusao`, parte de `main`)

**Pedido.** Primeiro PR da limpeza de código morto da reorganização do frontend.

**Decisões**
- Só os 4 modais, por serem os únicos candidatos sem nenhuma branch aberta tocando neles (conferido com `verificar-orfaos.sh`).
- `public/sw.js` aparece como "sem uso" no knip, mas é registrado por texto em `src/main.tsx`; fica.

**Arquivos removidos:** `Clientes/DeleteConfirmModal.tsx`, `Servicos/DeleteConfirmModal.tsx`, `Veiculos/DeleteConfirmModal.tsx`, `Estoque/ConfirmDeleteModal.tsx`.

**Validado:** grep sem imports, `tsc --noEmit`, `npm run build` (Vite 8.4.0, 977 módulos), `npx knip` sem arquivo novo sem uso. **NÃO validado:** fluxo de exclusão no navegador.

**Pendências:** PRs de Serviços, Estoque e Clientes (este depois do porte dos convites); CSS órfãos; `knip.json` com `public/sw.js` ignorado.


## Fase 1: código morto (2026-12-07, branch chore/codigo-morto-pr4)

**Removidos** (sem importador na main e sem branch aberta que os altere ou importe):
- `src/features/Dashboard/Agendamentos/mobile/MobileFiltersSheet.tsx`
- `src/features/Dashboard/Agendamentos/mobile/MobileStatsRail.tsx`
- `src/features/Dashboard/Agendamentos/mobile/statusTheme.ts`
- `src/features/Dashboard/Relatorios/ItensEstoqueMaisMovimentadosChart.tsx`
- `src/features/Dashboard/Relatorios/ServicosMaisRealizadosChart.tsx`
- `src/components/buttons/buttonAdd.tsx`
- `src/components/buttons/button.css`
- `src/features/Dashboard/Ordens/PlacaMercosul.tsx`
- `src/pages/FuncionarioLogin/BrandPanel.tsx`

**Validado:** `npx tsc --noEmit` e `npm run build` passaram; knip 42 -> 34 arquivos sem uso, nenhum novo órfão.

**Validado:** teste no navegador (desktop e mobile < 980 px)

## Fase 1: código morto (2026-12-07, branch chore/codigo-morto-pr8)

**Removidos** (sem importador na main e sem branch aberta que os altere ou importe):
- `src/features/Dashboard/Atendimento/KanbanBoard.tsx`
- `src/features/Dashboard/Atendimento/KanbanColuna.tsx`
- `src/features/Dashboard/Atendimento/ProximoAgendamento.tsx`
- `src/features/Dashboard/Atendimento/ResumoOperacional.tsx`
- `src/features/Dashboard/Atendimento/Desktop/AtendimentoPage.tsx`

**Validado:** `npx tsc --noEmit` e `npm run build` passaram; knip 34 -> 29 arquivos sem uso, nenhum novo órfão.

**Validado:** teste no navegador (desktop e mobile < 980 px) — preencher depois de testar.

## Técnico sugerido na entrada (2026-12-07, branch `feat/tecnico-sugerido-entrada`, parte de `main`)

**Pedido.** Porte da `feat/sugerir-tecnico-logado` (19/11), cuja parte de tela caiu em `Steps/Initial/StepClosure.tsx`, hoje órfão depois do redesign da entrada.

**Decisões**
- O "encerramento" da intenção original é o campo "Responsável pela entrada" de `Checklist/Entrada/EtapaAssinatura.tsx`: é o único campo de nome do técnico no fluxo novo (a `Fechamento/EtapaEntrega.tsx` só tem o "Parecer geral do técnico").
- Lógica da branch original mantida: sugere o nome de quem está logado uma vez por OS, nunca sobrescreve nome já digitado ou salvo, não sugere para o cargo Atendente.

**Arquivos:** novos `hooks/useTecnicoSugerido.ts` e `utils/tecnico_sugerido.ts` (da branch original); `hooks/useOrdemServico.ts` (`tecnicoSugeridoRef`, zerada ao abrir/começar outra OS); `Checklist/Entrada/EtapaAssinatura.tsx` (chama o hook).

**Validado:** `tsc --noEmit`, `npm run build`, eslint sem aviso novo nos arquivos tocados, knip sem arquivo novo sem uso. **NÃO validado:** no navegador (logado como dono, mecânico e atendente; OS nova e OS reaberta).
## Correção: gravação "fantasma" quando o carregamento falha (2026-12-07, branch `fix/usingapi-gravacao-fantasma`, parte de `main`)

**Problema.** Em `useClientes`, `useVeiculos`, `useServicos` e `useAgendamentos`, se o `load()` falhasse (ou enquanto ainda carregava), `usingApi` ficava `false` e `add`/`update`/`delete` mexiam só na memória e devolviam sucesso, sem chamar a API: o registro sumia ao recarregar. Alcançável hoje: a `ClientesPage` usa `useVeiculos` e `useAgendamentos` sem olhar o `erro` deles. Era o resto do modo demonstração removido em 30/10.

**Decisões**
- As escritas sempre chamam a API; falhou, desfaz a mudança otimista e lança a mensagem de erro (como já acontecia com a API no ar). `usingApi` continua no retorno dos hooks (só informa se o carregamento deu certo).
- `useServicos`: removido o caminho local e o `makeId` que só ele usava.
- Fora do escopo (anotado): `rescheduleAgendamento` engole erro da API com `.catch(() => {})` e chama a API dentro do updater do `setState`.

**Arquivos:** `hooks/useClientes.ts`, `hooks/useVeiculos.ts`, `hooks/useServicos.ts`, `hooks/useAgendamentos.ts`.

**Validado:** `tsc --noEmit`, `npm run build`, `npm run lint` (64 avisos antes e depois, nenhum novo). **NÃO validado:** no navegador (criar/editar/excluir com o backend no ar e com ele fora).


## Correção: sugestão do técnico duplicada (2026-12-07, branch `fix/tecnico-sugerido-duplicado`, parte de `main`)

**Problema.** O #98 portou a `feat/sugerir-tecnico-logado` para o `EtapaAssinatura` sem ver que a `main` já sugeria o técnico logado desde 26/11 (efeito no `pages/InitialChecklist.tsx`, commit `814f194`). Ficaram duas sugestões: a do checklist preenchia primeiro e a do #98 nunca agia. Com isso, a regra "não sugerir para Atendente", que só existia na versão do #98, não valia na prática.

**Decisões**
- Fica uma só: o efeito do `InitialChecklist` (sugere ao identificar o veículo, então o nome já aparece no resumo), agora usando `nomeSugeridoParaTecnico` de `utils/tecnico_sugerido.ts` (regra do Atendente e mesmo filtro do campo). Também não sobrescreve um nome digitado entre o efeito e a gravação.
- Saem `hooks/useTecnicoSugerido.ts`, a chamada no `EtapaAssinatura` e o `tecnicoSugeridoRef` do `useOrdemServico`.

**Arquivos:** `pages/InitialChecklist.tsx`, `features/Checklist/Entrada/EtapaAssinatura.tsx`, `hooks/useOrdemServico.ts`, removido `hooks/useTecnicoSugerido.ts`.

**Validado:** `tsc --noEmit`, `npm run build`, `npm run lint` (64 avisos antes e depois), knip sem arquivo novo sem uso. **NÃO validado:** no navegador: OS nova logado como dono e mecânico (nome preenchido) e como atendente (campo vazio); OS reaberta com nome salvo (não muda).
## Correção: erros engolidos (2026-12-07, branch `fix/erros-engolidos`, parte de `main`)

**Problema.** Mesma família do `usingApi` (#97): seis `.catch(() => {})` faziam falhas da API passarem por sucesso.
- `rescheduleAgendamento` (`useAgendamentos.ts`): mostrava o horário novo, engolia o erro e não desfazia. Acontecia **sempre com o cargo Mecânico**: ele tem só `agendamentos.ver`, a tela mostra "Reagendar" para ele e o 403 era engolido. A chamada à API ficava dentro do atualizador do `setAgendamentos` (com `StrictMode`, dois PATCH em desenvolvimento) e mandava o agendamento inteiro, o que fazia o backend reaplicar todos os campos (mecânico desativado era desatribuído ao remarcar). Horário fora do expediente só fazia `console.warn`.
- `InitialChecklist.tsx`: ligar o agendamento de origem à OS falhava calado.
- `AlertasDesktop.tsx` e `AlertasMobile.tsx` (4): com as OS fora do ar, o WhatsApp abria `wa.me/` sem número.

**Decisões**
- `rescheduleAgendamento` virou assíncrona: calcula data e hora fora do atualizador, lança erro fora do expediente e chama `updateAgendamento` só com `data`, `horaInicio`, `horaFim` e `reagendamento` (otimista com rollback e mensagem). `AgendamentosPage` espera e mostra o erro.
- Checklist: aviso na tela com "Tentar ligar de novo"; a OS continua valendo.
- Alertas: o bloco idêntico das duas telas virou `useMapasAlertas` em `Alertas/alertasComum.ts`. Falha nas OS vira aviso ao tentar o WhatsApp. Falha no estoque continua sem aviso, de propósito e comentado: as ações já buscam o item direto quando ele não está no mapa.
- Resíduos do #97: removido o estado `usingApi` dos 4 hooks (ninguém mais usava), comentário de "dados de demonstração" do `useClientes` corrigido, `makeId` documentado como id provisório.
- Fora do escopo (anotado): a tela de Agendamentos não usa `can()`; o botão "Reagendar" continua aparecendo para o mecânico, agora com o erro de permissão em vez de sucesso falso. Fica para o guard amplo do RBAC.

**Arquivos:** `hooks/useAgendamentos.ts`, `hooks/useClientes.ts`, `hooks/useVeiculos.ts`, `hooks/useServicos.ts`, `features/Dashboard/Agendamentos/AgendamentosPage.tsx`, `pages/InitialChecklist.tsx`, `features/Dashboard/Alertas/{AlertasDesktop,AlertasMobile}.tsx`, novo `features/Dashboard/Alertas/alertasComum.ts`.

**Validado:** `tsc --noEmit`, `npm run build`, `npm run lint` (64 → 63 avisos; nos arquivos tocados 6 → 4, todos antigos), knip sem arquivo novo sem uso, nenhum `.catch(() => {})` vazio restante. **NÃO validado:** no navegador: remarcar logado como mecânico (deve aparecer o erro de permissão e o horário voltar), remarcar com a API fora, "Iniciar atendimento" de um agendamento com a API caindo depois do rascunho, WhatsApp dos Alertas com `/ordens` fora.

## Fase 1 do frontend: registro consolidado e knip no CI (2026-12-07, branch `chore/fase1-registro-knip`, parte de `main`)

**Por quê.** Os PRs #93 e #94 entraram sem seção neste arquivo, a tabela de status ainda dava a Fase 0 como pendente e não havia como ver, a cada PR, se o código morto voltou a crescer.

**O que a Fase 1 removeu até aqui** (arquivos sem nenhum importador na `main`, substituídos pelo redesign; cada PR conferido com `tsc`, build e knip):
| PR | Data | Removidos (em `frontend/src/`) |
|---|---|---|
| #91 | 04/12 | 4 modais de exclusão duplicados: `Clientes/DeleteConfirmModal`, `Estoque/ConfirmDeleteModal`, `Servicos/DeleteConfirmModal`, `Veiculos/DeleteConfirmModal` (as telas usam `system/ConfirmDeleteDialog`) |
| #93 | 05/12 | Serviços: `ServicoCard`, `ServicoFilters`, `ServicoStats` |
| #94 | 05/12 | Estoque: `CategoriaGrid`, `EstoqueBaixoTira`, `EstoqueFilters`, `EstoqueItemCard`, `EstoqueStats`, `KitCard`, `QuarentenaAlert` |
| #95 | 07/12 | Soltos (PR 4): `components/buttons/{buttonAdd.tsx,button.css}`, `Agendamentos/mobile/{MobileFiltersSheet,MobileStatsRail,statusTheme}`, `Ordens/PlacaMercosul` (a órfã; a viva fica em `Dashboard/`), `Relatorios/{ItensEstoqueMaisMovimentadosChart,ServicosMaisRealizadosChart}`, `pages/FuncionarioLogin/BrandPanel` |
| #96 | 07/12 | Atendimento (PR 8): Kanban antigo `KanbanBoard`, `KanbanColuna`, `ProximoAgendamento`, `ResumoOperacional`, `Desktop/AtendimentoPage` (vazio) |
| #101–#103 | 07/12 | Abertos: Veículos (PR 5), Agendamentos (PR 6, com `index.css`), Relatórios (PR 7) |

**Ainda sem uso e por quê** (27 no knip nesta `main`): os 13 dos #101–#103; `Clientes/{ClientCard,ClientFilters,ClientGrid,ClientStats}`, que esperam arquivar `feat/convites-clientes` (ela mexe no `ClientCard`); `Veiculos/VehicleStats` e `Atendimento/OSKanbanCard`, que esperam o #76; e o checklist legado (`components/StepTabs`, `Checklist/configs/initial`, `Steps/Initial/*`, `FotosObrigatorias/FotoObrigatoriaItem`, `Checklist/Utils/icons`), em rodada própria. O knip não vê CSS: `styles/closure-mobile.css`, `styles/screens.css` e `styles/steptabs.css` saem junto com o checklist legado.

**Knip no CI**
- `knip` entra como dependência de desenvolvimento (`^6.53.0`; o `package-lock.json` só ganha os pacotes dele, nenhum outro muda) e `npm run knip` lista os arquivos sem uso.
- `frontend/knip.json` ignora o que é usado de um jeito que ele não enxerga: `public/sw.js` (registrado por texto em `src/main.tsx`) e `src/hooks/useTheme.ts` (mantido de propósito para o modo escuro, decisão de 30/11). `src/landing/*` não precisa: o knip já lê o `index.html`.
- Passo novo no job do frontend: "Knip (arquivos sem uso, só aviso)", com `--no-exit-code`. A lista aparece no log e não reprova o PR. Quando a Fase 1 acabar, dá para tirar o `--no-exit-code` e passar a barrar código morto novo.

**Validado:** `npm ci` limpo, `npm run knip` (27 arquivos, todos os previstos acima, nenhuma dica de configuração), `npx tsc --noEmit`, `npm run build`, `npm run lint`. **NÃO validado:** o passo no GitHub Actions (só roda no PR).
## Fase 1: código morto (2026-12-07, branch chore/codigo-morto-pr7)

**Removidos** (sem importador na main e sem branch aberta que os altere ou importe):
- `src/features/Dashboard/Relatorios/FaturamentoComparativoChart.tsx`
- `src/features/Dashboard/Relatorios/MediaDiariaInfo.tsx`
- `src/features/Dashboard/Relatorios/OrdensComparativoChart.tsx`
- `src/features/Dashboard/Relatorios/PeriodoSelector.tsx`
- `src/features/Dashboard/Relatorios/TopItensEstoqueDestaque.tsx`

**Validado:** `npx tsc --noEmit` e `npm run build` passaram; knip 29 -> 24 arquivos sem uso, nenhum novo órfão.

**NÃO validado:** no navegador (desktop e < 980 px): a tela de Relatórios continua igual.
## Fase 1: código morto (2026-12-07, branch chore/codigo-morto-pr6)

**Removidos** (sem importador na main e sem branch aberta que os altere ou importe):
- `src/features/Dashboard/Agendamentos/AppointmentFilters.tsx`
- `src/features/Dashboard/Agendamentos/AppointmentStats.tsx`
- `src/features/Dashboard/Agendamentos/DailyView.tsx`
- `src/features/Dashboard/Agendamentos/WeeklyView.tsx`
- `src/features/Dashboard/Agendamentos/MonthlyView.tsx`
- `src/features/Dashboard/Agendamentos/index.css`

**Validado:** `npx tsc --noEmit` e `npm run build` passaram; knip 29 -> 24 arquivos sem uso, nenhum novo órfão.

**NÃO validado:** no navegador (desktop e < 980 px): a tela de Agendamentos continua igual.
## Fase 1: código morto (2026-12-07, branch chore/codigo-morto-pr5)

**Removidos** (sem importador na main e sem branch aberta que os altere ou importe):
- `src/features/Dashboard/Veiculos/VehicleCard.tsx`
- `src/features/Dashboard/Veiculos/VehicleFilters.tsx`
- `src/features/Dashboard/Veiculos/VehicleGrid.tsx`

**Validado:** `npx tsc --noEmit` e `npm run build` passaram; knip 29 -> 26 arquivos sem uso, nenhum novo órfão.

**NÃO validado:** no navegador (desktop e < 980 px): a tela de Veículos continua igual.

## Fase 1: código morto (2026-12-07, branch chore/codigo-morto-clientes)

**Por quê agora:** a `feat/convites-clientes`, única branch que mexia no `ClientCard`, foi arquivada (tag `arquivo/feat/convites-clientes`); o `InviteModal` e o `useConvites` ficam na tag para quando a tela de convites for refeita.

**Removidos** (sem importador na main e sem branch aberta que os altere ou importe):
- `src/features/Dashboard/Clientes/ClientCard.tsx`
- `src/features/Dashboard/Clientes/ClientFilters.tsx`
- `src/features/Dashboard/Clientes/ClientGrid.tsx`
- `src/features/Dashboard/Clientes/ClientStats.tsx`

**Validado:** `npx tsc --noEmit` e `npm run build` passaram; knip 14 -> 10 arquivos sem uso, nenhum novo órfão.

**NÃO validado:** no navegador (desktop e < 980 px): a tela de Clientes continua igual.

## PR #77 atualizado com a main (2026-12-08, branch `fix/polimento-auditoria`)

O PR é de 24/11 (base 1c13425a) e ficou em conflito com o redesign da OS (Entrada/Orçamento/Fechamento) e dos modais. A main foi juntada na branch e cada item foi conferido contra o código atual.

**Mantidos:**
- Detalhe da OS (Ordens) mostra o orçamento: serviços, peças e total, só com `financeiro.ver`. Refeito no `Modal` do sistema (`ModalSection` + `ModalRows`) e com `versaoAtual`, a mesma versão que a tela de Orçamento abre.
- Topbar dos checklists (desktop): seta visível ao lado do logo que volta ao painel; o texto do botão passou de "Home" para "painel".
- Visão Geral desktop: o "·" antes de "Editar meta" não fica mais pendurado no fim da linha.
- Login: CNPJ com `autoComplete="username"` (o gerenciador de senhas associa o CNPJ à senha).
- Cadastro de veículo: placeholder da cor passou para "ex.: Prata", para não parecer valor preenchido.
- Km de saída: não pode ser menor que o de entrada nem passar de 5.000 km acima dele. Foi para a **Entrega** (`validarEntrega` em `utils/fechamento_os.ts`), que é onde o km de saída é digitado hoje.

**Descartados (já resolvidos ou só no código legado):**
- Placa obrigatória: a Entrada nova já exige (`clienteVeiculoCompleto` em `utils/entrada_os.ts`); o `validateStep1` só é usado pelo checklist legado.
- `StepIdentification.tsx` e `tec_km` em `validarFormatosTecnico`: só o checklist legado (`Steps/Initial`, sem uso) usa, e ele sai no item I.
- Detalhe da OS como diálogo acessível (`role="dialog"`, `aria-modal`): o `Modal` do sistema já faz.

**Validado:** `npx tsc --noEmit`, `npm run build` e `eslint` nos arquivos alterados passaram; knip continua com 10 arquivos sem uso (nenhum novo).

**NÃO validado:** no navegador:
- o detalhe da OS (Ordens) com e sem orçamento, e com usuário sem `financeiro.ver`, que não deve ver valores;
- a seta do Topbar na Entrada (desktop);
- a Entrega com km menor que o de entrada, que deve dar erro.
## PR #76 atualizado com a main (2026-12-08, branch `fix/consistencia-status-clientes`)

O PR é de 24/11 (base 1c13425a). Depois dele, a main ganhou o gasto total dos clientes (d553b2ce) e a tela de Execução com Iniciar/Pausar/Retomar. A main foi juntada na branch e cada item foi conferido contra o código atual.

**Mantidos:**
- Regra única de "carro na oficina" (`naOficina` em `utils/ordem_status.ts`): toda OS aberta mais as concluídas hoje. Ordens e Veículos passam a contar igual à Visão Geral.
- Atendimento: as colunas saem só do status gravado no banco. O `iniciadoEm` do localStorage fazia cada aparelho mostrar um "Em execução" diferente. A OS aprovada fica na Fila até alguém tocar em **Iniciar** na Execução.
- "Peça chegou" / Desbloquear volta a OS para `em_execucao` (igual ao Retomar da Execução). Antes ia para `rascunho` e o carro caía na Fila.
- Rótulos iguais em todas as telas: `rascunho` = "Entrada", "Aguardando peça"; em Veículos, `na_oficina` passa a se chamar "Em serviço" e o subtítulo conta todos os carros na oficina.
- Ordens no celular: abre em "Todas" (antes abria em "No pátio", às vezes vazio); "No pátio" virou "Na oficina".
- Backend: veículo cuja última OS foi concluída hoje (fuso de São Paulo) aparece como "pronto p/ entrega" (`status_do_veiculo`, com teste).

**Descartados:**
- `totalOS`/`gastoTotal` dos clientes vindos do backend (`clientes_views.py`, tipos, telas de Clientes, `useClientes`, testes). A main já mostra o gasto total pela soma das OS aprovadas e casa as OS por `customer_id`. Duas definições de "gasto" na mesma tela confundiriam.
- Abrir uma OS aprovada gravando `em_execucao` sozinho (`garantirIniciado`): a main agora tem o botão Iniciar explícito.
- `OSKanbanCard.tsx` e `VehicleStats.tsx`: sem uso, saem no item G.

**Validado:**
- `npx tsc --noEmit`, `npm run build` e `eslint` nos arquivos alterados passaram (sobraram só 2 avisos que já existiam);
- knip continua com 10 arquivos sem uso;
- `pytest tests/test_carteira.py -k status_do_veiculo` passou (os testes que precisam de Postgres foram pulados aqui).

**NÃO validado:** no navegador:
- "na oficina" com o mesmo número na Visão Geral, em Ordens e em Veículos;
- Atendimento: OS aprovada na Fila até o Iniciar, e "Peça chegou" voltando para Em execução;
- Ordens no celular abrindo em "Todas";
- Veículos com "Pronto p/ entrega" no dia da conclusão.

## CI vermelho depois do reset de senha por e-mail (2026-12-08, branch `fix/ci-email-resend`)

O commit f4b002cb (envio de e-mail pelo Resend) deixou a `main` com o backend vermelho no CI:
- **pytest:** 7 falhas em `tests/test_redefinir_senha.py`. O `views.py` passou a enviar por `orders.email.send_email`, mas o teste ainda substituía o `send_mail` do Django. O e-mail de verdade era chamado sem `RESEND_API_KEY`, nada era capturado e todos os testes que leem o link quebravam.
- **flake8:** `send_mail` importado e sem uso (`views.py`), `exc` sem uso (`email.py`) e falta de quebra de linha no fim de `email.py` e `setting.py`.

**Correção:**
- `views.py` importa `send_email` no topo do módulo (antes era dentro de cada função), para o teste conseguir substituí-lo; o import antigo do `send_mail` sai.
- O teste agora substitui `send_email` e espera o destinatário como texto.
- Ajustes do flake8 em `email.py` e `setting.py`.
- Erro de digitação "Atenciososamente" no e-mail do PIN.

**Validado:** `flake8 .` sem erros; `pytest` local com 168 passando (os testes que precisam de Postgres só rodam no CI).

**NÃO validado:** o envio real pelo Resend (precisa de `RESEND_API_KEY` no Render).

**Teste instável corrigido no mesmo PR:** `test_publico_nao_vaza_custo_margem_nem_dados_internos` procurava o texto "61" (o custo da peça) em todo o JSON público e falhava quando um id ou data continha esses dígitos. Agora confere que o custo não aparece como valor numérico. Validado: flake8; o teste precisa de Postgres e roda no CI. NÃO validado localmente.
## Código morto, PR 8 (2026-12-09, branch `chore/codigo-morto-pr8`)

Removidos `Veiculos/VehicleStats.tsx` e `Atendimento/OSKanbanCard.tsx`: nenhum arquivo os importava, e os PRs #76 e #77 já entraram na main (eles estavam bloqueando a remoção).

**Validado:** `npx tsc --noEmit` e `npm run build` passaram; knip foi de 10 para 8 arquivos sem uso (nenhum novo); nenhum CSS ficou órfão (nenhuma classe própria dos dois).
**Restam 8 no knip:** todos do checklist antigo e seus apoios, que são o item I (não feito).

## Checklist de entrada legado removido, item I (2026-12-10, branch `chore/remover-checklist-legado`, parte de `main`)

Um PR só, dividido em commits: as partes dependem umas das outras (as validações só saem depois dos Steps antigos).

**Removido:**
- Os 8 arquivos que o knip listava (`StepTabs`, `configs/initial`, os 4 Steps antigos, `FotoObrigatoriaItem`, `Utils/icons`).
- CSS: `styles/{steptabs,closure-mobile,screens,ui}.css` e, no `index.css`, `.step-enter`, `.step-enter-left`, `.step-badge`, `.sig-canvas` e os keyframes `slideInRight`/`slideInLeft`. O `ui.css` ainda era importado por `components/ui.tsx`, mas sem o `PanelFooter` nenhuma classe dele era usada.
- Em arquivos que ficam, o que só o legado consumia: componentes de formulário do `ui.tsx`, os dois painéis do `CadastroExistente` (e `ROTULO_MOTIVO`/`MOTIVOS_FORTES`), `IconeSlot`/`IconeCheck`.
- No `useOrdemServico`: `handleNextStep1`, `handleExport`, o canvas de assinatura antigo (`initSig`, `sigRef`, `sigHandlers`, `clearSig`, `getSigImage`), o estado de erros (`errors`, `showErrors`, `hasErr`) e `exigirTecnico`. A Entrada nova usa o `AssinaturaPad` e já exige o responsável (`utils/entrada_os`).
- Validações: `validateStep1`, `validateStep5`, `validarFormatosEntrada`, `validarFormatosTecnico` (com o `tec_km`). `validarKm` e `validarData` ficam.

**Movido:** `CadastroExistente`, `PularFotoSheet` e `IconesFoto` foram para `features/Checklist/Entrada/`; a pasta `Steps/` deixou de existir.

**Validado:**
- Nenhum PR aberto; as branches remotas com histórico em comum com a `main` não têm commit fora dela (`appCli` e `appMec` não têm histórico em comum e não foram comparadas).
- `npx tsc --noEmit`, `npm run build`, `eslint` sem erros (58 → 57 avisos em `src`), knip de 8 para 0 arquivos sem uso.
- Chromium headless com a **API simulada**, a 390 e 1280 px: cadastro de cliente novo, aviso de cadastro automático, etapa de fotos, "Não consigo tirar" e "Escolher arquivo", sem erro de JavaScript. Antes das últimas remoções no hook, as capturas foram comparadas com as da `main`: mudam o número sorteado da OS e 9 pixels em uma captura a 1280 px. Depois delas o fluxo foi repetido na branch.

**NÃO validado:**
- Nada contra o backend ou o Supabase reais.
- Câmera num celular de verdade.
- No navegador: assinatura e conclusão da Entrada, abrir uma OS já salva, e as telas de Diagnóstico, Orçamento e Fechamento (o `ui.css` saiu; conferido só por busca de classes).

**Pendências (fora do escopo, não mexidas):**
- Com o knip zerado, dá para tirar o `--no-exit-code` e fazer o CI barrar arquivo órfão.
- Ainda há código e CSS sem uso anteriores a este PR (ex.: `inpStyle`, `grid3`, `StatBadge` no `ui.tsx`; `.sheet-panel` no `index.css`; `stepDir` no hook).

## Knip passa a barrar arquivo sem uso no CI (2026-12-10, branch `ci/knip-barra-arquivo-orfao`)

Com o knip zerado desde o #108, o passo do CI deixou de ser só aviso: `npm run knip -- --no-exit-code` virou `npm run knip`. Um PR que deixe arquivo sem importador agora fica vermelho no job do frontend. Se um arquivo for carregado de um jeito que o knip não vê (caminho dinâmico), a saída é listá-lo em `frontend/knip.json`, como já é feito com `public/sw.js` e `src/hooks/useTheme.ts`.

**Validado:** `npx knip --include files` na main atual sai com código 0 (nenhum arquivo sem uso).
**NÃO validado:** o passo rodando no GitHub (vai rodar neste próprio PR). O knip não enxerga CSS: classe CSS órfã continua passando.
## Limpeza de código sem uso que sobrou do item I (2026-12-10, branch `chore/limpeza-ui-css-stepdir`)

Itens que o PR #108 anotou como pendência, todos confirmados por `git grep` como sem nenhuma referência:
- `components/ui.tsx`: `inp`, `inpError`, `inpStyle` (os inputs usam as classes de `inputs/input.css`), `grid3` e `StatBadge`.
- `index.css`: o bloco "bottom sheet" inteiro (`.sheet-backdrop`, `.sheet-panel`, `body:has(.sheet-backdrop)` e o `@keyframes dashboard-sheet-up` repetido). Nenhum `.tsx` usa as classes `sheet-backdrop`/`sheet-panel`; o keyframe de verdade continua em `styles/dashboard.css`.
- `hooks/useOrdemServico.ts`: `stepDir`/`setStepDir` (ninguém lia). Com isso o `goStep` perdeu o 2º parâmetro (`currentStep`), que só servia para calcular a direção; os 7 chamadores em `App.tsx`, `InitialChecklist.tsx` e `InspectionChecklist.tsx` foram ajustados.

**Validado:** `npx tsc --noEmit`, `npm run build`, `eslint` (0 erros; avisos já existentes) e knip com 0 arquivos sem uso.
**NÃO validado:** no navegador, a navegação entre as etapas da Entrada e da Inspeção (`goStep`) e a aparência dos modais no celular (o bloco removido não tinha nenhum uso, conferido só por busca).

## Fase 1 (código morto) — fechamento (2026-12-11, branch `docs/timeline-fecha-fase-1`)

**Mesclados na `main`:** #91, #93–#96, #101–#105, #107 (VehicleStats/OSKanbanCard), #108 (checklist legado), #109 (restos do `ui.tsx`/`index.css`/`stepDir`) e #110 (knip barra arquivo sem uso no CI). `npx knip --include files` dá 0.

**Abertos nesta sessão (um assunto por PR, a partir da `main`):**
- #111 `chore/financeiro-ramo-morto`: resíduo (b). Em `FinanceiroPage.tsx` saiu o último ramo do ternário e o cabeçalho do segundo `return` (sempre escondido), mais `fluxoDiario`, `despesasPorCategoria`, `formatDataCurta`, `handleCancelar`, estilos de tabela e imports. Apagados `ReservaCard`, `FluxoCaixaChart` e `CategoriaDonut` (conferido de novo com `git grep`). Nenhum usava classe CSS.
- #112–#114 `chore/exports-sem-uso{,-2,-3}`: resíduo (a). `knip.json` ganhou `ignoreIssues` para `exports`/`types` em `src/components/system/**` (API do kit da Fase 2; `Badge`, `StatCard`, `PageHeader`, `ConfirmDialog` intactos). Usado só no próprio arquivo: tirou-se o `export`; sem uso: apagado, em lotes de até 10 arquivos com `tsc` e build. #112 = `utils/` (+ knip.json), #113 = `types/`, `hooks/`, `components/`, #114 = `features/`, `pages/` (+ CSS `.dashboard-header*` do `DesktopHeader`).
- Resíduo (c): `formatPlaca` de `utils/index.ts` e `utils/veiculos_utils.ts` ainda existiam e saíram no #112; só resta a de `masks.ts`.
- Resíduo (d): este registro.

**Validado:** `tsc`, `npm run build` e `npm run knip` em cada PR e na integração dos quatro; eslint em `src` sem aviso novo (57 → 56); Chromium com API simulada (1280 e 390 px), capturas do Financeiro (tela principal, "Ver todas" a receber e a pagar, editar, marcar como pago) iguais às da `main` pixel a pixel, exceto a animação do gráfico de rosca na tela principal (removido o componente de rosca do ramo morto; a tela viva não o usa).
**NÃO validado:** backend e Supabase reais; aparelho de verdade; no navegador, Clientes, Veículos, Relatórios e a animação do login (mudanças só de `export`/tipos/arquivos sem referência).

**Pendências:**
- Decisão sua: `KpiCards` e `ContasWidget` ficaram sem quem os renderize (só os tipos `ResumoFinanceiro`/`TipoContas` são importados) e o knip os lista como exports sem uso. Não foram apagados, conforme o pedido.
- `isoLocal` (`utils/financeiro_utils.ts`) ficou sem uso depois do #111; sai junto com a decisão acima ou no próximo lote.
- Fase 0: decidir quais regras do ESLint sobem de aviso para erro (contagem por regra; só as com zero) e passar a usar o alias `@/` em arquivo novo. Não feito.
- CSS órfão: o knip não enxerga; conferido por busca nos arquivos tocados.

## Fase 0 — regras do ESLint sobem para erro (2026-12-11, branch `chore/eslint-regras-para-erro`)

Contagem de avisos por regra na `main` (54 no total): `@typescript-eslint/no-unused-vars` 24, `@typescript-eslint/no-explicit-any` 21, `no-useless-escape` 4, `react-hooks/exhaustive-deps` 3, `@typescript-eslint/no-unused-expressions` 1, `no-control-regex` 1.

**Decisão aplicada:** só sobem as de contagem zero. Todas as demais regras das configs `recommended` (ESLint e typescript-eslint), incluindo `react-hooks/rules-of-hooks` e `reportUnusedDisableDirectives`, passam de aviso para **erro**; as 6 acima ficam em `AINDA_AVISO` (`eslint.config.js`) e saem da lista quando a contagem chegar a zero. O `npm run lint` já roda no CI, então um PR que reintroduza `debugger`, `no-undef` etc. fica vermelho.

**Alias `@/`:** já existe (`vite.config.ts` e `paths` do `tsconfig.json`); regra daqui em diante: arquivo **novo** importa com `@/…` em vez de `../../…`. Arquivo antigo não é reescrito em massa.

**Validado:** `npx eslint src` sai com código 0 e os mesmos 54 avisos de antes, nenhum erro; um arquivo de teste com `debugger` (regra com contagem zero) dá erro com código 1 e foi apagado depois.
**NÃO validado:** o passo rodando no GitHub (roda neste próprio PR).


## Fase 3.2 — Alertas: estado e ações compartilhados (2026-12-12, branch `refactor/alertas-hook-vista`)

`AlertasDesktop` e `AlertasMobile` repetiam o mesmo estado e as mesmas ações. Foram para `Alertas/alertasComum.ts`: o hook `useVistaAlertas` (filtro, expandidos, "adiados e dispensados", "desfazer" com timer, contagens, grupos visíveis, modais de ajustar mínimo / registrar compra / pagamento, WhatsApp, salvar produto e confirmar compra) e as funções `idObjetoDoAlerta`, `textoVerMais`, `telefoneDaOrdem`, mais `Filtro` e `LIMITE_POR_GRUPO`. Cada lado ficou só com a apresentação (popover no desktop, bottom sheet no mobile) e fecha o seu menu antes de chamar adiar/dispensar. Mantidos em cada arquivo, por serem diferentes: ícones (tamanhos distintos) e `textoSubtituloResumo` (o desktop detalha por tipo, o mobile não). `RegistrarCompraModal` já era um componente único. Linhas: Desktop 692 → 518, Mobile 640 → 471, `alertasComum.ts` 45 → 263.

**Validado:** `tsc`, `npm run build`, `npm run knip`; `eslint src` sem erro (52 avisos, 2 a menos que antes, nenhum novo). Chromium com API simulada, `main` × branch, a 1280 e 390 px, 9 passos (lista, filtro Urgentes, "Ver mais", menu/sheet de adiar, adiar 3 dias, desfazer, adiados e dispensados, tudo expandido, modal de pagamento): 17 de 18 capturas iguais pixel a pixel; as chamadas de escrita (PUT adiar, DELETE desfazer) idênticas.
**Diferença restante:** 390 px, passo "Ver mais": região de 170×44 px na barra de filtros/subtítulo, sub-pixel de texto; essa mesma região já variava entre duas execuções da `main`.
**NÃO validado:** "Registrar compra" e "Ajustar mínimo" (modais do estoque; o botão não apareceu no cenário simulado), WhatsApp com OS real, backend/Supabase reais, aparelho de verdade. O modal de pagamento abriu, mas a API simulada não preenche o bloco de pagamento (erro só do mock, igual na `main`).

## Fase 3.2 — Relatórios: peças compartilhadas (2026-12-12, branch `refactor/relatorios-comum`)

Para `Relatorios/` foram o componente `Sparkline` (novo `relatoriosSparkline.tsx`, recebe a classe CSS da tela: `rel-kpi__spark` ou `relm-kpi__spark`) e, em `relatoriosComum.ts`, `formatarMedia`, `textoVariacao` (o "↑ 12,5%") e `derivadosRelatorio` (sparklines, maior serviço/estoque, itens com id). Linhas: Desktop 376 → 337, Mobile 388 → 355. Os dois lados continuam com seus KPIs e CSS próprios (classes `rel-` e `relm-`); fundir o CSS fica para a 3.3.

**Validado:** `tsc`, `npm run build`, `npm run knip`, `eslint src` (0 erros, 52 avisos, nenhum novo). Chromium com API simulada, `main` × branch, 1280 e 390 px (tela inicial e com a privacidade alternada): 0 pixel diferente fora da região do gráfico desfocado, que já varia sozinha entre duas execuções da `main`.
**NÃO validado:** troca de período (o botão do filtro não foi achado pelo script, só a tela inicial foi comparada), valores com privacidade desligada em 390 px, backend real, aparelho.
## Fase 3.2 — Reserva (Financeiro): peças compartilhadas (2026-12-12, branch `refactor/reserva-comum`)

`ReservaDesktop` e `ReservaMobile` (a caixa de reserva do Financeiro) repetiam as props, `dataCurta`, `textoDoMovimento` e todo o fluxo "Desfazer retirada". Foram para o novo `Financeiro/reservaComum.ts`: `ReservaProps`, `dataCurta`, `textoDoMovimento` e o hook `useDesfazerRetirada` (confirmação, estado por movimento, erro da ação). Linhas: Desktop 137 → 93, Mobile 171 → 127. O `RetiradaReservaModal` já era único. `dataCurta` daqui (dd/mm/aa) segue local à reserva: não é igual ao `formatarData(iso, 'curta')` do Fase 2.1.

**Validado:** `tsc`, `npm run build`, `npm run knip`, `eslint src` (0 erros, 52 avisos, nenhum novo). Chromium com API simulada (11 movimentos, saldo, retirada e depósito), `main` × branch, executadas em sequência: Financeiro, lista de movimentos (modal no desktop, folha no mobile), "Ver todos" (mobile), confirmação e "Desfazer retirada" a 1280 e 390 px, todas iguais pixel a pixel; mesma escrita nas duas (`DELETE /financeiro/reserva/retiradas/m2`).
**Atenção:** numa primeira rodada, com 6 navegadores ao mesmo tempo, a captura pós-desfazer a 1280 px divergiu (modal aberto na `main`, fechado na branch); refeita em sequência, ficou idêntica nas três execuções, então foi concorrência da captura.
**NÃO validado:** modal "Retirar da reserva" (coberto pelo modal de movimentos no script), backend real, aparelho.

## Fase 3.2 — Estoque: recorte da lista compartilhado (2026-12-12, branch `refactor/estoque-comum`)

`EstoqueDesktop` e `EstoqueMobile` repetiam o tipo/rótulos do filtro rápido, as props em comum, e todo o recorte da lista (filtro Todos / Estoque baixo / Kits, categoria, busca, contagens, agrupamento de categorias). Foram para o novo `Estoque/estoqueComum.ts`: `FiltroRapido`, `FILTROS`, `ROTULO_FILTRO`, `EstoqueProps` (as props que os dois recebem iguais) e o hook `useVistaEstoque`. Ficam em cada tela: a paginação (8 por página no desktop, "ver mais" de 20 no mobile), os popovers e menus do desktop, o bottom sheet e os cartões do mobile. As props de ação (editar/excluir/aplicar kit × abrir) seguem diferentes por serem de fato diferentes. Linhas: Desktop 437 → 394, Mobile 255 → 214.

**Validado:** `tsc`, `npm run build`, `npm run knip`, `eslint src` (0 erros, 52 avisos, nenhum novo; a dependência `setFiltrosAbertos` entrou no `useEffect` dos popovers porque o lint não reconhece o setter que vem do hook, é estável e não muda o comportamento). Chromium com API simulada (30 itens, 3 kits, 1 em quarentena), `main` × branch a 1280 e 390 px: lista, Estoque baixo, Kits, Todos, Filtros, busca e (desktop) próxima página, 13 de 13 capturas iguais pixel a pixel, e `main` × `main` também iguais (sem ruído).
**NÃO validado:** "ver mais" do mobile (o botão não foi achado pelo script), criar/editar/excluir produto e kit, aplicar kit, atalho "/", backend real, aparelho.

## Fase 3.2 — Veículos: props, status e última OS compartilhados (2026-12-12, branch `refactor/veiculos-comum`)

`VeiculosDesktop` e `VeiculosMobile` repetiam as props (20 campos), `CLASSE_STATUS`, `ROTULO_STATUS`, `contarFiltrosAvancados`, `formatarDataOS` e a busca da última OS de cada veículo. Foram para o novo `Veiculos/veiculosComum.ts`: `VeiculosProps` (o Mobile estende com `onVoltar`), `CLASSE_STATUS`, `ROTULO_STATUS`, `formatarDataOS`, `resumoFiltros` (filtros ativos e quantos são avançados) e o hook `useUltimaOSPorVeiculo`. Ficam em cada tela: paginação (12 por página × "ver mais" de 20), menu flutuante e atalho "/" do desktop, gesto de arrastar e ActionSheet do mobile, e os chips (rótulos diferentes: "Aguardando aprovação" × "Aguardando"). Linhas: Desktop 584 → 505, Mobile 480 → 405.

**Validado:** `tsc`, `npm run build`, `npm run knip`, `eslint src` (0 erros, 52 avisos, nenhum novo). Chromium com API simulada (25 veículos, 12 OS), `main` × branch a 1280 e 390 px: lista, chip "Em serviço", busca, modal de filtros, menu de ações e "mais"/próxima página, 12 de 12 capturas iguais pixel a pixel; `main` × `main` também iguais.
**NÃO validado:** gesto de arrastar no mobile (só aparelho real), criar/editar/excluir, trocar ou desvincular proprietário, nova OS, atalho "/", backend real.

## Fase 3.2 — Serviços: filtros e props compartilhados (2026-12-12, branch `refactor/servicos-comum`)

`ServicosDesktop` e `ServicosMobile` repetiam as props, o tipo `StatusFiltro` e todo o recorte do catálogo (situação, categoria, busca, contagens de ativos/inativos, categorias ordenadas, contagem de filtros ativos). Foram para o novo `Servicos/servicosComum.ts`: `ServicosProps` (o Mobile estende com `onVoltar`), `StatusFiltro` e o hook `useVistaServicos`. Ficam em cada tela: paginação (8 por página × "ver mais" de 12), popover e menu flutuante do desktop, folha de filtros e ActionSheet do mobile. Linhas: Desktop 474 → 426, Mobile 354 → 311.

**Validado:** `tsc`, `npm run build`, `npm run knip`, `eslint src` (0 erros, 52 avisos, nenhum novo). Chromium com API simulada (20 serviços, 4 categorias, 4 inativos), `main` × branch: a 1280 px lista, atalhos Ativos/Inativos, busca, popover de Filtros, categoria, situação e menu da linha; a 390 px lista, Ativos, busca e folha de Filtros. 16 capturas iguais pixel a pixel; `main` × `main` também iguais.
**NÃO validado:** a 390 px: menu de ações da linha (ActionSheet), seleção de categoria/situação na folha de filtros e "ver mais" (o script não achou os botões); ativar/inativar, criar, editar e excluir; atalho "/"; backend real; aparelho.

## Fase 3.2 — Financeiro: funções compartilhadas (2026-12-12, branch `refactor/financeiro-vista`)

`FinanceiroDesktop` e `FinanceiroMobile` repetiam, linha por linha, três blocos: o gasto por categoria (donut), o download do CSV de lançamentos e as pílulas dos filtros ativos. Foram para `Financeiro/financeiroComum.ts`: `despesasPorCategoria`, `exportarLancamentosCsv` e `pilulasDosFiltros` (mais o tipo `PilulaFiltro`). O Desktop também passou a importar `nomeDoLancamento` e `rotuloStatus` de `lancamentoUtils.ts`, que eram cópias idênticas locais. Linhas: Desktop 405 → 369, Mobile 737 → 702.

**Divergência encontrada, não mexida:** `classeStatus` existe em duas versões. No desktop um lançamento cancelado ganha a cor de pendente (`os-status--pendente_aprovacao`); no mobile e em `lancamentoUtils.ts` ele fica neutro. Por isso o desktop continua com a sua cópia local. Decidir qual vale (provavelmente a neutra) é uma mudança visual, fica para outro PR.
**Validado:** `tsc`, `npm run build`, `npm run knip`, `eslint src` (0 erros, 52 avisos, nenhum novo). Chromium com API simulada (15 lançamentos, entradas e saídas, pagos e vencidos), `main` × branch a 1280 e 390 px: tela inicial, modal de Filtros, lista com pílulas (Entradas + Pago), remoção da pílula, gráficos (mobile); 8 capturas iguais pixel a pixel, e o CSV exportado byte a byte igual nos dois tamanhos. `main` × `main` também iguais.
**NÃO validado:** aba Contas a 390 px (o script não achou a aba), lançamentos cancelados, valores com privacidade desligada, CSV com filtros de data/valor, backend real, aparelho.

## Fase 3.2 — Clientes: props e filtros compartilhados (2026-12-12, branch `refactor/clientes-comum`)

`ClientesDesktop` e `ClientesMobile` repetiam as props (17 campos), `formatarTelefone` e a contagem de filtros avançados. Foram para o novo `Clientes/clientesComum.ts`: `ClientesProps`, `formatarTelefone` e `resumoFiltros`. Ficam em cada tela: paginação (12 por página × "ver mais" de 20), menu flutuante e atalho "/" do desktop, gesto de arrastar e ActionSheet do mobile, e os chips (rótulos diferentes: "Aguardando aprovação" × "Aguardando"). `CLASSE_STATUS` só existe no mobile; o desktop usa `CLIENTE_STATUS_CONFIG`. Linhas: Desktop 506 → 471, Mobile 447 → 412.

**Validado:** `tsc`, `npm run build`, `npm run knip`, `eslint src` (0 erros, 52 avisos, nenhum novo; o aviso de `filtrosAtivos` em `ClientesPage.tsx` já existia). Chromium com API simulada (30 clientes, 20 veículos, 15 OS), `main` × branch a 1280 e 390 px: lista, chip "Em atendimento", busca, modal de filtros, menu de ações e "mais"/próxima página; 13 capturas iguais pixel a pixel, e `main` × `main` também iguais.
**NÃO validado:** modal de detalhes a 1280 px (o script não achou o clique), gesto de arrastar (aparelho real), criar/editar/excluir, agendar, atalho "/", backend real.

## Fase 3.2 — Ordens: busca, ordenação e valor compartilhados (2026-12-12, branch `refactor/ordens-comum`)

Em `Ordens/` o recorte já vivia em `ordensUtils.ts`, mas o Desktop e o Mobile repetiam três trechos: `valorDaLinha` (valor da OS ou "—"), a busca por nº (com ou sem "#"), cliente, placa e modelo, e a ordenação das mais recentes primeiro. Foram para `ordensUtils.ts`: `valorDaLinha`, `ordemCombinaComBusca` e `maisRecentesPrimeiro`. Ficam em cada tela: filtros de status (9 chips × 5 do mobile), período e mecânico (só desktop), paginação (12 por página × "ver mais" de 20), seções por data e gesto de arrastar (só mobile). As props seguem diferentes por serem de fato diferentes (o desktop recebe `filtro`/`busca` controlados pela `OrdensPage`; o mobile guarda os seus). Linhas: Desktop 375 → 363, Mobile 282 → 269.

**Validado:** `tsc`, `npm run build`, `npm run knip`, `eslint src` (0 erros, 52 avisos, nenhum novo). Chromium com API simulada (40 OS, 8 status, 3 mecânicos), `main` × branch: a 1280 px lista, chip "Em execução", busca por "#11" e por "gol", popover de Filtros, mecânico e próxima página; a 390 px lista, busca por "#11" e por "gol" e "ver mais". 11 capturas iguais pixel a pixel; `main` × `main` também iguais.
**NÃO validado:** a 390 px os chips de status e o filtro (o script não achou os botões), gesto de arrastar (aparelho real), abrir/editar/excluir OS, atalho "/", backend real.

## Fase 3.2 — Visão Geral: lógica compartilhada entre Desktop e Mobile (2026-12-12, branch `refactor/visao-geral-comum`)

Última tela da 3.2. Sem mudança visual ou de comportamento.

- Novo `VisaoGeral/visaoGeralComum.ts`: `VisaoGeralProps` (props base das duas telas) e hook `usePatioDaOficina` (atendimento, linhas e contagem do pátio, pendentes de aprovação, `naOficina`).
- `VisaoGeralDesktop` (`Props extends VisaoGeralProps`, com `onSalvarMeta`/`onAgendar`) e `VisaoGeralMobile` passam a usar o hook; imports sem uso removidos.
- Mantidos em cada lado de propósito: KPIs e textos de contexto (redação abreviada no mobile), `LIMITE_LINHAS` (8 × 6), filtro de pátio, agenda e edição de meta (só desktop).
- Com este PR a 3.2 está completa (todas as telas).

**Validado:** `tsc --noEmit`, `npm run build`, `npm run knip`, `eslint src` (0 erros, 52 avisos, nenhum novo). Capturas Playwright main × branch a 1280 e 390 px (Hoje, filtros do pátio, editar meta, privacidade, alerta no mobile): idênticas, ruído main × main nulo.
**NÃO validado:** navegador real com dados reais (API simulada); "Ver todos" de alertas e fluxos dependentes do backend.

## Fase 3.3 — CSS comum: utilitários (2026-12-12, branch `refactor/css-comum-utilitarios`)

Primeiro PR da 3.3. **O PDF manda unir as regras repetidas entre `<tela>Desktop.css` e `<tela>Mobile.css`, mas o código não tem nenhuma regra idêntica nos pares (os prefixos são diferentes).** A repetição é entre telas, então o recorte é por assunto: utilitários (este), botão desktop, cabeçalho desktop, estrutura mobile e estados.

- Novo `styles/comum.css` (classes `rc-*`), importado no `main.tsx` antes dos CSS das telas.
- `rc-sr` substitui `ve-sr`, `fin-sr`, `os-sr`, `ag-sr`, `sv-sr`, `cl-sr` e `es-sr` (7 cópias, 11 usos). As classes antigas saíram do TSX porque só tinham essa regra.
- `rc-busca` foi somada a 15 campos de busca; as 14 cópias da regra que esconde o "limpar" nativo saíram dos CSS das telas. As classes `*-busca` continuam (têm outras regras).
- Ficaram de fora por não serem textualmente idênticas ou não serem do painel: `osd-sr` (menos declarações), `privacidade-sr` (`clip` com vírgulas) e `ig-sr` (animação do login).

**Validado:** `tsc --noEmit`, `npm run build`, `npm run knip`, `eslint src` (0 erros, 52 avisos, nenhum novo). CSS gerado no build: regras `-sr` 7 → 1 e de busca 14 → 1; total 413.808 → 411.933 bytes. Chromium com API simulada, `main` × branch a 1280 e 390 px, no dev **e** no `vite preview`: Ordens, Veículos, Clientes, Estoque, Serviços, Financeiro e Agenda, com e sem texto na busca; 28 capturas iguais pixel a pixel em cada modo (`main` × `main` também), e os estilos computados dos textos `-sr` iguais. Controle negativo: sem o `comum.css`, 15 capturas mudam.
**NÃO validado:** a regra de busca não aparece em captura (sem ela nenhuma imagem muda, provavelmente porque o `input.css` global já tira a aparência do botão), então vale só a conferência do CSS e das classes. Também não: aba Contas do Financeiro a 390 px (segundo campo de busca), leitor de tela, Safari/Firefox, aparelho, backend real. Fontes do Google bloqueadas no container (capturas com fonte substituta nos dois lados).

## Fase 3.3 — CSS comum: botão do desktop (2026-12-12, branch `refactor/css-comum-botao`)

Segundo PR da 3.3. Sem mudança visual ou de comportamento.

- `rc-btn` (base, `svg`, `:disabled`) e `rc-btn--sm` em `styles/comum.css`, no lugar das 7 cópias de cada regra (Veículos, Financeiro, Ordens, Agenda, Serviços, Clientes, Estoque).
- No TSX, `rc-btn` foi somada a 56 botões (a classe `*-btn` continua, por causa das variações e do foco) e `rc-btn--sm` substituiu as 36 `*-btn--sm`.

**Divergência encontrada, não mexida:** `rel-btn` (Relatórios) tem a mesma base e o mesmo `--sm`, mas não tem as regras `svg { flex: none }` nem `:disabled`. Entrar no `rc-btn` daria a ele um estilo de desabilitado que hoje não existe, então ficou de fora. `vg-btn` (transição diferente), `al-btn` e os botões mobile também ficaram, por terem valores diferentes.

**Validado:** `tsc --noEmit`, `npm run build`, `npm run knip`, `eslint src` (0 erros, 52 avisos, nenhum novo). CSS do build: 7 → 1 cópia de cada regra, 411.933 → 409.175 bytes. Chromium com API simulada, `main` × branch, no dev e no `vite preview`: estilo computado de 147 botões em repouso, hover, foco e desabilitado, sem diferença (cenários com dados, busca sem resultado, listas vazias e erro). 64 capturas a 1280 e 390 px iguais no dev; no preview, 63 iguais e 1 com um único pixel diferente, na captura da `main` (a branch bate com a `main` do dev). Controle negativo: sem `.rc-btn:disabled`, 7 estados mudam em Ordens.
**NÃO validado:** botões que só aparecem depois de uma ação falhar (fechar erro em Serviços e Estoque), Safari/Firefox, aparelho, backend real.

## Fase 3.3 — CSS comum: cabeçalho do desktop (2026-12-13, branch `refactor/css-comum-cabecalho`)

Terceiro PR da 3.3. Sem mudança visual ou de comportamento.

- `rc-header` no lugar de 7 cópias (Veículos, Financeiro, Ordens, Agenda, Clientes, Configurações, Estoque) e `rc-header__titulos` no lugar de 10 (as 7 e mais Visão Geral, Alertas e Serviços).
- As classes antigas saíram do TSX, exceto `ag-header` e `cfg-header`, que têm outras regras (media query e modo compacto).

**Divergências não mexidas:** o cabeçalho de `vg` (gap 12), `al`, `sv`, `at` e `rel` tem valores próprios; `at`/`rel-header__titulos` usam `flex-basis` 280px. Títulos e subtítulos só diferem na variável de cor de cada tela e ficaram de fora.

**Validado:** `tsc --noEmit`, `npm run build`, `npm run knip`, `eslint src` (0 erros, 52 avisos, nenhum novo). CSS do build: 7 → 1 e 10 → 1; 409.175 → 408.004 bytes. Chromium com API simulada, `main` × branch, no dev e no `vite preview`, nas 10 telas a 1280, 1000 e 390 px: 30 capturas iguais em cada modo e estilo computado e posição dos 42 elementos de cabeçalho sem diferença. Controle negativo: sem as regras, 21 combinações de tela e largura mudam.
**NÃO validado:** modo compacto de Configurações (se não for o que aparece a 390 px), Visão Geral e Alertas com dados (capturadas com a API em erro), Safari/Firefox, aparelho, backend real.

## Fase 3.3 — CSS comum: estrutura mobile (2026-12-13, branch `refactor/css-comum-mobile`)

Quarto PR da 3.3. Sem mudança visual ou de comportamento.

- `styles/comum.css` ganhou `rc-barra__titulos` (10 telas), `rc-filtros` e sua barra de rolagem (5), `rc-itens` (5), `rc-busca-linha` (4), `rc-acoes` e o `svg` de `rc-acoes__btn` (4).

**Encontrado, não mexido:** o CSS `vem-`, `clm-`, `svm-` e `alm-sheet*` não é usado por nenhum componente (as telas usam o `ActionSheet` comum). O fundo do sheet saiu do recorte; apagar esse CSS morto fica para decidir. `--perigo` e as regras `body.dark` das ações também ficaram: se fossem para o `comum.css`, a regra base da tela passaria a ganhar delas ou o modo escuro (desligado) ficaria dividido.

**Validado:** `tsc --noEmit`, `npm run build`, `npm run knip`, `eslint src` (0 erros, 52 avisos, nenhum novo). Auditoria das 103 regras removidas desde o primeiro PR: nenhum uso da classe antiga sem a comum. Chromium com API simulada, `main` × branch, no dev e no `vite preview`, 10 telas a 390 e 320 px, com dados e com listas vazias: estilo computado e posição de 126 elementos sem diferença. Capturas iguais, salvo ruído de 1/255 em poucos pixels a 320 px, que aparece também na `main`; a Agenda foi repetida esperando a tela carregar (o script original podia abrir em "Dia" ou "Semana"). Controle negativo: sem o bloco novo, as 40 combinações mudam.
**NÃO validado:** ações de deslizar abertas (só o estilo computado, não o gesto), modo escuro, Safari/Firefox, aparelho, backend real.

## Fase 3.3 — CSS comum: estados (2026-12-13, branch `refactor/css-comum-estados`)

Quinto e último PR do plano da 3.3. Sem mudança visual ou de comportamento.

- Desktop (Veículos, Agenda, Clientes, Estoque): `rc-aviso` (+ `__icone`, `__texto`), `rc-carregando` e `rc-vazio-estado__acao` (esta sem o Estoque).
- Mobile: `rc-aviso-mobile` (Veículos, Financeiro, Clientes) e `rc-carregando-mobile` (Veículos, Ordens, Clientes, Estoque).

**Fica nas telas de propósito:** as regras de tamanho de ícone (`*-vazio-estado__icone svg`, `*-vazio__icone svg`). Elas empatam em especificidade com `.es-ic svg { width: 16px }` e dependem de vir depois; no `comum.css` o ícone do Estoque vazio encolhia de 24 para 16px (pego na comparação antes do PR). Variações com valores diferentes (`sv`, `os`, `finm`, `alm`, `svm`, `relm`, `agm`, `atm`) também ficaram.

**Validado:** `tsc --noEmit`, `npm run build`, `npm run knip`, `eslint src` (0 erros, 52 avisos, nenhum novo), auditoria das regras removidas desde o primeiro PR. Chromium com API simulada, `main` × branch, no dev e no `vite preview`: carregando, erro, lista vazia e busca sem resultado, a 1280 e 390 px: 64 capturas iguais em cada modo e estilo computado e posição de 94 elementos sem diferença. Controle negativo: sem o bloco novo, 22 das 64 combinações mudam.
**NÃO validado:** aviso dentro do sheet do Financeiro (`finm-aviso--sheet`), Safari/Firefox, aparelho, backend real.

## Fase 3.4 — Nomes: Atendimento no formato padrão (2026-12-13, branch `refactor/atendimento-formato-padrao`)

Primeiro PR da 3.4 (decisão 4: Page + Desktop + Mobile irmãos por padrão). Só mudança de lugar, sem mudança visual ou de comportamento.

- `Atendimento/Desktop/`, `Mobile/` e `shared/` deixaram de existir: os 11 arquivos subiram para `Atendimento/` com `git mv`, sem troca de nome. Imports relativos ajustados.
- `atendimento.css` manteve o nome: é comum ao Desktop e ao Mobile.

**Validado:** `tsc --noEmit`, `npm run build`, `npm run knip`, `eslint src` (0 erros, 52 avisos, nenhum novo). Build de produção `main` × branch: os 113 arquivos do `dist/` são iguais, ignorando o hash no nome.
**NÃO validado:** dev server e navegador (não abri; o build é o mesmo), backend real.

## Fase 3.4 — Nomes: Agendamentos no formato padrão (2026-12-13, branch `refactor/agendamentos-formato-padrao`)

Segundo PR da 3.4. Só mudança de lugar e de nome, sem mudança visual ou de comportamento.

- `Agendamentos/mobile/` deixou de existir: os 10 arquivos subiram para `Agendamentos/` com `git mv`.
- `AgendaMobile` → `AgendamentosMobile` (arquivo e componente), `agendaMobile.css` → `agendamentosMobile.css`, `agendaMobileUtils.ts` → `agendamentosMobileUtils.ts`.
- Os subcomponentes `Mobile*` e as classes CSS `agm-` mantêm os nomes.

**Validado:** `tsc --noEmit`, `npm run build`, `npm run knip`, `eslint src` (0 erros, 52 avisos, nenhum novo). Build de produção `main` × branch: os 113 arquivos do `dist/` são iguais, ignorando o hash no nome.
**NÃO validado:** dev server e navegador (não abri; o build é o mesmo), backend real.

## Fase 3.4 — Fusão de Relatórios (2026-12-13, branch `refactor/relatorios-fusao`)

Terceiro PR da 3.4. Relatórios deixa de ter Desktop e Mobile separados. Sem mudança visual ou de comportamento.

- `RelatoriosVista.tsx` (um componente) e `relatorios.css` substituem `relatoriosDesktop.*`, `relatoriosMobile.*` e `relatoriosMobileHeader.tsx`. `relatoriosHeader.tsx` tem as duas marcações e um só modal de período.
- O corte é o `isMobile` que já existia (980 px): o celular recebe `.rel-page--mobile`. Nenhum breakpoint novo.
- No celular os "Destaques do período" continuam entre Serviços e Estoque por condição no JSX, para a ordem do DOM (leitura e foco) seguir a visual.
- Diferença de marcação: o texto do erro no celular passou de `<span>` para `<p>` (estilo computado igual).

**Encontrado, não mexido:** a regra `.fin-opcao__datas` (até 480 px) que vinha do CSS mobile não tem escopo e vale também para o modal de período do Financeiro depois que Relatórios é carregado. Foi mantida como estava.

**Validado:** `tsc --noEmit`, `npm run build`, `npm run knip`, `eslint src` (0 erros, 52 avisos, nenhum novo). Chromium com API simulada, `main` × branch a 1280, 1024, 981, 979, 768 e 390 px:
- dados, vazio, erro, carregando, "Este mês", foco, hover, modal e valores visíveis, no dev e no `vite preview`: estilo computado e posição sem diferença, salvo a tag do erro no celular (as linhas dos gráficos não entram nessa rodada);
- gráficos desenhados (janela alta, relógio real, `vite preview`; dados, valores visíveis e "Este mês"): mesma quantidade de traçado nas 18 combinações; diferenças de pixel do mesmo tipo das que aparecem em `main` × `main`.

**NÃO validado:** redimensionar a janela atravessando 980 px com a tela aberta, clique em "Ver item" e troca de período pelo campo personalizado, Safari/Firefox, aparelho, fontes reais (Google Fonts bloqueado), modo escuro, backend real.

## Fase 3.4 — Código duplicado de Alertas no `Comum` (2026-12-13, branch `refactor/alertas-comum`)

Quarto PR da 3.4. Sem mudança visual ou de comportamento e sem fusão: `AlertasDesktop` e `AlertasMobile` continuam separados.

- `alertasComum.ts` → `alertasComum.tsx` (`git mv`). Recebeu os ícones, os botões de ação por fonte (`botoesDoAlerta`, cada vista passa as próprias classes), os textos repetidos e o tipo das props.
- `ModaisAlertas.tsx` (novo): os três modais, que eram idênticos nas duas vistas.
- O menu suspenso (desktop) e a folha de ações (mobile) continuam em cada vista.

**Divergência, não mexida (decisão pendente):** o subtítulo do desktop detalha as quantidades por tipo ("2 pagamentos, …"); o do mobile não.

**Validado:** `tsc --noEmit`, `npm run build`, `npm run knip`, `eslint src` (0 erros, 52 avisos, nenhum novo), revisão do diff.
**NÃO validado:** navegador (sem capturas nem cliques), backend real.

## Fase 3.4 — Renomeio dos CSS de Alertas (2026-12-13, branch `refactor/css-alertas`)

Primeiro PR dos renomeios de CSS fora do padrão. Mecânico, sem mudança visual.

- `alertas.css` → `alertasDesktop.css` e `AlertasMobile.css` → `alertasMobile.css` (`git mv`), com os imports e as citações em comentários.
- Antes: cada um só era importado pela própria vista.

**Validado:** `tsc --noEmit`, `npm run build` (CSS do `dist/` idêntico ao de `main`), `npm run knip`, `eslint src` (0 erros, 52 avisos, nenhum novo).
**NÃO validado:** navegador (o CSS gerado é o mesmo).

## Fase 3.4 — Renomeio dos CSS restantes (2026-12-13, branch `refactor/css-nomes`)

Fecha os renomeios de CSS fora do padrão, num PR só (mecânico, sem mudança visual). Padrão: `<tela>Desktop.css` e `<tela>Mobile.css`.

- `ordens.css` → `ordensDesktop.css`, `OrdensMobile.css` → `ordensMobile.css`
- `servicos.css` → `servicosDesktop.css`, `ServicosMobile.css` → `servicosMobile.css`
- `visaoGeral.css` → `visaoGeralDesktop.css`
- `ClientesMobile.css`, `VeiculosMobile.css`, `FinanceiroMobile.css` → inicial minúscula
- imports e citações em comentários atualizados

Ficam como estão, por não serem de um lado só: `Status.css`, `atendimento.css`, `relatorios.css`, `configuracoes.css`, `MaisPage.css`, `novoAgendamento.css`, `produtoModal.css`.

**Validado:** `tsc --noEmit`, `npm run build` (CSS do `dist/` idêntico ao de `main`), `npm run knip`, `eslint src` (0 erros, 52 avisos, nenhum novo).
**NÃO validado:** navegador (o CSS gerado é o mesmo).

## Fase 3.5 — Navegação do painel num hook (2026-12-13, branch `refactor/dashboard-split`)

`pages/Dashboard.tsx` fica com o roteador; a tela atual, os focos (Agenda, Estoque, busca, destaque) e os handlers de navegação foram para `hooks/useNavegacaoDashboard.ts`. Código movido sem alteração de lógica; sem mudança visual ou de comportamento.

A recarga da Visão Geral ao voltar para ela ficou no `Dashboard.tsx`, porque é sobre dados. O `ResponsiveProvider` que o plano sugere (no lugar do `isMobile` por prop) não foi feito.

**Encontrado, não mexido:** oito blocos da Visão Geral antiga (`kpiRow`, `erroCard`, `chartSection`, `topServicosSection`, `resumoFinanceiro`, `ordensRecentes`, `alertasSection`, `acessosRapidos`) são montados e nunca desenhados, nem no desktop nem no mobile. São a maior parte do arquivo. O comentário diz que estão guardados para outras telas, e outro diz que o mobile ainda usa alguns, o que não é mais verdade.

**Validado:** `tsc --noEmit`, `npm run build`, `npm run knip`, `eslint src` (0 erros, 52 avisos, nenhum novo), revisão do diff.
**NÃO validado:** navegador (navegar entre telas, busca global, cliques nos cards e alertas), backend real.

## Fase 4 — Fronteiras e prevenção (2026-12-14, branch `chore/fase-4-fronteiras`)

Só ferramentas e documentação; nenhum código do app mudou.

- **Fronteiras de import (erro):** `components/` e `utils/` não importam de `features/`; `Mobile` e `Desktop` não importam um do outro (CSS comum liberado). Em `hooks/` a regra deixa passar import de tipo: há 4, de `Financeiro` e `CadastroExistente`.
- **`<button>` cru (erro fora de `components/`):** os 379 existentes, em 77 arquivos, ficam em `eslint-suppressions.json`. Só botão novo reprova. O plano sugeria ligar como aviso, o que levaria o lint de 52 para mais de 400 avisos.
- **jscpd:** `npm run duplicados` e passo no CI que só informa (48 trechos hoje).
- **Docs:** `frontend/src/components/README.md` e `CLAUDE.md`.
- O knip no CI já reprovava; nada a mudar.

O plano punha esta fase depois das fases 2 e 3; os itens 2.2 a 2.4 e 5.7 seguem em aberto.

**Validado:** `npm ci`, `tsc --noEmit`, `npm run lint` (0 erros, 52 avisos), `npm run knip`, `npm run build`, cada regra testada com um arquivo que a viola.
**NÃO validado:** nada no navegador (o app não mudou).

## Fase 2.4 — Gesto de deslizar num hook (2026-12-14, branch `refactor/gesto-deslizar`)

A lógica repetida em Clientes, Veículos, Ordens e Financeiro (mobile) foi para `hooks/useDeslizarParaAcoes.ts`, com o toque fora que recolhe as ações. A largura vem por item (no Financeiro ela varia, e 0 não desliza). Sem mudança de comportamento.

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 52 avisos), `npm run knip`, `npm run build`, revisão do diff.
**NÃO validado:** o gesto em tela de toque. Testar nas quatro telas: arrastar revela as ações, toque simples abre, rolagem vertical não dispara, toque fora recolhe.

## Fase 2.2 — Ícones repetidos num lugar só (2026-12-14, branch `refactor/icones-comuns`)

- `components/icons/comuns.tsx` (novo) com os desenhos repetidos entre telas e idênticos em traço e tamanho; os módulos reexportam ou referenciam.
- Os pares `icons.tsx` + `icones.tsx` de Agendamentos, Clientes e Veículos viraram um `icones.tsx` cada.
- Ficaram nos módulos os que têm tamanho ou desenho próprio: Atendimento (14px), Visão Geral (20px) e o `IcAlerta` de Estoque. Os demais registros (`Icons.tsx`, sidebar, `system/icons.tsx`) não foram tocados.

**Validado:** HTML de todos os ícones dos módulos renderizado antes e depois, idêntico; `tsc --noEmit`, `npm run lint` (0 erros, 52 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador (o HTML gerado é o mesmo).

## Fase 2.3 — Tom e rótulo do status da OS (2026-12-14, branch `refactor/status-os`)

`OS_STATUS_TOM` e `rotuloStatusOS` saíram de `Dashboard/Primitives.tsx` para `utils/ordem_status.ts`, a fonte única dos rótulos. Sem mudança visual.

**Não feito, decisão pendente:** juntar os selos num componente só. `StatusBadge` da OS (Primitives), o de Agendamentos e o `Badge` do system têm aparências diferentes; unificar muda o visual. Veículos e Clientes já não têm componente próprio, só a tabela de cores.

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 52 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Fase 5.7 — Componentes sem uso no kit (2026-12-14, branch `chore/kit-sem-uso`)

`StatCard` e `PageHeader` não tinham uso em nenhuma tela; foram apagados, com o CSS deles. O plano previa usar ou apagar depois da Fase 3.

Os `<button>` crus não foram trocados em massa (o plano pede troca quando a tela for tocada, e trocar muda o visual). Botão novo já é barrado pelo lint (Fase 4).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 52 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Selo de status único (2026-12-14, branch `refactor/selo-status-unico`)

**Muda o visual, de propósito.** O padrão escolhido foi o selo ponto + texto (`.os-status`), agora em `components/system/SeloStatus.tsx` (`SeloStatus` e `StatusOS`). Passaram a usá-lo, com as mesmas cores:

- cabeçalho da fase da OS (antes: pílula com ícone);
- cartões do Atendimento, desktop e mobile, incluindo "Agendado · hh:mm";
- agendamentos dentro do modal do cliente;
- o selo antigo do histórico do Atendimento e da linha `OSRow`.

Com isso saíram `Badge`/`StatusOSBadge`, os ícones de status, `statusCartao.ts` e o CSS `.at-pill` e `.status-badge`. Os selos das listas e dos modais não mudaram. `ag-selo`, `es-selo` e `fin-selo` já tinham essa aparência e continuam com CSS próprio.

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 52 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador, nenhuma das telas acima (claro e escuro).

## Fase 5 — Nomes (2026-12-14, branch `refactor/nomes-fase-5`)

Sem mudança de visual nem de comportamento. Um commit por item.

- **5.1 Caixa:** `useNomeOficina`, `Input`/`Select`/`Textarea`, `AppTopbar` (arquivo e componente), com `git mv` em dois passos.
- **5.2 Português:** `AgendamentoCard`, `AgendamentoDetailsModal` (era `AppointmentModal`), `AgendamentoFormModal` (era `NewAppointmentModal`), `ClienteDetailsModal`, `ClienteFiltrosModal`, `ClienteFormModal`, `VeiculoDetailsModal`, `VeiculoFiltrosModal`, `VeiculoFormModal`. "Filter" virou "Filtros", como `AgendamentoFiltrosModal`.
- **5.3 Exports:** nenhum `export default` em `src/`; `Check`/`Check2` → `ChecklistEntradaPage`/`ChecklistDiagnosticoPage` (os arquivos `InitialChecklist.tsx` e `InspectionChecklist.tsx` mantêm o nome).
- **5.4 Prettier:** 6 arquivos com aspas duplas (o plano citava 4).
- **5.5:** nenhum arquivo novo, então nada de `@/`. Utils em `snake_case` não foram tocados.

**Encontrado fora da lista do plano, não renomeado:** `MobileAppointmentCard`, `MobileDailyView`, `MobileWeeklyView`, `MobileMonthlyView`, `MobileDiasTira`, `MobileGradeDia`, `MobileSecao`; `ChangeOwnerModal`, `OwnerPicker`; `StatusBadge` (Agendamentos, Clientes, Veículos); `InitialChecklist`, `InspectionChecklist`; `ResetPasswordScreen`, `AuthScreen`, `AuthShell`; `LearningCenterModal`; `DesktopTopBar` (caixa diferente de `AppTopbar`).

**Também visto, não mexido:** `frontend/tsconfig.tsbuildinfo` está versionado e lista arquivos que não existem mais.

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 52 avisos, mesmo total de `main`), `npm run knip`, `npm run build`; os 6 arquivos formatados geram JavaScript minificado igual ao de `main` (com `AppTopBar` → `AppTopbar`); CSS do `dist/` com o mesmo conteúdo.
**NÃO validado:** navegador (nenhuma tela aberta, inclusive o carregamento sob demanda das telas renomeadas), backend real.

## Formatos de data em `utils/formato.ts` (2026-12-15, branch `refactor/formato-datas`)

Decisões 1 e 6 da Fase 2: todos os formatos de data e hora em um lugar, sem mudar a saída.

- **Movidos para `utils/formato.ts`** (corpo copiado sem alteração, só o nome mudou quando havia choque): `dataBR`, `formatarDataBR` (Estoque), `formatarDataOS` (Veículos), `formatarEntrada` (Ordens), `formatarQuando` (fotos), `dataPorExtenso` (Visão Geral). Renomeados ao mover: `dataCurta` da Reserva → `formatarInstanteCurto`; `dataCurta` da Visão Geral mobile → `dataPorExtensoCurta`; `formatarAte` → `formatarDiaMesHora`.
- **Unificados:** `formatDate` (Veículos) e `formatDateLong` (Clientes) → `formatarDataExtensa`; `dataHora` copiada em `EtapaAndamento` e `EtapaResumo` → `formatarDataHora`; `quando` do `LinkCliente` → `formatarDiaMesHora(iso) || dataBR(iso)`; `formatDate` de `OrdensPage` → `formatarDiaOuHoje`.
- **`dataCurta` de Agendamentos** (`14/12/2026`) saiu: os dois usos chamam `formatarData(iso, 'completa')`.
- **`dataBR` local de `OrdensPage`** (`split/reverse/join`) saiu: usa o `dataBR` comum. Para data sem horário a saída é igual; só difere para texto fora do padrão.

**Não movido, por ser específico da tela:** rótulos de semana/mês da Agenda (`utils/agenda.ts`, `agendamentosComum.ts`), `formatarIntervalo`/`formatarMes` de Relatórios, rótulos do gráfico do Financeiro, e a data com dia da semana escrita direto em `OrdensPage`.
**Ainda duplicado:** `formatarDataBR` (Estoque) e `dataBR` fazem quase o mesmo; só diferem em texto fora do padrão ISO (a primeira converte pelo relógio do navegador). Juntar muda saída nesse caso raro, então deixei para você decidir.

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 52 avisos, igual à `main`), `npm run knip`, `npm run build`. Script comparando as funções antigas com as novas em 8 entradas (datas, instantes com fuso, vazio, texto inválido) com `TZ=America/Sao_Paulo`: saídas iguais.
**NÃO validado:** navegador (Agendamentos, Reserva, Veículos, Clientes, Orçamento, Execução, Fechamento e Alertas não foram abertos).

## Blocos mortos da Visão Geral e divisão de `ui.tsx` / `Primitives.tsx` (2026-12-15, branch `refactor/blocos-mortos-ui`)

Decisão 4 (opção A) da Fase 2. Sem mudança de visual nem de comportamento: o que sai nunca era desenhado.

- **Removido de `pages/Dashboard.tsx`:** KPIs, gráfico, Top serviços, Resumo financeiro, Ordens recentes, Alertas e Acessos rápidos antigos (a tela só devolve `VisaoGeralDesktop`/`VisaoGeralMobile`), mais estado, `useMemo` e imports que só eles usavam.
- **Removido por ficar sem uso:** `KpiCard`, `MetaCard`, `ProgressBar`, `HeatmapRow` (`Primitives.tsx`), `FaturamentoChart.tsx`, `utils/visao_geral.ts`, `SVC_ICON`, `HEAT_DAYS_*`, `BRL_COMPACTO`/`formatBRLCompacto`, o tipo `FaturamentoDia` e as regras de CSS `.visao-geral__kpi(s)`, `.visao-geral__link`, `.dashboard-card__header(-title)`, `.dashboard-heatmap-row*`, `.dashboard-progress-bar*`, `.dashboard-orders-empty`.
- **Dividido:** `features/Dashboard/Primitives.tsx` → `components/Card.tsx` e `components/Skeleton.tsx`. `components/ui.tsx` → `hooks/useResponsive.ts`, `components/Lightbox.tsx`, `components/PhotoGrid.tsx`, `components/estilos_botao.ts` (estilos antigos de botão) e `features/Checklist/Diagnostico/SectionIcon.tsx`. Código copiado sem alteração; só mudaram os imports.
- `eslint-suppressions.json`: `Primitives.tsx` saiu e `pages/Dashboard.tsx` foi de 8 para 1 botão cru.

**Não mexido:** `KpiCards.tsx` e `ContasWidget.tsx` (continuam só como fonte de tipos), `utils/dashboard.ts` (`formatBRL` fica para o PR da moeda).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 44 avisos; eram 52), `npm run knip`, `npm run build`.
**NÃO validado:** navegador (Visão Geral desktop e mobile, Estoque, Veículos, checklists e o Lightbox de fotos não foram abertos).

## Quilometragem padrão: `formatKmComUnidade` (2026-12-15, branch `refactor/formato-km`)

Decisão 2 (opção A) da Fase 2: um só formato de km para exibir, em `utils/formato.ts`: `6334343` → `6.334.343 km`. Aceita número ou texto (só os dígitos contam); vazio ou sem número devolve `""` (quem quer traço escreve `|| '—'`).

- **Removidos:** `formatKm` de `utils/veiculos_utils.ts` e `kmParaExibir` de `utils/fechamento_os.ts`.
- **Passaram a usar o padrão:** Veículos (lista desktop/mobile e detalhes), detalhes do Cliente, Ordens (detalhes), cabeçalho da OS, Fechamento (entrega e resumo), a mensagem de "km a mais que na entrada" e o PDF do checklist.
- **A saída muda em dois lugares:** o detalhe da OS em Ordens e o PDF do checklist mostravam só `87.450` e agora mostram `87.450 km`. Nos demais a saída é a mesma.
- **Não mexido:** `formatKm` de `components/inputs/masks.ts` (máscara do campo de km, com limite de 7 dígitos), usado só pelo `Input`. Continua com o nome antigo, que agora não colide com mais nada.

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 44 avisos, igual à `main`), `npm run knip`, `npm run build`; função testada com número, texto com e sem pontos, 0, vazio, `null`, `undefined`, `NaN` e texto sem dígitos.
**NÃO validado:** navegador e geração do PDF (nenhuma tela aberta).

## Moeda em `utils/formato.ts`, parte 1: mover (2026-12-15, branch `refactor/formato-moeda-mover`)

Decisão 3 (opção A) da Fase 2, primeira metade: só mover, sem mudar a saída. A padronização para `-R$` vem em outro PR.

- **`formatBRL`** saiu de `utils/dashboard.ts` (arquivo apagado) e é importado de `utils/formato.ts` nos 47 arquivos que o usavam.
- **`formatPreco`** saiu de `utils/servicos_utils.ts` (arquivo apagado: só tinha essa função).
- **Renomeados ao mover:** `formatarMeta` (Visão Geral desktop) → `formatBRLMeta`; `reais` (Visão Geral mobile) → `formatBRLInteiro`. Mesmo corpo.
- **Não movido:** `brl` de `orcamento_utils.ts` (some no PR seguinte), `reais` do CSV em `financeiro_utils.ts` (formato de planilha, sem milhar), `formatCurrencyBRL` de `masks.ts` (máscara do campo) e os formatadores compactos dos gráficos (`FluxoCaixaBarras`, `relatoriosGraficos`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos; eram 44), `npm run knip`, `npm run build`; as quatro funções comparadas com o corpo antigo em 9 valores (0, negativo, inteiro, centavos, 1e7, `NaN`): saídas iguais.
**NÃO validado:** navegador.

## `Button` com as medidas do Figma (2026-12-15, branch `refactor/button-variantes`)

Primeiro passo da troca dos `<button>` crus (367 em 76 arquivos). Aqui só o `Button` muda; nenhum botão cru foi trocado.

- **Medidas na base (`system.css`):** md 36 · sm 32 · **lg 44 (novo, `size="lg"`)** · raio 6 · rótulo 13/16 peso 600 · gap 8 (6 no sm) · padding 16/12/20. Antes: 40 · 32 · raio 8 · 14px. Modais e Configurações já sobrescreviam para 36/6/13/700; essas cópias saíram (ficaram só as cores de cada tela).
- **Secundário:** borda `--color-border-high` + sombra `--shadow-xs`. **Ícone:** quadrado 36/32/44.
- **Danger:** agora contornado (texto #A50C34, borda #FFC2CF, hover #FFF0F3; escuro com os tons do modal). O sólido continua só no modal de confirmação (`sys-btn--solid`).
- **Desabilitado:** igual em todas as variantes (fundo `--color-surface-high`, texto `--color-subtle`), sem `opacity`.
- **Peso 600 (Figma)**; as cópias antigas usavam 700. `--weight-medium` nunca existiu em `:root`, então o `Button` antigo caía no peso padrão do navegador.

**Diferenças com o Figma que NÃO mexi (decidir depois):** cor da marca fica em `--color-ferrari` (#CC1400; Figma #E01500; `--color-accent-hover` já é #E01500) · fonte fica DM Sans (Figma Inter).

**Fora deste PR (mapeado):** `rc-btn` (comum.css, ~55 usos, 36/6/13/700, é a maioria e já bate com o Figma), `link`, `menu`, `chip`, `segmento` — variantes só depois de decidir o estilo; botões que divergem muito ficam de fora.

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos, igual à main), `npm run knip`, `npm run build`.
**NÃO validado:** navegador. Olhar: telas que usam `Button` fora de modal/Configurações (altura 40→36 no desktop; no celular o `index.css` já força 44), danger agora contornado, desabilitados em cinza.
## `dataBR` e `formatarDataBR` viram uma só (2026-12-15, branch `refactor/formato-data-br`)

- Sobra só **`dataBR`** em `utils/formato.ts`. Ela ficou com o corpo de `formatarDataBR` (ISO lido como escrito, sem fuso; fora do ISO, converte pelo navegador; vazio se inválido) e aceita `undefined`.
- `ProdutoDetalheModal` (Estoque), único uso de `formatarDataBR`, passa a chamar `dataBR`.
- **Saída:** igual para datas ISO. Muda só para texto fora do ISO (ex.: `2026-1-5`), que antes dava resultado diferente conforme a função; nenhum chamador conhecido passa isso.

## Moeda em `utils/formato.ts`, parte 2: padronizar `-R$` (2026-12-15, branch `refactor/formato-moeda-padrao`)

Decisão 3 (opção A) da Fase 2, segunda metade: um só formato de moeda no sistema.

- **`formatBRL`** passa a usar `style: 'currency'`: `R$ 1.234,50` e, para negativos, `-R$ 1.234,50` (antes `R$ -1.234,50`). O espaço depois do "R$" agora é não separável (U+00A0), então o valor não quebra linha no meio.
- **`brl`** de `orcamento_utils.ts` removido (já era esse formato); usa `formatBRL`.
- **`formatPreco`** removido; Serviços (desktop e mobile) usam `formatBRL(s.preco)` no lugar de `R$ {formatPreco(...)}`.
- **`EstoqueLinha`** tira o "R$" com `/R\$\s*/` (sem `^`), para também funcionar com negativo.
- `formatBRLMeta` e `formatBRLInteiro` ficam como variantes (sem centavos); já eram `style: 'currency'`.

**Muda na tela:** só valores negativos e o espaço não separável. Positivos têm o mesmo aspecto.
**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos, igual à main), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Botões de ação de Agendamentos viram `Button` (2026-12-15, branch `refactor/button-agendamentos`)

Primeira área da troca dos `<button>` crus. Trocados os 10 botões de ação (`rc-btn ag-btn…` no desktop e `agm-btn…` no mobile) por `Button`: Agendar, Hoje, setas anterior/próximo, Limpar, Filtros, Limpar filtros, paginação, Mostrar mais, "Agendar neste dia"/"Novo agendamento". Desktop em md/sm, mobile em `lg` (44).

- Saíram do CSS: `.ag-btn--primario/secundario/fantasma`, `.agm-btn`, `.agm-btn--primario/secundario`. Ficaram `.ag-btn--icone` (agora 36 de largura, era 40), `.ag-btn__contador`, `.agm-btn--bloco`. O anel de foco da tela passou a valer para `.sys-btn`.
- **Muda na tela:** o primário "Agendar" passa de #E01500 (variável da tela) para a cor da marca do código (#CC1400, decisão do saJ); rótulo 700→600; setas do desktop 40→36; no mobile o secundário reage a `:hover` em vez de só `:active`.
- **Ficaram crus (a definir):** `ag-pilula`, `agm-pilula`, `ag-segmentado__item`, `agm-segmentado__item`, `ag-opcao`, `na-cal__nav`, `na-dia`, `na-slot`, `agm-acao`, `agm-filtros-btn`, `agm-nav-btn`, `agm-grupo__cab`, e as células de agenda (`ag-evento`, `ag-mes__*`, `agm-evento`, `agm-mes__dia`, dias da tira/grade).
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`): -10 botões crus.

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador (conferir o desktop e o mobile de Agendamentos, o botão desabilitado de paginação e o contador do "Filtros").

## Botões de ação de Clientes viram `Button` (2026-12-15, branch `refactor/button-clientes`)

Troca dos botões de ação crus (7) por `Button`, com a cor da marca e a fonte do código (#CC1400, DM Sans). Desktop em md/sm; botões de mobile em `lg`.

- Saíram do CSS as classes de botão que ficaram sem uso: `.cl-btn--primario`, `.cl-btn--secundario`; o anel de foco da tela passou a valer para `.sys-btn`.
- **Muda na tela:** o primário passa a usar a cor da marca do código (#CC1400; a variável da tela era #E01500), rótulo 700→600, o secundário/fantasma seguem o `Button`.
- Pílulas, chips, itens de menu, ícones e demais botões da tela ficaram crus (a definir).
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Botões de ação de Veículos viram `Button` (2026-12-15, branch `refactor/button-veiculos`)

Troca dos botões de ação crus (7) por `Button`, com a cor da marca e a fonte do código (#CC1400, DM Sans). Desktop em md/sm; botões de mobile em `lg`.

- Saíram do CSS as classes de botão que ficaram sem uso: `.ve-btn--primario`, `.ve-btn--secundario`; o anel de foco da tela passou a valer para `.sys-btn`.
- **Muda na tela:** o primário passa a usar a cor da marca do código (#CC1400; a variável da tela era #E01500), rótulo 700→600, o secundário/fantasma seguem o `Button`.
- Pílulas, chips, itens de menu, ícones e demais botões da tela ficaram crus (a definir).
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Botões de ação de Financeiro viram `Button` (2026-12-15, branch `refactor/button-financeiro`)

Troca dos botões de ação crus (12) por `Button`, com a cor da marca e a fonte do código (#CC1400, DM Sans). Desktop em md/sm; botões de mobile em `lg`.

- Saíram do CSS as classes de botão que ficaram sem uso: `.fin-btn--ghost`, `.fin-btn--primario`, `.fin-btn--secundario`; o anel de foco da tela passou a valer para `.sys-btn`.
- **Muda na tela:** o primário passa a usar a cor da marca do código (#CC1400; a variável da tela era #E01500), rótulo 700→600, o secundário/fantasma seguem o `Button`.
- Pílulas, chips, itens de menu, ícones e demais botões da tela ficaram crus (a definir).
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Botões de ação de Estoque viram `Button` (2026-12-15, branch `refactor/button-estoque`)

Troca dos botões de ação crus (11) por `Button`, com a cor da marca e a fonte do código (#CC1400, DM Sans). Desktop em md/sm; botões de mobile em `lg`.

- Saíram do CSS as classes de botão que ficaram sem uso: `.es-btn--primario`, `.es-btn--secundario`, `.esm-btn`, `.esm-btn--primario`; o anel de foco da tela passou a valer para `.sys-btn`.
- **Muda na tela:** o primário passa a usar a cor da marca do código (#CC1400; a variável da tela era #E01500), rótulo 700→600, o secundário/fantasma seguem o `Button`.
- Pílulas, chips, itens de menu, ícones e demais botões da tela ficaram crus (a definir).
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Botões de ação de Serviços viram `Button` (2026-12-15, branch `refactor/button-servicos`)

Troca dos botões de ação crus (6) por `Button`, com a cor da marca e a fonte do código (#CC1400, DM Sans). Desktop em md/sm; botões de mobile em `lg`.

- Saíram do CSS as classes de botão que ficaram sem uso: `.sv-btn--primario`, `.sv-btn--secundario`; o anel de foco da tela passou a valer para `.sys-btn`.
- **Muda na tela:** o primário passa a usar a cor da marca do código (#CC1400; a variável da tela era #E01500), rótulo 700→600, o secundário/fantasma seguem o `Button`.
- Pílulas, chips, itens de menu, ícones e demais botões da tela ficaram crus (a definir).
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Botões de ação de Ordens viram `Button` (2026-12-15, branch `refactor/button-ordens`)

Troca dos botões de ação crus (5) por `Button`, com a cor da marca e a fonte do código (#CC1400, DM Sans). Desktop em md/sm; botões de mobile em `lg`.

- Saíram do CSS as classes de botão que ficaram sem uso: `.os-btn--primario`, `.os-btn--secundario`; o anel de foco da tela passou a valer para `.sys-btn`.
- **Muda na tela:** o primário passa a usar a cor da marca do código (#CC1400; a variável da tela era #E01500), rótulo 700→600, o secundário/fantasma seguem o `Button`.
- Pílulas, chips, itens de menu, ícones e demais botões da tela ficaram crus (a definir).
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Botões de ação de Visão Geral viram `Button` (2026-12-15, branch `refactor/button-visao-geral`)

Troca dos botões de ação crus (3) por `Button`, com a cor da marca e a fonte do código (#CC1400, DM Sans). Desktop em md/sm; botões de mobile em `lg`.

- Saíram do CSS as classes de botão que ficaram sem uso: `.vg-btn`, `.vg-btn--primario`, `.vg-btn--secundario`, `.vg-btn--sm`; o anel de foco da tela passou a valer para `.sys-btn`.
- **Muda na tela:** o primário passa a usar a cor da marca do código (#CC1400; a variável da tela era #E01500), rótulo 700→600, o secundário/fantasma seguem o `Button`.
- Pílulas, chips, itens de menu, ícones e demais botões da tela ficaram crus (a definir).
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Botões de ação de Atendimento viram `Button` (2026-12-15, branch `refactor/button-atendimento`)

Troca dos botões de ação crus (5) por `Button`, com a cor da marca e a fonte do código (#CC1400, DM Sans). Desktop em md/sm; botões de mobile em `lg`.

- Saíram do CSS as classes de botão que ficaram sem uso: `.at-btn`; o anel de foco da tela passou a valer para `.sys-btn`.
- **Muda na tela:** o primário passa a usar a cor da marca do código (#CC1400; a variável da tela era #E01500), rótulo 700→600, o secundário/fantasma seguem o `Button`.
- Pílulas, chips, itens de menu, ícones e demais botões da tela ficaram crus (a definir).
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Botões de ação de Alertas viram `Button` (2026-12-15, branch `refactor/button-alertas`)

Troca dos botões de ação crus (6) por `Button`, com a cor da marca e a fonte do código (#CC1400, DM Sans). Desktop em md/sm; botões de mobile em `lg`.

- Saíram do CSS as classes de botão que ficaram sem uso: nenhuma; o anel de foco da tela passou a valer para `.sys-btn`.
- **Muda na tela:** o primário passa a usar a cor da marca do código (#CC1400; a variável da tela era #E01500), rótulo 700→600, o secundário/fantasma seguem o `Button`.
- Pílulas, chips, itens de menu, ícones e demais botões da tela ficaram crus (a definir).
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Remove `.rc-btn` do `comum.css` (2026-12-15, branch `refactor/button-limpa-rc-btn`)

Depois das trocas por área, nenhum arquivo usa mais `rc-btn` nem `rc-btn--sm`; as regras saíram de `styles/comum.css`. Só CSS removido.

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## `Button`: variantes `menu`, `link` e `chip` (2026-12-15, branch `refactor/button-variantes-menu-link-chip`)

PR 1 de uma série (um PR por tela, empilhados). Aqui só o `Button` e o `system.css` ganham as variantes; **nenhum botão foi trocado**, então nada muda na tela.

- **`menu`** (item de menu/popover): largura total, 36 de altura, padding 0 10, gap 8, 14/20 peso 400, texto à esquerda, ícone em `--color-muted`, hover `--color-surface-high`. Estado perigo: prop `danger` (cores do `danger` do Button, claro e escuro). Medida tirada dos 5 menus do desktop (Clientes, Estoque, Ordens, Serviços, Veículos), que eram idênticos.
- **`link`** (texto sem caixa): sem fundo, borda, sombra nem altura mínima, cor da marca, sublinhado no hover. Com `size="lg"` (toque) fica com 44 de altura. A cor e o sublinhado de cada tela continuam por `className`.
- **`chip`** (opção de filtro): prop `selected` (também define `aria-pressed`; marcado = `--color-text` com texto `--color-surface`, que é o par que as telas já usavam em claro e escuro). Duas medidas, as mais comuns de cada contexto: **desktop 30 · raio 6 · padding 0 10 · 13/16 · peso 500** e **mobile (`size="lg"`) 36 · raio 18 · padding 0 14 · 14/18**. Contadores dentro do chip (`*__qtd`) acompanham a cor do chip marcado.
- **Classes auxiliares** (por `className`): `sys-btn--removivel` (filtro ativo tracejado, com "×"), `sys-btn--pagina` ("Mostrar mais" em largura de cartão no mobile, com secondary + lg) e `sys-btn--fixo` (`flex: none` numa faixa rolável). O chip `lg` também já vem com `flex: none`.
- **Desabilitado:** `menu` e `link` apagam só o texto (sem caixa cinza, que ficaria estranha numa lista); as demais variantes seguem o cinza de sempre.
- `components/README.md` atualizado.

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos, igual à `main`), `npm run knip`, `npm run build`.
**NÃO validado:** navegador (nada usa as variantes ainda).

## Chips e filtros de Agendamentos viram `Button` (2026-12-15, branch `refactor/button-chips-agendamentos`)

Primeira tela da troca de itens de menu, links, "ver mais" e chips (variantes `menu`/`link`/`chip` do PR anterior). Só 6 botões desta tela estão nesses grupos.

- **Trocados:** as 3 opções do modal de filtros (`ag-opcao`) e as 2 pílulas de filtro ativo do desktop (`ag-pilula`, agora `chip` + `sys-btn--removivel`); o botão "Filtros" do mobile (`agm-filtros-btn`, agora `secondary` + `lg`, igual à medida de antes: 44).
- Saíram do CSS: `.ag-opcao*`, `.ag-pilula*`, `.agm-filtros-btn*`. Ficaram `.ag-opcao__ponto` e `.agm-filtros-btn__contador`.
- **Muda na tela:** opções do modal de filtros **36 → 30 de altura (−6)**, texto 14/20 → 13/16; "Filtros" do mobile com rótulo 700→600 e sombra xs (era sm); pílulas do desktop iguais (30, raio 6, tracejadas).
- **Ficaram crus:** `agm-pilula` (3; o botão é uma área de toque de 44 com a pílula desenhada dentro, `agm-pilula__visual`), `ag-segmentado__item`/`agm-segmentado__item` (segmentado), `agm-acao`, `agm-nav-btn`, `agm-grupo__cab`, `na-cal__nav`, `na-dia`, `na-slot` e `ag-mes__mais` (célula do calendário).
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador (modal de filtros, pílulas no desktop e o botão Filtros no mobile).

## Menu, chips e filtros de Clientes viram `Button` (2026-12-15, branch `refactor/button-chips-clientes`)

Troca de 12 botões crus de Clientes pelas variantes `menu` e `chip` e pelo `secondary` (PR empilhado na série de Agendamentos).

- **Trocados:** 4 itens do menu da linha (`cl-menu__item`, o de excluir com `danger`); chip e 2 pílulas do desktop (`cl-chip`, `cl-pilula`); chip, 2 pílulas, "Filtros" e "Mostrar mais" do mobile (`clm-chip`, `clm-pilula`, `clm-filtros-btn`, `clm-mais-pag`).
- Saíram do CSS: `.cl-menu__item*`, `.cl-chip`, `.cl-pilula`, `.clm-chip`, `.clm-pilula`, `.clm-filtros-btn`, `.clm-mais-pag` (e o cabeçalho "Chips horizontais"). Os anéis de foco passaram a valer para `.sys-btn`. Ficaram `.cl-chip__qtd` e `.clm-chip__qtd`.
- **Muda na tela:** pílulas do mobile 13 → 14 de fonte (altura igual, 36); "Filtros" e "Mostrar mais" do mobile com rótulo 700→600 (altura igual, 44) e "Filtros" com sombra xs (era sm); item de menu desabilitado agora apaga só o texto (era opacidade 0,45). Alturas e raios dos chips e pílulas: iguais.
- **Ficaram crus:** `clm-acao` (ícone), `clm-mais-btn` e `cl-mais` (ícone "⋯"), `clm-aviso__btn`, `clm-vazio__btn*` (ação com variante própria) e `rc-acoes__btn clm-acoes__btn*` (linhas da folha de ações).
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador (menu da linha, chips, pílulas, Filtros e Mostrar mais).

## Menu, chips e filtros de Veículos viram `Button` (2026-12-15, branch `refactor/button-chips-veiculos`)

Troca de 15 botões crus de Veículos pelas variantes `menu` e `chip` e pelo `secondary` (PR empilhado).

- **Trocados:** 6 itens do menu da linha (`ve-menu__item`, o de excluir com `danger`); chip e 3 pílulas do desktop (`ve-chip`, `ve-pilula`); chip, 2 pílulas, "Filtros" e "Mostrar mais" do mobile (`vem-chip`, `vem-pilula`, `vem-filtros-btn`, `vem-mais-pag`).
- Saíram do CSS: `.ve-menu__item*`, `.ve-chip`, `.ve-pilula`, `.vem-chip`, `.vem-pilula`, `.vem-filtros-btn`, `.vem-mais-pag` (e o cabeçalho "Chips horizontais"). Os anéis de foco passaram a valer para `.sys-btn`. Ficaram `.ve-chip__qtd` e `.vem-chip__qtd`.
- **Muda na tela:** pílulas do mobile 13 → 14 de fonte (altura igual, 36); "Filtros" e "Mostrar mais" do mobile com rótulo 700→600 (altura igual, 44) e "Filtros" com sombra xs (era sm); item de menu desabilitado agora apaga só o texto (era opacidade 0,45). Alturas e raios dos chips e pílulas: iguais.
- **Ficaram crus:** `vem-voltar`, `vem-acao` (ícone), `vem-mais-btn` e `ve-mais` (ícone "⋯"), `vem-aviso__btn`, `vem-vazio__btn*` (ação com variante própria), `rc-acoes__btn vem-acoes__btn*` (folha de ações) e os 4 botões sem classe do `OwnerPicker`.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador (menu da linha, chips, pílulas, Filtros e Mostrar mais).

## Links, chips e filtros de Financeiro viram `Button` (2026-12-15, branch `refactor/button-chips-financeiro`)

Troca de 12 botões crus de Financeiro pelas variantes `link` e `chip` e pelo `secondary` (PR empilhado).

- **Trocados:** chip do modal de filtros e pílula do desktop (`fin-chip`, `fin-pilula`); "Ver mais" das reservas (`fin-link`, `link`); no mobile, 3 chips, 2 pílulas (uma é "Limpar tudo", `finm-pilula--limpar`), "Filtros", `finm-link-btn` ("Exportar", `link` `lg`) e 2 "Mostrar mais" (`finm-mais-pag`).
- Saíram do CSS: `.fin-chip`, `.fin-pilula`, `.finm-chip`, `.finm-pilula`, `.finm-filtros-btn`, `.finm-mais-pag`; `.fin-link`, `.finm-link-btn` e `.finm-pilula--limpar` ficaram só com o que difere da variante (cor, peso, sublinhado). Os anéis de foco passaram a valer para `.sys-btn`.
- **Muda na tela:** pílula de filtro do desktop **28 → 30 de altura (+2)**; pílulas do mobile 13 → 14 de fonte (altura igual, 36); "Filtros" e "Mostrar mais" do mobile com rótulo 700→600 e "Filtros" com sombra xs (era sm); "Exportar" ganha sublinhado no hover e, desabilitado, o texto apaga em vez de opacidade 0,5. Chips: iguais (30 no desktop, 36 no mobile).
- **Ficaram crus:** `finm-aba` (aba), `finm-acao`, `finm-reserva`, `finm-contas-tipo`, `finm-mais-btn` (ícone "⋯"), `finm-aviso__btn`, `finm-vazio__btn`, `rc-acoes__btn finm-acoes__btn*`, `finm-conta__btn`, `finm-conta__corpo` (linha clicável), `finm-sheet__opt*`, `finm-sheet__cancel`, `finm-movimento__desfazer`, `fin-acao*` (ícone) e os botões sem classe de `ContasWidget`, `ContaLinha`, `ContasListaCompleta` e `FiltrosLancamentosModal`.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador (filtros, pílulas, Exportar, Ver mais e Mostrar mais).

## Menu, chips e "Mostrar mais" de Estoque viram `Button` (2026-12-15, branch `refactor/button-chips-estoque`)

Troca de 7 botões crus de Estoque pelas variantes `menu` e `chip` e pelo `secondary` (PR empilhado).

- **Trocados:** 2 itens do menu da linha (`es-menu__item`, o de excluir com `danger`); chip e pílula do desktop (`es-chip`, `es-pilula`); chip, pílula e "Mostrar mais" do mobile (`esm-chip`, `esm-pilula`, `esm-mais`).
- Saíram do CSS: `.es-menu__item*`, `.es-chip`, `.es-pilula`, `.esm-chip`, `.esm-pilula`, `.esm-mais` (e os comentários dessas regras). Os anéis de foco passaram a valer para `.sys-btn`. Ficaram `.es-chip__qtd` e `.esm-chip__qtd`.
- **Muda na tela:** pílula do mobile 13 → 14 de fonte (altura igual, 36); "Mostrar mais" com rótulo 700→600 (altura igual, 44); item de menu desabilitado agora apaga só o texto (era opacidade 0,45). Alturas e raios dos chips e pílulas: iguais.
- **Ficaram crus:** `esm-acao*` (3, ícone/ação; inclui `esm-filtro-btn`, que é só ícone com um ponto), `es-mais` (2, ícone "⋯"), `esm-cartao` (cartão clicável) e `sys-modal__pick` (seleção de item no modal de kit).
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador (menu da linha, chips, pílula e Mostrar mais).

## Menu, chips e filtros de Serviços viram `Button` (2026-12-15, branch `refactor/button-chips-servicos`)

Troca de 9 botões crus de Serviços pelas variantes `menu` e `chip` e pelo `secondary` (PR empilhado).

- **Trocados:** 3 itens do menu da linha (`sv-menu__item`, o de excluir com `danger`); 2 chips do desktop (`sv-chip`, Ativos/Inativos); 2 chips, "Filtros" e "Mostrar mais" do mobile (`svm-chip`, `svm-filtros-btn`, `svm-mais-pag`).
- Saíram do CSS: `.sv-menu__item*`, `.sv-chip`, `.svm-chip`, `.svm-filtros-btn`, `.svm-mais-pag` (e o cabeçalho "Chips"). Os anéis de foco passaram a valer para `.sys-btn`. Ficaram `.sv-chip__qtd` e `.svm-chip__qtd` (se existirem) e `.svm-filtros-btn__contador`.
- **Muda na tela:** chips do mobile **38 → 36 de altura (−2)** e raio 19 → 18 (−1); "Filtros" e "Mostrar mais" do mobile com rótulo 700→600 (altura igual, 44) e "Filtros" com sombra xs (era sm); item de menu desabilitado agora apaga só o texto (era opacidade 0,45). Chips do desktop: iguais (30, raio 6).
- **Ficaram crus:** `svm-voltar` (ícone), `svm-novo-btn` (ação com variante própria), `svm-aviso__fechar`, `svm-situacao-btn`, `svm-mais` e `sv-mais` (ícone "⋯") e `sv-switch` (interruptor).
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador (menu da linha, chips, Filtros e Mostrar mais).

## Menu, chips e "Mostrar mais" de Ordens viram `Button` (2026-12-15, branch `refactor/button-chips-ordens`)

Troca de 6 botões crus de Ordens pelas variantes `menu` e `chip` e pelo `secondary` (PR empilhado).

- **Trocados:** 3 itens do menu da linha (`os-menu__item`, o de excluir com `danger`); chip do desktop (`os-chip`); chip e "Mostrar mais" do mobile (`osm-chip`, `osm-mais`).
- Saíram do CSS: `.os-menu__item*`, `.os-chip`, `.osm-chip`, `.osm-mais` (e o comentário "Chips: uma linha que desliza"). Os anéis de foco passaram a valer para `.sys-btn`.
- **Muda na tela:** "Mostrar mais" do mobile com rótulo 700→600 (altura igual, 44); item de menu desabilitado agora apaga só o texto (era opacidade 0,45). Chips: iguais (30 no desktop, 36 no mobile).
- **Ficaram crus:** `osm-acao` (ícone), `os-mais` (ícone "⋯") e `rc-acoes__btn osm-acoes__btn*` (folha de ações).
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador (menu da linha, chips e Mostrar mais).

## Links e chip de Visão Geral viram `Button` (2026-12-15, branch `refactor/button-chips-visao-geral`)

Troca de 12 botões crus de Visão Geral pelas variantes `link` e `chip` (PR empilhado).

- **Trocados:** 9 `vg-link` do desktop (com os sub-estilos `--mudo`, `--topo` e `--acao`, que seguem por `className`), o chip `vg-chip` e 2 `vgm-link` do mobile (um com `--escuro`).
- Saíram do CSS: `.vg-chip`, `.vg-link:hover` e `.vg-link:disabled`. `.vg-link`, `.vg-link--*`, `.vgm-link` e `.vgm-link--escuro` ficaram só com o que difere da variante (cor, peso, tamanho do texto), com o prefixo `.sys-btn.` para valer sobre o `link`. Ficou `.vg-chip__qtd`.
- **Muda na tela:** chip do desktop **26 → 30 de altura (+4)**; links desabilitados apagam o texto em vez de opacidade 0,5. Links: mesmas cores, pesos e tamanhos (o sublinhado no hover já existia no desktop; no mobile passa a existir).
- **Ficaram crus:** `vgm-kpi`, `vgm-alerta`, `vgm-os` (cartões clicáveis), `vgm-btn-icone` e `vgm-fab` (ícone).
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador (links do desktop e do mobile, chip).

## "Ver mais" de Atendimento vira `Button` (2026-12-15, branch `refactor/button-chips-atendimento`)

Troca de 2 botões crus de Atendimento pela variante `link` (PR empilhado).

- **Trocados:** `at-vermais` (coluna do desktop) e `atm-vermais` (lista do mobile). Os dois eram texto sublinhado sem caixa, então viram `link`; margem, padding, cor `--at-link` e sublinhado seguem por `className` (`.sys-btn.at-vermais`, `.sys-btn.atm-vermais`).
- Nada saiu do CSS (as classes continuam em uso). O anel de foco dessas classes continua como estava.
- **Muda na tela:** o raio passa a 4 no desktop (antes sem raio, só aparece no foco); `atm-vermais` desabilitado não existe. Resto igual.
- **Ficaram crus:** `at-segmentado__item`, `atm-segmentado__item` (segmentado), `atm-voltar` (ícone), `atm-btn*` (ação do cartão, variante própria) e os 2 botões sem classe de `AlertaClientesNaoAvisados` (que fica em Alertas).
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Menu, chips e "Ver mais" de Alertas viram `Button` (2026-12-15, branch `refactor/button-chips-alertas`)

Troca de 5 botões crus de Alertas pelas variantes `menu` e `chip` e pelo `ghost` (PR empilhado).

- **Trocados:** chip do desktop (`al-chip`); 2 itens do popover de adiar/dispensar (`al-popover__item`, o de dispensar com `danger`); chip do mobile (`alm-chip`, `lg`) e "Ver mais/Mostrar menos" do mobile (`alm-mais-btn`, `ghost` + `lg` + `block`).
- Saíram do CSS: `.al-chip`, `.alm-chip`, `.al-popover__item--perigo*` e o hover do item. `.al-popover__item` e `.alm-mais-btn` ficaram só com o que difere da variante (altura 34 e texto 13/18 peso 500 no popover; texto à esquerda e cor na lista), com o prefixo `.sys-btn.`. Ficou `.al-chip__qtd` (se existir).
- **Muda na tela:** chip do mobile **44 → 36 de altura (−8)** e raio 22 → 18 (−4), fonte igual à dos outros chips do mobile (14/18); "Ver mais" do mobile com rótulo 700→600; no popover, o "Dispensar" usa a cor de perigo do `Button` (`#A50C34`, e a do modo escuro) em vez de `--al-crit-icone`. Chip do desktop: igual (30, raio 6).
- **Ficaram crus:** `classes.ghost`/`classes.secondary` de `alertasComum.tsx` (10; o ghost do mobile tem fundo preenchido), `alm-btn alm-btn--secondary`, `alm-voltar`, `alm-atualizar` (3), `alm-cartao__menu-btn`, `alm-escondidos-toggle`, `alm-desfazer__btn`, `al-desfazer__btn`, `al-btn al-btn--icone` e os 2 botões sem classe de `AlertaClientesNaoAvisados`.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador (popover do desktop, chips e Ver mais do mobile).

## Links do checklist de entrada viram `Button` (2026-12-15, branch `refactor/button-links-checklist`)

Troca de 9 botões crus `osf-link` (texto sublinhado sem caixa) pela variante `link` com `size="lg"` (PR empilhado).

- **Trocados:** 1 em `EtapaClienteVeiculo`, 6 em `EtapaFotos` e 2 em `InitialChecklist`.
- `.osf-link` ficou só com o que difere da variante (padding 8, texto 0,875rem na cor do texto, sublinhado sempre), com o prefixo `.sys-btn.`; saiu o `:disabled` (agora o texto apaga em vez de opacidade 0,5). Altura de toque 44: igual.
- **Muda na tela:** desabilitado apaga o texto em vez de opacidade 0,5; raio 4 (só aparece no foco). Resto igual.
- **Ficaram crus:** `osf-opcao*` (3, em `EtapaClienteVeiculo`): são cartões de escolha de cliente/veículo de 52 de altura, com avatar e duas linhas de texto, então não cabem num chip.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador (etapas de cliente/veículo e de fotos do checklist).

## Link do editor de itens do Orçamento vira `Button` (2026-12-15, branch `refactor/button-links-orcamento`)

Troca de 1 botão cru `orc-link` (texto sublinhado sem caixa, em `ItensEditor`) pela variante `link` com `size="lg"` (PR empilhado).

- `.orc-link` ficou só com o que difere da variante (texto 0,8125rem, cor `--color-muted`, sublinhado sempre), com o prefixo `.sys-btn.`. Altura de toque 44 e padding 0 8: iguais.
- **Muda na tela:** raio 4 (só aparece no foco); desabilitado, se existir, apaga o texto.
- **Ficaram crus:** os botões sem classe do Orçamento e do Orçamento público (fora desta tarefa).
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Links de login e redefinição de senha viram `Button` (2026-12-15, branch `refactor/button-links-login`)

Troca de 12 botões crus `auth-link` (texto na cor da marca, sem caixa) pela variante `link` (PR empilhado). `auth-btn`, `auth-pin-key` e `auth-picker-*` **não foram tocados**.

- **Trocados:** 5 em `AuthScreen`, 1 em `ResetPasswordScreen` e 6 em `FuncionarioLoginScreen`.
- `.auth-link` ficou só com o que difere da variante: padding `2px 0` e texto 0,82rem no desktop; no celular (regra que já existia) altura de toque 44, padding `0 6px` e texto 0,92rem. Saiu o `:hover` (a variante já sublinha). As regras `.auth-foot .auth-link` não mudaram.
- **Muda na tela:** desabilitado, se existir, apaga o texto; raio 4 (só aparece no foco). Cor da marca, peso 600 e tamanhos: iguais.
- **Ficaram crus:** `auth-btn`, `auth-pin-key`, `auth-picker-*` (login e PIN, por decisão sua).
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador (login do dono, login da equipe e redefinição de senha, no desktop e a 390 px).

## Linhas da página "Mais" viram `Button` (2026-12-15, branch `refactor/button-menu-mais`)

Troca do botão cru `mais-item` (linha de acesso da página Mais, mobile) pela variante `menu` (PR empilhado, o último da série).

- `<button className="mais-item mais-item--perigo">` vira `<Button variant="menu" danger className="mais-item">`.
- `.mais-item` ficou só com o que difere do `menu` (linha de 52, padding, borda superior, sem raio, texto 15/22, fundo só ao pressionar e, com mouse, no hover), com o prefixo `.sys-btn.`. Saiu `.mais-item--perigo`: o perigo usa `.is-danger` com a cor `--mais-perigo` de sempre.
- **Muda na tela:** nada de visível previsto (o hover do `menu` foi neutralizado no toque, como era). Desabilitado não existe nesta lista.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador (página Mais a 390 px: linha comum, linha de perigo, pressionar e foco).

## Componente `Segmentado` e seu primeiro uso, no Atendimento (2026-12-16, branch `refactor/segmentado-componente`)

Novo `components/system/Segmentado.tsx` (CSS em `system.css`, documentado em `components/README.md`): grupo de botões em que só um fica ativo.

- **Acessível:** `mode="radio"` (padrão, `radiogroup`/`radio`/`aria-checked`) ou `mode="tabs"` (`tablist`/`tab`/`aria-selected`, com `id` e `controls` por opção). Tabindex móvel; setas, Home e End movem a seleção e o foco, pulando opções desabilitadas.
- **Medidas:** altura 36 no desktop (`md`) e 44 no celular (`size="lg"`), raio 6; `block` ocupa a largura toda.
- **Usado em:** Atendimento desktop e mobile ("Todos" / "Só os meus"). Saíram `.at-segmentado*` e `.atm-segmentado*`.
- **Muda na tela:** desktop 34 → 36; celular 34 → 44; largura mínima do item 88 → 72; opção selecionada passa de peso 500 para 600.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador (Atendimento a 1280 e a 390 px, troca por clique e por setas, foco).

## Seletor Dia/Semana/Mês da Agenda vira `Segmentado` (2026-12-16, branch `refactor/segmentado-agendamentos`)

Troca do seletor de visão da Agenda (desktop e mobile) pelo componente `Segmentado` (PR empilhado sobre o do componente).

- Saíram `.ag-segmentado*` e `.agm-segmentado*`. No celular ficou `.sys-seg.agm-segmentado` só com a margem `0 16px 12px` e `width: auto`.
- **Muda na tela:** desktop 34 → 36; celular continua 44; opção selecionada passa de peso 500 para 600.

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador (Agenda a 1280 e a 390 px, troca de visão por clique e por setas).

## Abas do Financeiro mobile viram `Segmentado` (2026-12-16, branch `refactor/segmentado-financeiro`)

Troca das abas `finm-aba` (Lançamentos · Contas · Gráficos) por `Segmentado mode="tabs" size="lg" block` (PR empilhado). Mantidos `id` das abas e `aria-controls` dos painéis; os contadores `finm-aba__qtd` seguem como parte do rótulo.

- Saíram `.finm-abas` (barra) e `.finm-aba`; `.sys-seg.finm-abas` só dá margem `12px 16px` e `width: auto`.
- **Muda na tela:** a barra com sublinhado (48 de altura, de ponta a ponta) vira pílula segmentada de 44 com margem lateral de 16; a aba ativa passa de sublinhado a fundo claro com sombra.
- O contador `finm-aba__qtd` ganhou `margin-left: 6px` no lugar do `gap`.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`): saiu o `<button>` cru das abas.

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador (Financeiro a 390 px: troca de aba, setas, contador de alerta).

## Componente `IconButton` e seu primeiro uso, o botão Voltar do mobile (2026-12-17, branch `refactor/icon-button-voltar`)

Novo `components/system/IconButton.tsx` (CSS em `system.css`, documentado em `components/README.md`): quadrado só com ícone.

- **Props:** `aria-label` obrigatório (o tipo exige), `icon`, `size` (`sm` 32 · `md` 36, padrão · `lg` 44), `variant` (`ghost` sem fundo, padrão · `bordered` com borda e sombra leve). Raio 6; ícone 20 (22 no `lg`); fundo `--color-surface-high` ao pressionar e, com mouse, no hover; foco com contorno azul. Cor, quando a tela precisa, vai em `className`.
- **Tamanho padrão:** `md` (36) no desktop; no celular cada tela passa `size="lg"` (44), que é a medida da maioria dos botões atuais.
- **Usado em:** Voltar de AlertasMobile, AtendimentoMobile, ServicosMobile e VeiculosMobile. Saíram `.alm-voltar`, `.atm-voltar`, `.svm-voltar` e `.vem-voltar`.
- **Muda na tela:** 44 × 44 igual; o raio passa de 0 para 6 (só aparece ao pressionar); o ícone passa a ter 22 de lado; o contorno de foco passa a ser o do `IconButton`.
- **Aviso:** a variante `icon` do `Button` (quadrado 36 com borda) é o `IconButton bordered`. Só `FuncionariosCard` a usa. Proposta: unificar depois, trocando esse uso por `IconButton variant="bordered"` e apagando `sys-btn--icon` (inclui a regra `.cfg-page .sys-btn--icon`). Não mexi.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador (o Voltar das 4 telas a 390 px: tamanho, toque e foco).

## Ação da barra da Agenda mobile vira IconButton (2026-12-17, branch `refactor/icon-agendamentos`)

Troca do botão cru `agm-acao` (novo agendamento) por `IconButton size="lg"` (PR empilhado). Saiu `.agm-acao`.

- **Muda na tela:** 44 × 44 e ícone 22 iguais; pressionar mantém o fundo; foco passa a ser o do `IconButton`.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Ação da barra de Clientes mobile vira IconButton (2026-12-17, branch `refactor/icon-clientes`)

Troca do botão cru `clm-acao` (cadastrar cliente) por `IconButton size="lg"` (PR empilhado). Saiu `.clm-acao`.

- **Muda na tela:** 44 × 44 e ícone 22 iguais; foco passa a ser o do `IconButton`.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Ação da barra de Ordens mobile vira IconButton (2026-12-17, branch `refactor/icon-ordens`)

Troca do botão cru `osm-acao` (buscar ordens) por `IconButton size="lg"` (PR empilhado). Saiu `.osm-acao`.

- **Muda na tela:** 44 × 44 e ícone 22 iguais; o raio passa de 0 para 6 (só aparece ao pressionar); foco passa a ser o do `IconButton`.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Ação da barra de Veículos mobile vira IconButton (2026-12-17, branch `refactor/icon-veiculos`)

Troca do botão cru `vem-acao` (cadastrar veículo) por `IconButton size="lg"` (PR empilhado). Saiu `.vem-acao`.

- **Muda na tela:** 44 × 44 e ícone 22 iguais; foco passa a ser o do `IconButton`.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Ações do Financeiro (mobile e desktop) viram IconButton (2026-12-17, branch `refactor/icon-financeiro`)

Troca de `finm-acao` (novo lançamento, mobile) por `IconButton size="lg"` e das três `fin-acao` da linha de lançamento (marcar como pago, editar, cancelar; desktop) por `IconButton size="sm"` (PR empilhado). Saiu `.finm-acao`; `.fin-acao` ficou só com cor, opacidade (aparece no hover da linha) e as cores de hover, com o prefixo `.sys-icon-btn.`.

- **Muda na tela:** mobile igual (44, ícone 22); desktop 28 → 32 de lado, ícone 20, raio 6 igual; foco passa a ser o do `IconButton`.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Ações da barra de Estoque mobile viram IconButton (2026-12-17, branch `refactor/icon-estoque`)

Troca dos três botões crus `esm-acao` (novo kit, novo produto e filtros) por `IconButton size="lg"` (PR empilhado): kit e filtros `bordered`, novo produto transparente. `.esm-filtro-btn` ficou só com `position: relative` (o ponto de filtro ativo). Saíram `.esm-acao`, `--borda` e `--primaria`. O botão de filtros leva o ponto e `aria-haspopup`; `disabled` nos kits mantido.

- **Muda na tela:** 44 × 44 igual; ícone 20 → 22; borda `--esm-borda-forte` passa a `--color-border-high` (mesmo tom no claro); desabilitado segue a 45% de opacidade.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Menu "⋯" dos cartões de Alertas vira IconButton (2026-12-17, branch `refactor/icon-alertas`)

Troca dos botões crus `alm-cartao__menu-btn` (mobile, 44) e `al-btn al-btn--icone` (desktop, 32) por `IconButton` (PR empilhado). Cor (`--alm-mudo` / `--al-mudo`), margem negativa e tamanho do ícone (18 e 16) ficaram em `className`, com o prefixo `.sys-icon-btn.`. `al-btn` e `alm-btn` seguem em uso por outros botões (PR do ghost).

- **Muda na tela:** mobile e desktop com o mesmo tamanho, ícone e cor; hover do desktop só troca a cor do ícone (o fundo vem do `IconButton`); foco passa a ser o do `IconButton`.
- **Ficaram crus (têm texto):** `alm-atualizar` (Atualizar, Tentar de novo, Fechar) e `alm-escondidos-toggle`; vão para o PR de botões de ação.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Botões de ícone do cabeçalho e gaveta da OS e do Orçamento viram IconButton (2026-12-17, branch `refactor/icon-os-icbtn`)

Troca de quatro botões crus `osf-icbtn` por `IconButton size="lg" variant="bordered"` (PR empilhado): histórico e "Mais ações" em `CabecalhoOS`, fechar em `GavetaOS` e remover item em `ItensEditor` (com `orc-item__rm` para a margem). Saiu `.osf-icbtn`; só `ItensEditor` estava na lista, mas as outras três usavam a mesma classe e a regra não podia ficar órfã.

- **Muda na tela:** 44 × 44 igual; raio 7 → 6; borda `--color-border-md` → `--color-border-high`; ganha a sombra leve do `bordered`; ícone passa a 22.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Observação e remover do Diagnóstico viram IconButton (2026-12-17, branch `refactor/icon-diagnostico`)

Troca de três botões crus `osd-ib` só de ícone por `IconButton size="lg" variant="bordered"` (PR empilhado): observação e remover em `ItemInspecao` e remover linha em `TabelaPecas`. As cores de observação preenchida (aviso) e do hover de remover (crítico) e os 32 de lado na tela larga (`@container osd`) ficaram em `.sys-icon-btn.osd-ib--obs` e `--rm`.

- **Muda na tela:** 44 × 44 (32 na tela larga) iguais; raio 7 → 6; borda `--color-border-md` → `--color-border-high` e sombra leve do `bordered`; foco deixa de ser preto (`--color-text`) e passa ao azul do `IconButton`.
- **Ficou cru:** `osd-ib` "Trocar" (tem texto e estado ligado/desligado); fica para quando houver variante de alternar.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Setas de navegação da Agenda viram IconButton (2026-12-17, branch `refactor/icon-agenda-nav`)

Troca dos botões crus `na-cal__nav` (mês anterior e próximo, no calendário do modal de agendamento) por `IconButton variant="bordered"` e das duas setas `agm-nav-btn` de `MobileSecao` por `IconButton size="lg"` (PR empilhado). `.na-cal__nav` ficou só com a cor do ícone e o hover (`.sys-icon-btn.`); saiu `.agm-nav-btn svg`.

- **Muda na tela:** modal: 36 × 36 igual, ícone 20, foco passa do vermelho da marca ao azul do `IconButton`; mobile: 44 × 44 igual, ícone 20 → 22.
- **Ficou cru:** `agm-nav-btn agm-nav-btn--texto` ("Hoje", tem texto; `.agm-nav-btn` segue só para ele).
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Sino de alertas da Visão Geral mobile vira IconButton (2026-12-17, branch `refactor/icon-visao-geral`)

Troca do botão cru `vgm-btn-icone` (sino com contador) por `IconButton size="lg"` (PR empilhado). `.vgm-btn-icone` ficou só com `position: relative` (o contador `vgm-badge` é absoluto); a regra comum com o botão do olho de privacidade foi desfeita.

- **Muda na tela:** 44 × 44 igual; o contador pode andar 1 px (o `IconButton` tem borda transparente de 1 px); raio 0 → 6 (só aparece ao pressionar); foco passa a ser o do `IconButton`.
- **Ficaram crus, por decisão da lista:** o FAB `vgm-fab` (botão flutuante com cor de marca e sombra) e `vg-link` da `VisaoGeralDesktop` (link com texto).
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Botões de aviso e de estado vazio de Clientes mobile viram Button (2026-12-17, branch `refactor/acao-clientes`)

Troca de `clm-aviso__btn` (Tentar novamente) por `Button secondary lg` e dos dois `clm-vazio__btn` (Limpar filtros, `secondary lg`; Cadastrar cliente, `primary lg`) (PR empilhado). `.clm-vazio__btn` ficou só com `margin-top: 8px`. Saíram `.clm-aviso__btn` e `.clm-vazio__btn--primario`.

- **Muda na tela:** o botão do aviso deixa de ter a cor do aviso e fica como `Button` secundário de 44 (era 36, 12/700); no estado vazio, 13/700 → 13/600 e raio 6 igual; o primário usa a cor da marca do `Button`.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Botões de aviso e de estado vazio do Financeiro mobile viram Button (2026-12-17, branch `refactor/acao-financeiro`)

Troca de `finm-aviso__btn` (Tentar de novo) e dos dois `finm-vazio__btn` (Limpar filtros em Lançamentos e em Contas) por `Button secondary lg` (PR empilhado). `.finm-vazio__btn` ficou só com `margin-top: 8px`; saiu `.finm-aviso__btn`.

- **Muda na tela:** botão do aviso deixa de ter a cor do aviso e fica com 44 (era 36, 12/700); estado vazio: 13/700 → 13/600.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Botões de aviso e de estado vazio de Veículos mobile viram Button (2026-12-17, branch `refactor/acao-veiculos`)

Troca de `vem-aviso__btn` (Tentar novamente) por `Button secondary lg` e dos dois `vem-vazio__btn` (Limpar filtros, `secondary lg`; Cadastrar veículo, `primary lg`) (PR empilhado). `.vem-vazio__btn` ficou só com `margin-top: 8px`. Saíram `.vem-aviso__btn` e `.vem-vazio__btn--primario`.

- **Muda na tela:** botão do aviso deixa de ter a cor do aviso e fica com 44 (era 36, 12/700); estado vazio 13/700 → 13/600; o primário usa a cor da marca do `Button`.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Novo serviço e fechar aviso de Serviços mobile viram IconButton e Button (2026-12-17, branch `refactor/acao-servicos`)

`svm-novo-btn` ("Novo serviço") passa a `IconButton size="lg"` e `svm-aviso__fechar` (Fechar, no aviso de erro de ação) a `Button ghost lg` (PR empilhado). Saíram as duas classes.

- **Muda na tela:** novo: 44 × 44 e ícone 22 iguais; fechar: perde a borda cor de crítico, fica com 44 (era 36) e 13/600 (era 12/700), texto na cor do aviso herdada do `ghost` (cor de texto padrão).
- **Atenção (divergência da lista):** `svm-novo-btn` não é um botão primário com texto "Novo": é um ícone "+" transparente com `aria-label`; por isso virou `IconButton`, não `Button primary`. `svm-aviso__fechar` tem texto "Fechar", não é um ícone.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Desfazer do aviso de Alertas vira Button link (2026-12-17, branch `refactor/acao-alertas-desfazer`)

Troca dos botões crus `al-desfazer__btn` (desktop) e `alm-desfazer__btn` (mobile) por `Button variant="link"` (PR empilhado; `size="lg"` no mobile). Os dois ficaram só com cor herdada do aviso escuro (`color: inherit`), sublinhado e padding, com o prefixo `.sys-btn.`.

- **Muda na tela:** texto continua sublinhado e na cor do aviso; no mobile a altura de toque segue 44; foco passa a ser o do `Button`; fonte 13/700 → 13/600.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Tentar novamente de Relatórios vira Button (sem condicional) (2026-12-17, branch `refactor/acao-relatorios`)

O botão "Tentar novamente" de `RelatoriosVista`, que escolhia a classe por `mobile ? 'rel-aviso__btn' : 'rel-btn rel-btn--secundario rel-btn--sm'`, vira um único `Button` secundário, `size={mobile ? 'lg' : 'sm'}` (PR empilhado). Saíram `.rel-aviso__btn` e, por ficar sem uso, `.rel-btn--sm`; `.rel-btn` e `.rel-btn--secundario` seguem no cabeçalho.

- **Muda na tela:** desktop 32 igual; mobile 44 igual, 13/700 → 13/600, perde a cor do aviso.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Botões de ação dos cartões de Alertas viram Button (ghost sem fundo) (2026-12-17, branch `refactor/alertas-ghost`)

`botoesDoAlerta` (`alertasComum.tsx`) deixa de receber o parâmetro `classes` (`{ ghost, secondary }`) e passa a receber `visual: { size, className? }`; dentro usa `<Button variant="ghost">` e `<Button>` (secundário). Desktop passa `{ size: 'sm' }`; mobile, `{ size: 'lg', className: 'alm-btn' }` (`.sys-btn.alm-btn` guarda só `flex: 1 1 0; min-width: 0`). Também viraram `Button`: "Voltar a mostrar" (`alm-btn`) e os três `alm-atualizar` do mobile (Atualizar e Tentar de novo secundários; Fechar do aviso, `ghost`). Saíram `.al-btn*`, `.alm-btn--ghost`, `.alm-btn--secondary` e o miolo de `.alm-atualizar`.

- **Muda na tela:** o ghost do mobile perde o fundo cinza (`--alm-surface-high`) e fica transparente como o do desktop; desktop 32 igual (13/700 → 13/600), mobile 44 igual; desabilitado passa a cinza do `Button` (era opacidade 50–55%); hover do mobile com mouse ganha o fundo do `Button`.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Button variant icon unificado com IconButton bordered (2026-12-17, branch `refactor/icon-unificar`)

Único uso de `Button variant="icon"` (remover funcionário, em `FuncionariosCard`) passa a `IconButton variant="bordered" size="sm"`. Saíram a variante `icon` de `ButtonVariant`, as regras `.sys-btn--icon*` de `system.css` e a menção no README; em `configuracoes.css` as cores da tela agora miram `.sys-icon-btn--bordered`.

- **Muda na tela:** 32 × 32, borda, cores da tela e hover iguais; ícone 20; foco igual (`--cfg-foco`).
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Menu "⋯" das linhas das listas desktop vira IconButton (2026-12-17, branch `refactor/icon-mais-desktop`)

Troca dos botões crus `ve-mais`, `cl-mais`, `os-mais`, `sv-mais` e `es-mais` (Estoque: linha de produto e linha de kit) por `IconButton size="sm"`, mantendo `aria-haspopup`, `aria-expanded`, `data-*-menu-gatilho` e `onKeyDown`. Cada classe ficou só com cor, opacidade (aparece no hover da linha) e hover, com o prefixo `.sys-icon-btn.`.

- **Muda na tela:** 28 × 28 → 32 × 32, ícone 20; hover, opacidade e cores iguais; foco passa a ser o do `IconButton`.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Menu "⋯" das listas mobile e topo de Relatórios viram IconButton e Button (2026-12-17, branch `refactor/icon-mais-mobile`)

Troca de `vem-mais-btn`, `clm-mais-btn`, `finm-mais-btn` e `svm-mais` ("⋯" dos cartões, abrem a gaveta de ações) por `IconButton size="lg"`, mantendo `aria-haspopup` e `onPointerDown`; cada classe ficou só com margem negativa e cor. Em Relatórios, `rel-topo__voltar` vira `IconButton size="lg"` e `rel-topo__filtros` (ícone de calendário + "Filtros"), `Button` secundário com ícone; saiu `.rel-topo__filtros`.

- **Muda na tela:** kebabs 44 × 44 iguais, ícone ao tamanho do `IconButton` (22); Relatórios: voltar igual, Filtros 36 igual, 13/700 → 13/600; foco passa a ser o do sistema.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Componente AcaoDeslize: ações reveladas ao deslizar nas listas mobile (2026-12-17, branch `refactor/botoes-acoes-gaveta`)

Novo `components/system/AcaoDeslize.tsx` (tom `neutro`/`ok`/`perigo`; ícone sobre o rótulo; ocupa a altura da linha; dentro de `.rc-acoes`), no README. Troca os 9 botões crus `rc-acoes__btn` de VeiculosMobile, ClientesMobile, OrdensMobile e FinanceiroMobile (PR empilhado sobre o dos "⋯"). Saíram `.vem/.clm/.osm/.finm-acoes__btn*` e `.rc-acoes__btn svg`.

- **Muda na tela:** visual igual (flex 1, ícone 20 sobre rótulo 12/700); o verde do Financeiro e o vermelho passam a vir do componente (`#EEFBF3/#12673D` e `--btn-erro-*`, mesmos valores); foco passa a ser azul por dentro do tile; desabilitado a 50% como em Ordens.
- **Aviso:** a lista de rótulos de `Financeiro` continua vindo de `acoes` (rótulo e ícone por ação).
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Variante fab do Button; Hoje e "+N agendamentos" viram Button (2026-12-17, branch `refactor/botao-fab-hoje-mais`)

`Button` ganha a variante `fab` (primário elevado, 44; a posição fica na tela) e o botão "Nova OS" da Visão Geral mobile (`vgm-fab`) a usa. "Hoje" (`MobileSecao`) vira `Button ghost lg` e "+N agendamentos" (`AgendaMes`) vira `Button link sm` (PR empilhado). Saíram `.agm-nav-btn*`; `.vgm-fab` e `.ag-mes__mais` ficaram só com posição e cor/tipografia da tela.

- **Muda na tela:** FAB: igual (44, cor da marca, sombra), 13/700 → 13/600 e hover/foco do sistema; Hoje: igual, perde o toque de cinza no pressionar por ser o hover do ghost; +N: cor, 12/700 e sublinhado no hover iguais.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Componente Interruptor (liga/desliga) em Configurações e Serviços (2026-12-17, branch `refactor/interruptor`)

Novo `components/system/Interruptor.tsx` (`role="switch"`; `md` 44 × 26 e `sm` 32 × 18; texto opcional clicável; alvo de toque de 44), no README. Troca os 3 botões crus: `cfg-interruptor` (ReservaCaixaCard; o `Interruptor` antigo de `cfgUi` foi removido), `sv-switch` (ServicosDesktop, `sm`) e `svm-situacao-btn` (ServicosMobile, `sm` com o texto Ativo/Inativo dentro). Saíram `.cfg-interruptor*`, `.sv-switch*`, `.svm-switch*`, `.svm-situacao-rotulo` e os tokens `--sv-switch-off`/`--svm-switch-off`.

- **Muda na tela:** medidas iguais; cor desligado passa a `--color-border-high` e ligado a `--color-text` (mesmos tons do claro); foco azul; desabilitado a 50%; em Configurações a bola ganha a sombra do sistema.
- **Atenção:** em ServicosDesktop o texto Ativo/Inativo continua fora do botão (clicar nele não alterna, como antes).
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Botões das folhas e das contas do Financeiro mobile viram Button (2026-12-17, branch `refactor/botoes-sheet-financeiro`)

Troca de 10 botões crus (PR empilhado): `finm-sheet__opt` (5, em `LancamentoSheet` e `ReservaMobile`) e `finm-sheet__cancel` (2) por `Button secondary lg` (o de cancelar lançamento, `danger`); `finm-movimento__desfazer` por `Button link lg`; `finm-conta__btn` (Receber/Pagar) por `Button secondary lg` com ícone. As classes ficaram só com alinhamento à esquerda, tom verde de "Marcar como pago", fundo cinza do Fechar e posição na grade.

- **Muda na tela:** opções 48 → 44, raio 8 → 6, 14/600 → 13/600; "cancelar lançamento" passa de fundo rosado a `danger` branco com contorno vermelho; Fechar 48 → 44, raio 8 → 6, 14/700 → 13/600; Desfazer e Receber/Pagar iguais (13/700 → 13/600).
- **Ficaram crus:** `finm-reserva` e `finm-contas-tipo` (cartões de resumo clicáveis). `LancamentoSheet` e `ReservaMobile` são folhas feitas à mão; o certo é migrá-las para o `Modal` do sistema, o que muda o visual e pede revisão tela a tela.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Filtros removíveis, status de funcionário e "Cadastrar novo cliente" viram Button (2026-12-17, branch `refactor/botoes-pilulas`)

`agm-pilula` (2 filtros removíveis da Agenda mobile) vira `Button chip lg` com a classe `sys-btn--removivel` que já existia no sistema sem uso; `agm-pilula--limpar` vira `Button ghost lg`; `cfg-pilula` (Ativo/Inativo do funcionário) vira `Button chip` com `selected` e o verde de ativo por `.sys-btn.cfg-pilula.is-selected`; `osf-opcao--novo` (Cadastrar novo cliente) vira `Button block` com ícone (PR empilhado). Saíram `.agm-pilula*`, `.osf-opcao--novo` e o miolo de `.cfg-pilula`.

- **Muda na tela:** pílulas da Agenda: altura 32 (visual) dentro de 44 de toque → chip de 36, tracejado do sistema; Limpar igual; Ativo/Inativo: 28 → 30, raio 999 → 6; Cadastrar novo cliente: tracejado vira `secondary` sólido de 36, largura toda.
- **Ficaram crus:** as três linhas `osf-opcao` de resultado (avatar + dois textos) — são linhas clicáveis.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Componente AreaClicavel: cartões, linhas e células clicáveis (2026-12-17, branch `refactor/area-clicavel`)

Novo `components/system/AreaClicavel.tsx` (`<button type="button">` sem cara de botão, texto à esquerda, foco visível; o reset usa `:where()`, então tudo que a tela definir vence), no README. Troca 21 botões crus de região clicável por ele (PR empilhado): linhas de resultado e foto da OS (`osf-opcao`, `osf-slot__btn`), `finm-reserva`, `finm-contas-tipo`, `finm-conta__corpo`, `vgm-kpi`/`vgm-alerta`/`vgm-os`, `esm-cartao`, eventos e células da Agenda (`ag-evento`, `ag-mes__chip`, `ag-mes__num`, `agm-evento`, dias da grade e da tira, `na-dia`, `na-slot`, `agm-grupo__cab`), `cfg-nav__item` e `sys-modal__pick`. Nenhum CSS de tela foi removido.

- **Muda na tela:** nada deve mudar (as classes de cada tela continuam fazendo o layout); único efeito novo: o contorno de foco padrão passa a ser o azul do sistema quando a tela não define o próprio.
- **Cuidado ao validar:** é a conversão mais mecânica da série e a que mais depende de olho, porque cada tela tem seu reset. Confira foco por teclado e hover nas listas da Agenda, Visão Geral, Estoque mobile e Financeiro mobile.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Botões de Relatórios, contas do Financeiro e aviso do Atendimento viram componentes do sistema (2026-12-17, branch `refactor/botoes-relatorios-financeiro-legado`)

Troca de 12 botões crus (PR empilhado). Relatórios: `rel-btn rel-btn--secundario` (Filtros) e `rel-btn--primario` (Ver item) por `Button`, `rel-destaque__link` por `Button link`, `rel-destaque__moldura` e `rel-destaque__item-btn` por `AreaClicavel`; saíram `.rel-btn*`. Financeiro (componentes antigos com estilo inline): editar e Pago em `ContaLinha` (`IconButton sm` e `Button sm`), Voltar e filtros em `ContasListaCompleta` (`Button link` e `Button chip`), Ver mais em `ContasWidget` (`Button link block`). Atendimento: linhas de `AlertaClientesNaoAvisados` por `AreaClicavel` e Ver mais por `Button` branco.

- **Muda na tela:** Filtros/Ver item de Relatórios com o tamanho e a tipografia do `Button` (13/600); chips de contas 999 → 6 de raio e 30 de altura; Pago e editar 32 de altura, mesmas cores inline; Ver mais de Atendimento passa a 36, 13/600.
- **Atenção:** `ContasWidget` só entrega tipos e não é renderizado em lugar nenhum; ainda assim foi convertido. `ContaLinha`, `ContasListaCompleta` e `AlertaClientesNaoAvisados` seguem com estilo inline (fora do escopo).
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Botões sem classe: Link do cliente, Acesso à equipe, aviso de cadastro e placeholder (2026-12-17, branch `refactor/botoes-sem-classe-1`)

Troca de 11 botões crus sem classe (PR empilhado) que você mandou abrir um a um: 7 em `LinkCliente` (`Button sm`; `primary` onde era `btnAccent`/`btnSolid`, `secondary` onde era `btnGhost`; o estado ocupado agora usa o cinza de desabilitado do `Button`), 2 em `AcessoEquipePage` (`ghost` e `primary`), o × de `CadastroExistente` (`IconButton lg`) e `← Dashboard` do placeholder de `pages/Dashboard.tsx` (`Button primary`).

- **Muda na tela:** botões do Link do cliente 36 de altura (era ~34), raio 6 em vez de 10/8 e peso 600; Acesso à equipe: raio 10 → 6, 36 de altura, peso 700 → 600; o × mantém 44, ganha hover/foco do `IconButton`; `← Dashboard` raio 10 → 6.
- **Ficou cru:** `BotaoPdfOsConcluida` (estilo dinâmico e `aria-disabled` próprio, deixado de propósito).
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Botões sem classe: Orçamento público, OwnerPicker e filtros de Lançamentos (2026-12-17, branch `refactor/botoes-sem-classe-2`)

Troca de 14 botões (PR empilhado). `OrcamentoPublicoPage`: os 7 botões (Tentar de novo, Aprovar, Recusar, Confirmar, Voltar) viram `Button lg block` (`primary`, `secondary`, e `danger` para Confirmar recusa); o estado de envio usa `loading`. `OwnerPicker`: três `btnLink` viram `Button link` e a lista de resultados `AreaClicavel`; saiu a constante `btnLink`. `FiltrosLancamentosModal`: o grupo `.fin-seg` passa a `Segmentado`; saíram as regras `.fin-seg*` do desktop e do mobile.

- **Muda na tela:** Orçamento público: botões 44 de altura, raio 6 (eram ~40 e 10), peso 600, Confirmar recusa passa de preto a vermelho contornado; filtros de Lançamentos: segmentado 28 → 36 de altura com o visual do `Segmentado`; OwnerPicker: links 12 → 13 de fonte.
- **Atenção:** a Orçamento público é a página que o cliente final abre; vale conferir no celular antes de mesclar.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## refactor(frontend): botões do Diagnóstico, versões do orçamento e "Ver OS" mobile (2026-12-17, branch `refactor/botoes-diagnostico-resto`)

osd-st, osd-ib (Trocar), osd-sel, osd-sis (×2) e orc-vers__b viraram AreaClicavel (o estilo continua o da tela); atm-btn "Ver OS" virou Button lg.

- **Muda na tela:** Nada deve mudar visualmente. Conferir o Diagnóstico (escolha de status, Trocar, seletor e menu de sistemas), a lista de versões do orçamento e o "Ver OS" no mobile do Atendimento.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## refactor(frontend): toggle "mostrar escondidos" do Alertas mobile (2026-12-17, branch `refactor/botao-alertas-escondidos`)

alm-escondidos-toggle virou AreaClicavel (estilo mantido).

- **Muda na tela:** Nada deve mudar. Conferir o botão de mostrar/ocultar alertas escondidos no mobile.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## refactor(frontend): sheets do Financeiro no Modal padrão e botão de PDF da OS no Button (2026-12-17, branch `refactor/modal-sheets-financeiro-pdf`)

LancamentoSheet e a folha de ReservaMobile viraram Modal padrão (cabeçalho, destaque de valor, seções, linhas e rodapé com ações); BotaoPdfOsConcluida virou Button (primary/secondary, block, aria-disabled com cara de inativo via regra nova no sistema); CSS .finm-sheet*/.finm-movimento* removido.

- **Muda na tela:** Lançamento: título + selo de estado, valor em destaque, "Detalhes" em lista e ações no rodapé (Fechar, Cancelar lançamento, Editar, Marcar como pago/recebido). Reserva: ícone, saldo em destaque, avisos como notices, Resumo, Movimentos em linhas com valor e Desfazer à direita, rodapé Fechar/Retirar. Esc, foco preso e clique fora vêm do Modal. O botão do PDF fica 44 px e, fora de finalizada, 60% de opacidade (antes cinza).
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## refactor(frontend): Cancelado neutro no Financeiro desktop, tsbuildinfo fora do git e nomes em português (2026-12-17, branch `refactor/pendencias-cancelado-tsbuildinfo-nomes`)

(1) FinanceiroDesktop usa o classeStatus compartilhado (lancamentoUtils), então "Cancelado" deixa de ser pintado como pendente. (2) tsconfig.tsbuildinfo saiu do versionamento e *.tsbuildinfo entrou no .gitignore. (3) Renomeados com git mv: ChangeOwnerModal→TrocarDonoModal, OwnerPicker→SeletorDono, LearningCenterModal→CentroAprendizadoModal, DesktopTopBar→BarraTopoDesktop, pages/InitialChecklist→ChecklistEntradaPage, pages/InspectionChecklist→ChecklistDiagnosticoPage, os 3 StatusBadge→statusVeiculo/statusAgendamento/statusCliente, e os 7 Mobile* de Agendamentos→CartaoAgendamentoMobile, VisaoDiaMobile, VisaoSemanaMobile, VisaoMesMobile, TiraDiasMobile, GradeDiaMobile, SecaoMobile.

- **Muda na tela:** Só uma coisa: lançamentos cancelados no Financeiro desktop ficam com o selo neutro (ponto cinza), como no mobile. O resto é interno. Auth (AuthScreen, AuthShell, ResetPasswordScreen) não foi renomeado: passam pelo redesign.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## refactor(frontend): remove KpiCards e ContasWidget (sem uso) e move os tipos para types.ts (2026-12-17, branch `refactor/remove-kpicards-contaswidget`)

KpiCards.tsx e ContasWidget.tsx apagados (nenhuma tela renderizava os componentes). ResumoFinanceiro e TipoContas foram para Financeiro/types.ts e os imports foram ajustados.

- **Muda na tela:** Nada: os componentes não eram renderizados em lugar nenhum.
- `eslint-suppressions.json` atualizado (`npm run lint:suppressions`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`.
**NÃO validado:** navegador.

## Fase 6, PR 3: CSS da sidebar e das barras do topo vai para junto do componente (2026-12-18, branch `refactor/css-junto-componente`)

Movidos com `git mv`: `styles/sidebar.css` → `components/layout/Sidebar.css`, `styles/topbar.css` → `components/Topbar.css`, `styles/apptopbar.css` → `components/AppTopbar.css`, `styles/desktop-topbar.css` → `components/BarraTopoDesktop.css`, `styles/busca-global.css` → `components/BuscaGlobal.css`. Cada um era importado por um único componente; o `import` ficou na mesma linha do mesmo arquivo, só com o caminho novo (por isso a ordem de carga não muda). Comentário de `Navigation.tsx` ajustado. `styles/` ficou com `comum.css` (global, `main.tsx`) e `dashboard.css` (o import duplicado dele em `Navigation.tsx` e `pages/Dashboard.tsx` fica para o PR 4). `index.css` não foi tocado.

- **Muda na tela:** Nada.
- **Ordem de carga / cascata:** o CSS gerado em `dist/` é idêntico ao da `main` (mesmos arquivos, mesmas regras, mesma ordem; 0 linhas diferentes), então nenhum seletor mudou de precedência.

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos, os mesmos da `main`), `npm run knip`, `npm run build`, diff do CSS do `dist/` (vazio).
## Fase 6, PR 2: `constants/index.ts` separado em `tokens.ts` e `checklist.ts` (2026-12-18, branch `refactor/constants-split`)

`constants/tokens.ts` guarda o objeto `tokens` (fontes, cores, raios, sombras, transições). `constants/checklist.ts` guarda `SECTIONS`, `STATUS_CONFIG` (OK/Atenção/Crítico/N/A, que lê `tokens`), `COMBUSTIVEL_OPTIONS` e `NIVEL_COMBUSTIVEL_OPTIONS`. O `index.ts` ficou com `API_BASE` (que não é de nenhum dos dois) e reexporta o resto, então os ~45 importadores não foram tocados. Mudança de bloco, sem reformatar: o conteúdo movido é idêntico ao anterior (conferido linha a linha, ignorando linhas em branco).

- **Muda na tela:** Nada.
- Diff do CSS do `dist/` (`main` × branch): vazio.
## Fase 6, PR 1: `tokens.css` com a paleta do Figma (sem uso) e gráficos congelados (2026-12-18, branch `chore/tokens-base`)

Novo `frontend/src/styles/tokens.css`, importado em `main.tsx` antes de `index.css`, com todos os tokens `--os-<grupo>-<nome>` da paleta do Figma (superfícies, bordas, texto, marca, feedback) e os status da OS como `--os-status-<id>-{dot,bg,border,text}` (ids do código; `bg/border/text` copiados do `Status.css`). `em_orcamento` tem token com `bg/border/text` derivados (neutros) e **sem classe**; `--os-status-cancelada-dot` existe sem uso. `--os-bg-canvas` vale `#FFFFFF` com o comentário TEMP (vira `#F6F7F9` no PR 9). Nenhum arquivo usa os tokens ainda; `--color-*` e os `--os-*` em português não foram tocados.

**Gráficos congelados.** Gráficos achados (todos `recharts`): `Financeiro/FluxoCaixaBarras` (desktop e mobile), `Relatorios/relatoriosGraficos` (Faturamento e Ordens) e `Relatorios/relatoriosSparkline`. Visão Geral não tem gráfico (só ícones SVG). As cores desses gráficos já vêm de variáveis próprias da tela (`--fin-*`, `--rel-*`), com hex literal no tema claro. Os pontos que dependiam de apelido que os PRs 8 e 10 vão mexer eram:

- `financeiroMobile.css`: `--fin-surface/-surface-high/-borda/-texto/-texto-2/-mudo` apontavam para `--finm-*` (claro e escuro);
- `financeiroDesktop.css` e `relatorios.css` (bloco escuro): `--fin-surface`, `--fin-surface-high`, `--rel-surface`, `--rel-surface-high` liam `--color-surface*`.

Todos passaram a valor literal, o mesmo que já resolviam. Não foi criado `constants/coresGraficos.ts`: as cores dos gráficos moram em variáveis CSS (o TS só cita `var(--fin-…)`/`var(--rel-…)`), então o congelamento ficou no CSS de origem; congelar em TS tiraria o ajuste do modo escuro.

| Gráfico | Elemento | Antes | Depois |
| --- | --- | --- | --- |
| Fluxo de caixa (Financeiro, desktop) | entradas / saídas | `#2F6FDE` / `#B35C00` | idêntico |
| | grade e eixo (`--fin-borda`), texto do eixo (`--fin-mudo`), cursor (`--fin-surface-high`) | `#E2E5EA`, `#666E7B`, `#EEF0F3` | idêntico |
| | tooltip: fundo, texto, texto 2 | `#FFFFFF`, `#1A1D22`, `#4F5661` | idêntico |
| Fluxo de caixa (Financeiro, mobile) | entradas / saídas | `#2F6FDE` / `#B35C00` | idêntico |
| | grade, eixo, cursor, tooltip | via `--finm-*` = `#E2E5EA`, `#666E7B`, `#EEF0F3`, `#FFFFFF`, `#1A1D22`, `#4F5661` | literais, mesmos valores |
| Faturamento e Ordens (Relatórios) | série atual / anterior | `#2F6FDE` / `#B35C00` | idêntico |
| | grade/eixo `#E2E5EA`, texto `#666E7B`, cursor de linha `#C9CED6`, cursor de barra `#EEF0F3` | | idêntico |
| Sparkline (Relatórios) | série | `#2F6FDE` | idêntico |
| (escuro, pausado) | `--fin-surface/-surface-high`, `--rel-surface/-surface-high` | `#151518` / `#1C1C21` via `--color-*` | literais `#151518` / `#1C1C21` |

- **Muda na tela:** Nada. Os tokens novos não têm uso e os valores congelados são os que já valiam.
- Diff do CSS do `dist/` (`main` × branch): só o `:root` novo em `app.css` e 4 linhas em `FinanceiroPage.css`, `PeriodoModal.css` e `RelatoriosPage.css` (variáveis dos gráficos, de `var(…)` para o mesmo valor literal).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos, os mesmos da `main`), `npm run knip`, `npm run build`, diff do CSS do `dist/`.
**NÃO validado:** navegador.

## Fase 6, PR 4: remove CSS comprovadamente sem uso (2026-12-19, branch `chore/css-morto`)

Sem mudança visual. Para cada classe de `styles/dashboard.css` e dos grupos `vem-sheet*`, `clm-sheet*`, `svm-sheet*` e `alm-sheet*` (TIMELINE, Fase 3.3) procurei uso em todo `.ts/.tsx/.css/.html/.js` fora do próprio arquivo, mais construção dinâmica (prefixo + `${…}`, concatenação, `classList`). Nenhuma das classes removidas é montada dinamicamente. A poda foi feita sobre a árvore do CSS: de uma lista de seletores sai só a parte morta, e regra com `:not/:is/:where/:has` não é tocada.

- **Removidas:** 100 das 126 classes de `dashboard.css` (`dashboard-sidebar*`, `dashboard-modal*`, `dashboard-mobile-drawer*`, `dashboard-error-banner*`, `dashboard-topbar*`, `dashboard-area-chart`, `dashboard-sparkline*`, `dashboard-grid-2/3`, `dashboard-kpi-row`, `dashboard-layout`, `dashboard-shell`, `dashboard-skeleton`, `ordens-tabela*`, `visao-geral*`, `vehicle-card*`, `kanban-lista`, `home-shell`, `start-screen-shell`, `stats-faixa`, `faixa-rolavel`, `lc-icon`, `privacidade-blur-suave` e as variantes sem uso de `dashboard-card`/`dashboard-button`) e os `@keyframes` `dashboard-drawer-fade`, `dashboard-drawer-slide` e `dashboard-sheet-up` (sem nenhuma referência). `styles/dashboard.css` foi de 39 KB para 11,6 KB. Nos CSS mobile: 8 classes `vem-sheet*` (`veiculosMobile.css`), 8 `clm-sheet*` (`clientesMobile.css`), 12 `svm-sheet*` (`servicosMobile.css`) e 8 `alm-sheet*` (`alertasMobile.css`). Comentários de seção que ficaram sem conteúdo também saíram.
- **Import duplicado:** `dashboard.css` era importado por `Navigation.tsx` e por `pages/Dashboard.tsx`. Saiu o de `pages/Dashboard.tsx`, e ficou o de `Navigation.tsx`. Testei os dois jeitos: tirando o de `Navigation.tsx`, o CSS migrava do chunk `DesktopShell` para o chunk `Dashboard` (ordem de carga diferente); tirando o de `Dashboard.tsx`, cada trecho continua no mesmo arquivo de saída.
- **`dashboard.css` não esvaziou:** ficaram as 26 classes vivas (`dashboard-card*`, `dashboard-button`, `dashboard-order-row*`, `dashboard-mobile-bottom-nav*`, `dashboard-mobile-topbar__button`, `dashboard-form-grid-2col`, `privacidade-*`, `destaque-aura`, `os-orc-valor`, `rv-safe-top`) e as regras globais sem classe (`button, nav`, `input, textarea, select`, `:root`, `[data-destaque-id]`).
- **Mantido por dúvida (listar):** `body:has(.dashboard-modal-backdrop)` em `dashboard.css` (a classe não é usada em lugar nenhum, então a regra nunca casa, mas usa `:has`) e o seletor `.alm-page :is(.sys-btn, .alm-mais-btn, .alm-escondidos-toggle, .alm-sheet__opt, .alm-sheet__cancel):focus-visible` em `alertasMobile.css` (mistura classes vivas e mortas dentro de `:is`).

- **Muda na tela:** Nada. Só saíram regras que nenhum elemento usa.
- **Diff do CSS do `dist/` (`main` × branch):** só somem regras. As linhas `+` são seletores que encolheram (`.clm-page, .clm-sheet {…}` virou `.clm-page {…}`; `button, nav, .dashboard-mobile-bottom-nav, …` perdeu os itens mortos). Nenhum arquivo CSS gerado apareceu ou sumiu.

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos, os mesmos da `main`), `npm run knip`, `npm run build`, `npm run lint:suppressions` (sem mudança), diff do CSS do `dist/`.
**NÃO validado:** navegador.


## Fase 6, PR 7: status da OS lê tokens `--os-status-*` (2026-12-19, branch `refactor/status-os-tokens`)

Sem mudança visual. Só os status da **OS** entram; Agendamento, Cliente e Veículo não foram tocados.

- **`components/system/Status.css`:** as 6 classes existentes (`pendente_aprovacao`, `aprovada`, `em_execucao`, `aguardando`, `finalizada`, `recusada`) passam a ler `--os-status-<id>-{bg,border,dot,text}`. O selo sem modificador (cinza) lê `--os-status-em_orcamento-*`. Os valores do Figma são os mesmos que já estavam no arquivo; nenhum ponto divergiu. O bloco `body.dark` ficou como estava.
- **Não criei classe** para `em_orcamento` nem `rascunho` (decisão em aberto, pulada). `--os-status-em_orcamento-*` continuam derivados do neutro, só sem classe própria.
- **`constants/tokens.ts`:** `tokens.status.os[id] = { dot, bg, border, text }` com `var(--os-status-…)` para os 7 ids de OS; `cancelada` só tem `dot`, sem uso.
- **`AtendimentoDesktop.tsx`:** as 4 cores de coluna (`#8458F0`, `#3469EC`, `#EA580C`, `#1E9C5B`) viraram `tokens.status.os.{aprovada,em_execucao,aguardando,finalizada}.dot`. O valor resolvido é o mesmo.

### Proposta de mapeamento (decisão em aberto, NÃO aplicada)
Hoje, em código, o que existe:
- **Agendamento** (`agendamentosComum.ts`, `CLASSE_STATUS`) já usa as classes da OS: pendente→`pendente_aprovacao`, agendado→`aprovada`, em_andamento→`em_execucao`, aguardando_pagamento→`aguardando`, pronto_retirada e concluido→`finalizada`, recusado→`recusada`, cancelado→`ag-tom-neutro` (cinza).
- **Cliente** (`ClientesMobile.tsx`) usa as classes da OS: em_atendimento→`em_execucao`, aguardando_aprovacao→`pendente_aprovacao`, pagamento_pendente→`recusada`, pronto_retirada→`finalizada`, agendado→`aprovada`, disponivel→neutro. Nos modais, `CLIENTE_STATUS_TOM` usa `info/attention/error/success` (ModalBadge).
- **Veículo** só tem `VEICULO_STATUS_TOM` (modais): disponivel→success, na_oficina→attention, aguardando_aprovacao→info, pronto_entrega→success.

Proposta, status a status (para a usuária decidir):
| Entidade | Status | Token proposto | Observação |
|---|---|---|---|
| Agendamento | pendente | `pendente_aprovacao` | já é assim |
| | agendado | `aprovada` | já é assim |
| | em_andamento | `em_execucao` | já é assim |
| | aguardando_pagamento | `aguardando` | já é assim, mas "aguardando" no Figma é *peça*; avaliar se pagamento merece tom próprio |
| | pronto_retirada, concluido | `finalizada` | os dois ficam iguais; separar só se o Figma pedir |
| | recusado | `recusada` | já é assim |
| | cancelado | `--os-status-cancelada-dot` + neutro | o token existe no Figma; falta par bg/borda/texto, hoje usa `ag-tom-neutro` |
| Cliente | em_atendimento | `em_execucao` | já é assim |
| | aguardando_aprovacao | `pendente_aprovacao` | já é assim |
| | pagamento_pendente | `recusada` | **ponto frágil**: vermelho de recusa para "falta pagar"; sugiro `aguardando` (laranja) |
| | pronto_retirada | `finalizada` | já é assim |
| | agendado | `aprovada` | já é assim |
| | disponivel | neutro (`em_orcamento`) | já é assim |
| Veículo | disponivel | neutro (`em_orcamento`) | hoje success no modal; sugiro alinhar ao Cliente |
| | na_oficina | `em_execucao` | hoje attention no modal |
| | aguardando_aprovacao | `pendente_aprovacao` | hoje info no modal |
| | pronto_entrega | `finalizada` | success, igual |

Os "tons" dos modais (`info/attention/error/success`) são outra família (feedback) e só mudam se a usuária quiser unificar com as classes de OS.

- **Muda na tela:** Nada.
- **Diff do CSS do `dist/` (`main` × branch):** o selo passa de hex para `var(--os-status-…)`. Trocando cada `var` pelo valor do `tokens.css` e comparando em minúsculas, o diff é **zero linhas**.

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos, os mesmos da `main`), `npm run knip`, `npm run build`, diff do CSS do `dist/`.
**NÃO validado:** navegador (cor da bolinha das colunas do Atendimento e dos selos de OS).
## Fase 6, PR 6: marca × erro, auditoria dos papéis (2026-12-19, branch `refactor/marca-vs-erro`)

Hoje `--color-accent` e `--color-crit` valem o mesmo `#CC1400`, então um uso trocado passa despercebido. Auditei todos os usos de `--color-ferrari*`, `--color-accent*`, `--color-crit*`, `tokens.color.ferrari/ferrariMid/crit/critBg/critBorder` e do hex `#CC1400` (108 declarações em CSS, 1 delas em bloco escuro, e ~50 em TS/TSX) e reatribuí só o que é óbvio, sem mudar valor.

**Reatribuído (1 uso)**
- `pages/auth/auth.css`, `.auth-picker-item.is-selected`: usava `--color-crit-bg` como realce de item selecionado (não é erro). Passou a `--color-ferrari-mid`, que vale o mesmo `rgba(204,20,0,0.06)`. No modo escuro (pausado) deixa de usar o tom vermelho-claro de erro e usa o da marca.

**Já estavam certos (não mexi):** erro de campo (`.inp.error`, `.inp-error-text`, `.inp-required`), avisos de erro (`.sv-aviso`, `.svm-aviso`, `.cfg-aviso--crit`, `.cfg-risco`, `.auth-alert--error`, `.osf-aviso[data-tom='crit']`), ação destrutiva (`.topbar-menu__item--danger`, `.cfg-btn--risco`, `.osf-menu button[data-perigo]`), status crítico do diagnóstico (`.osd-*[data-tom='crit']`), `Toast` de erro, `STATUS_CONFIG.crit`, conta vencida no Financeiro. Marca: botão primário (`.sys-btn--primary`, `.auth-btn`, `.topbar-button--accent`), item ativo da sidebar, link (`.sys-btn--link`), logo, foco (`outline: … var(--color-ferrari|accent)`).

**Ambíguos (ficam como estão, para você decidir)**
1. `diagnostico.css`: itens de tom crítico usam `--color-ferrari-dark` (`.osd-item__obs[data-tom='crit']`, `.osd-st[data-tom='crit']`, `.osd-res__lin[data-tom='crit'] b`). O papel é erro, mas o valor é `#A01000` (mais escuro, para contraste), e não há `crit-dark`. Trocar por `--color-crit` clarearia o texto. No PR 8, `ferrari-dark` vira `primary-hover` (`#BA1100`) e esse texto ficaria vermelho de marca em vez de carmim: pede um token `crit` escuro (derivado, 4,5:1) quando você quiser.
2. `.osd-auto` (selo "auto" em peça adicionada pelo botão Trocar): `ferrari-dark` + `accent-dim`. Informativo, não erro nem ação.
3. `AlertaClientesNaoAvisados.tsx`: card inteiro com `tokens.color.ferrari` de fundo (alerta de urgência).
4. `OrcamentoPublicoPage.tsx:203`: total do orçamento em `ferrari` (destaque).
5. `.cfg-estado__icone` (ícone de estado vazio/erro em Configurações) usa `crit`.
6. `.osf-slot__btn[data-destaque='true']` (foto obrigatória que falta, em `crit`): é validação, então deixei; se preferir foco de marca, é aqui.
7. `index.css:224-226`: foco global com `--color-accent` (`outline` e `border-color … !important`); o Figma tem `focus/ring` azul, mas a regra do prompt manda foco de marca ficar com `accent`.
8. `PhotoGrid` e `SeletorDono` usam `ferrari`/`ferrariMid` para hover e seleção (marca).

**⚠ Gráfico que o PR 1 não listou:** `PALETA_DONUT` em `Financeiro/categoriaLabels.ts` (donut de despesas por categoria, desktop e mobile) tem hex literais (`#CC1400`, `#B35C00`, `#A01000`, `#6B6760`, `#740C00`, `#1A7F4B`) e não foi catalogado no PR 1. Como são literais, o PR 8 (repontar apelidos) não os muda, **mas** o item 3 do PR 8 e o PR 10 (trocar hex literal por `var(--os-…)`) mudariam o `#CC1400` dela. Coloquei um aviso no arquivo e **excluo a paleta** dessas trocas. O PR 1 anunciava os gráficos como `FluxoCaixaBarras` e `Relatorios`; faltou o donut.

### Relatório de auditoria (seção 4, item 3), só leitura, nada foi alterado

**Botões primários por tela.** Contagem estática de `variant="primary"`, `btnAccent`, `.auth-btn`, `.topbar-button--accent` e `.sys-btn--primary` (não é o que aparece ao mesmo tempo; confirme no navegador):

| Tela | Total | Na tela | Em modal/sheet |
| --- | --- | --- | --- |
| Veículos | 8 | 4 | 4 |
| Estoque | 8 | 4 | 4 |
| Financeiro | 7 | 2 | 5 |
| Agendamentos | 7 | 2 | 5 |
| Clientes | 7 | 4 | 3 |
| Configurações | 7 | 7 | 0 |
| Orçamento (OS) | 6 | 6 | 0 |
| Checklist | 5 | 4 | 1 |
| Serviços | 3 | 2 | 1 |
| Orçamento público, Redefinir senha, Login do funcionário | 3 cada | 3 | 0 |
| Visão Geral, Ordens, Relatórios, Acesso da equipe | 1 cada | 1 | 0 |

Casos que fogem de "1 por tela": `ClientesDesktop` (3) e `VeiculosDesktop` (3) têm um primário no cabeçalho, um em "Tentar novamente" (estado de erro) e um no estado vazio (alternam entre si, na prática 1 visível); `LinkCliente` (OS) tem 3 `Button primary` + `btnAccent` (4 CTAs no mesmo bloco); as telas de login têm vários `.auth-btn` que alternam por etapa; Configurações tem 7 no mesmo arquivo de seções. Botões primários também em estado de erro ("Tentar novamente", em Estoque e Orçamento público) disputam o destaque.

**Vermelho de marca onde o Figma pede grafite.**
- Checkbox: `index.css:230`, `input[type="checkbox"] { accent-color: #CC1400 }` (global). Deveria ser `control/checked` `#1A1D22`.
- Switch: o `.sys-switch` e o `.sys-modal__switch-track` não usam vermelho no estado ligado (só o foco, `outline` em `accent`). Foco é azul no Figma.
- Abas: `.sys-modal__tab` só usa vermelho no foco; `.auth-switch button[aria-pressed='true']` (alternador Entrar/Criar conta) usa `ferrari-dark` no item ativo; `.auth-step.is-active` (passo ativo do cadastro) usa `ferrari` de fundo.
- KPI: nenhum seletor com `kpi` no nome usa `ferrari`, `accent`, `crit` nem as variáveis `--xx-marca` (busca por seletor no CSS; KPIs montados com estilo inline em TSX não entraram nessa busca). Achado fora de KPI: `esm-filtro-btn__ponto` (ponto do botão de filtro do Estoque mobile) usa `--esm-marca`.

**⚠ Paletas locais `--xx-marca` (afeta os PRs 8 e 10).** O prompt cita só `--sm-*` e `--finm-*`, mas existem ~28 variáveis `--*-marca: #E01500` com `-marca-hover: #C21200`, uma por tela, mais `--bs-marca: #CC1400` (busca) e `--tb-marca` (barra do topo): `--ve-`, `--vem-`, `--fin-`, `--finm-`, `--vg-`, `--vgm-`, `--os-marca` (Ordens), `--ag-`, `--agm-`, `--sv-`, `--svm-`, `--rel-`, `--cl-`, `--clm-`, `--cfg-`, `--es-`, `--esm-`, `--tb-`, `--bs-` e `--sm-`. O hover delas vale `#C21200`, e o Figma pede `#BA1100`. Essas telas já estão com a marca nova `#E01500` (só os apelidos globais, `--bs-marca` e `index.css` ainda valem `#CC1400`).

- **Muda na tela:** Nada no tema claro (o realce do seletor de funcionário tem o mesmo valor).
- Diff do CSS do `dist/` (`main` × branch): 1 regra (`.auth-picker-item.is-selected`, `crit-bg` → `ferrari-mid`, mesmo valor).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos, os mesmos da `main`), `npm run knip`, `npm run build`, diff do CSS do `dist/`.
**NÃO validado:** navegador (a contagem de botões é estática).
## Fase 6, PR 5: fundo de página (canvas) e superfície separados, sem mudar cor (2026-12-19, branch `refactor/fundo-superficie`, empilhado sobre `chore/css-morto`)

Os dois papéis que usavam `--color-bg`/`#fff` passam a ter token próprio: `var(--os-bg-canvas)` (fundo da página, atrás dos cards) e `var(--os-bg-surface)` (card, modal, input, popover, menu, linha de lista, barra fixa). Os dois ainda valem `#FFFFFF`, então nada muda. Empilhado porque o PR 4 poda os mesmos CSS (`dashboard.css`, `*Mobile.css`).

**Canvas (para você revisar antes do PR 9)**
- CSS: `body` (`index.css`), `.os-page` (Ordens desktop, era `--os-bg`), `.auth-page`, `.agm-shell` (Agenda mobile).
- TS/TSX (raízes de tela): `App.tsx` (tela de aviso), `DesktopShell` (raiz e `main`), `PaginaFaseOS`, mobile de `VeiculosPage`, `AlertasPage`, `AtendimentoPage`, `RelatoriosPage`, `ServicosPage`, `OrdensPage`, `ClientesPage`, `EstoquePage`, `Dashboard.tsx` (4 raízes), `ChecklistEntradaPage`, `ChecklistDiagnosticoPage`, `OrcamentoPublicoPage`, `AcessoEquipePage`.

**Surface**
- `.inp` (campo), `.topbar` (barra do topo mobile/checklists, `color-mix` 90%), os 2 degradês de rolagem de `.rv-sb__corpo` (sidebar), bolas dos interruptores (`.sys-switch__bola`, `.sys-modal__switch-track::after`, `.auth-switch-thumb`), Ordens desktop (`.os-busca`, `.os-popover`, `.os-campo select`, `.os-card`, `.os-linha`, `.os-menu`, antes `--os-surface`), auth (`.inp:not(.error)`, `.auth-picker-trigger`, `.auth-pin-box`, `.auth-pin-key:hover`), `SeletorDono`.

**Dúvidas e o que ficou como está**
1. `--color-bg-alt` (`#FAFAF8`, **não é branco**): `.inp-textarea`, `.dashboard-order-row:hover` e `PhotoGrid` (`tokens.color.bgAlt` ×2). Trocar mudaria a cor; seção 4, item 7 manda manter o valor. Fica fora do PR.
2. `.rv-sb__dica { color: var(--color-bg) }`: é cor de texto (branco sobre o fundo escuro da dica), não fundo.
3. `.auth-pin-key:hover` foi para surface (mesmo branco de hoje); como é estado de hover, talvez devesse ser `--os-bg-hover` num PR futuro.
4. Fora do app e não tocados: `landing/landing.css` (5 `#fff`, página de marketing com CSS próprio), `PlacaMercosul.css` (o branco é o da placa real), `ignicao.css` (animação).
5. Blocos `body.dark` não foram tocados. Efeito colateral no modo escuro (pausado): os usos trocados deixam de acompanhar `--color-bg` no escuro, porque `--os-bg-canvas`/`--os-bg-surface` só têm valor claro.
6. Sidebar e barra do topo desktop não leem `--color-bg`: a sidebar usa tokens `--color-surface`/próprios e `BarraTopoDesktop` usa `--tb-bg: #FFFFFF`; ficam como surface (seção 4, item 6) sem alteração.

**Achado que afeta o PR 9 (decisão sua):** quase toda tela tem um token local `--xx-bg: #FFFFFF` usado como fundo da raiz da tela (`--ve-bg`, `--vem-bg`, `--fin-bg`, `--finm-bg`, `--vg-bg`, `--al-bg`, `--alm-bg`, `--at-bg`, `--osm-bg`, `--ag-bg`, `--agm-bg`, `--sv-bg`, `--svm-bg`, `--rel-bg`, `--cl-bg`, `--clm-bg`, `--cfg-bg`, `--es-bg`, `--esm-bg`, `--mais-bg`, e `--bs-bg`/`--tb-bg` da busca e da barra do topo). Eles não estão na lista deste PR e não leem `--os-bg-canvas`. Se o PR 9 só mudar `--os-bg-canvas`, `body`, `DesktopShell` e as raízes inline mudam, mas o fundo de cada tela continua branco e cobre o canvas. Para o canvas aparecer, esses tokens teriam de apontar para `var(--os-bg-canvas)`. Não mexi, para não improvisar.

- **Muda na tela:** Nada.
- **Prova de que nenhuma cor mudou:** normalizei o CSS gerado dos dois lados (PR 4 × este), trocando `var(--os-bg-canvas)`, `var(--os-bg-surface)`, `var(--color-bg)`, `var(--os-bg)`, `var(--os-surface)` e `#fff/#ffffff` por `#fff` (todos valem branco no tema claro): sobram 2 regras com as mesmas declarações em outra ordem (o minificador reposiciona `background`). Os usos em TSX são strings simples (`'var(--color-bg)'`/`tokens.color.bg` → `'var(--os-bg-canvas)'`/`'var(--os-bg-surface)'`). `tokens.color.bg` ficou sem uso; a definição foi mantida (PR 8/10).
- Remoção do import de `tokens` em `AlertasPage`, `ClientesPage`, `ServicosPage` e `VeiculosPage` (só serviam para `tokens.color.bg`).

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos), `npm run knip`, `npm run build`, `npm run lint:suppressions` (sem mudança), diff do CSS do `dist/` normalizado.
**NÃO validado:** navegador.


## Fase 6, PR 8: valores da paleta do Figma (2026-12-19, branch `feat/paleta-valores`)

**Este PR muda a cor das telas.** O fundo da página continua branco (`--os-bg-canvas: #ffffff`; vira `#F6F7F9` no PR 9).

### Apelidos repontados (`src/index.css`, tema claro)
| Apelido | Antes | Agora |
|---|---|---|
| `--color-ferrari`, `--color-accent`, `--color-crit` (marca) | `#CC1400` | `--os-primary-default` `#E01500` (crit: ver abaixo) |
| `--color-accent-hover` | `#E01500` (mais claro que a base) | `--os-primary-hover` `#BA1100` |
| `--color-ferrari-dark` | `#A01000` | `--os-primary-hover` `#BA1100` |
| `--color-ferrari-deep` | `#740C00` | `--os-primary-pressed` `#940E00` |
| `--color-ferrari-glow/-mid`, `--color-accent-dim/-light`, `--shadow-ferrari`, `::selection` | `rgba(204,20,0,α)` | `rgba(224,21,0,α)` (derivado) |
| `--color-crit` | `#CC1400` | `--os-danger-default` `#C8103F` |
| `--color-crit-bg` | `rgba(204,20,0,0.06)` | `--os-danger-subtle` `#FFF0F3` (sólido) |
| `--color-crit-border` | `rgba(204,20,0,0.2)` | `rgba(200,16,63,0.2)` (derivado) |
| `--color-ok` / `-bg` / `-border` | `#1A7F4B` / `rgba(26,127,75,.08)` / `rgba(26,127,75,.2)` | `#15804A` / `#EEFBF3` (sólido) / `rgba(21,128,74,.2)` (derivado) |
| `--color-bg` | `#FFFFFF` | `--os-bg-canvas` (ainda `#FFFFFF`) |
| `--color-surface`, `--color-card` | `#FFFFFF` | `--os-bg-surface` |
| `--color-surface-high` | `#EEF0F3` | `--os-bg-surface-sunken` (igual) |
| `--color-border` / `--color-border-high` | `#E2E5EA` / `#C9CED6` | `--os-border-default` / `--os-border-strong` (iguais) |
| `--color-text` / `--color-text-second` | `#1A1D22` / `#4F5661` | `--os-text-default` / `--os-text-muted` (iguais) |
| `--color-muted` | `#6B6760` (quente) | `--os-text-subtle` `#666E7B` |
| `--color-subtle` | `#736E65` (quente) | `--os-text-subtle` `#666E7B` |
| `--color-ghost` | `#8A857C` (quente) | `--os-text-disabled` `#868D98` |
| `--color-na` / `-bg` / `-border` | `#8A8580` / `rgba(138,133,128,.08/.2)` | `#868D98` / `rgba(134,141,152,.08/.2)` (derivado) |

**Mantidos (sem equivalente no Figma):** `--color-text-high #0D0D0D`, `--color-border-md #D6D2C8`, `--color-bg-alt #FAFAF8`, `--color-warn*` (`#B35C00` e derivados), sombras (menos a `--shadow-ferrari`, que só trocou o tom do vermelho). **Novo:** `--color-crit-dark: #A01000` (mantém o valor antigo de `ferrari-dark`), usado só pelos três textos críticos do diagnóstico (`.osd-item__obs`, `.osd-st`, `.osd-res__lin`), para não virarem `#BA1100`.

### Paletas locais
- 20 `--xx-marca` (inclui `--sm-marca` em `modal.css`, `--tb-marca`, `--os-marca` das Ordens e `--bs-marca`, que era `#CC1400`) → `var(--os-primary-default)`.
- 14 `--xx-marca-hover` (`#C21200`) → `var(--os-primary-hover)` (`#BA1100`).
- 22 `--xx-bg: #FFFFFF` (fundo de raiz de cada tela) → `var(--os-bg-canvas)` (decisão da usuária: no PR 8). Ainda branco.
- Os demais valores locais (`--xx-borda`, `--xx-texto`, `--xx-mudo`…) já eram os hex do Figma e ficam como estão até o PR 10.
- `rgba(204,20,0,α)` → `rgba(224,21,0,α)` em `Sidebar.css`, `Topbar.css`, `dashboard.css`, `auth.css`, `BuscaGlobal.css` (`--bs-ativo`), `estilos_botao.ts`, `CameraCapture.tsx`, `Dashboard.tsx` (derivado).
- Hex literais `#CC1400`/`#E01500` → `var(--os-primary-default)`: `index.css` (barra de rolagem `:hover`, `:focus-visible`, `accent-color` do checkbox), os 11 fallbacks `var(--color-accent, #CC1400)`, `dashboard.css` (`--nav-ativo`), `landing.css` (`--vermelho`), `Dashboard.tsx`.
- **Fora, de propósito:** `categoriaLabels.ts` (`PALETA_DONUT`, gráfico), `exportPDF.ts`, logos em `public/`, `manifest.json` e `index.html` (já `#e01500`).
- `--color-ferrari-dark` em `auth.css` (`.auth-switch`, botão pressionado) passa a `#BA1100` junto com o resto.

### Muda na tela (conferir no navegador)
- **Marca** `#CC1400` → `#E01500` (mais clara): botões primários, links, foco, realces, checkbox, barra de rolagem, seleção de texto.
- **Hover do botão primário** fica mais escuro que a base (antes ficava mais claro).
- **Neutros mais frios:** textos `muted`, `subtle`, `ghost` e `na` saem do cinza quente (`#6B6760`, `#736E65`, `#8A857C`, `#8A8580`) para o frio do Figma.
- **Erros mais carmim:** tudo que lê `--color-crit*` vai de `#CC1400` para `#C8103F`; fundo do erro passa de translúcido a `#FFF0F3` sólido (só diferente em cima de fundo não branco).
- **Sucesso:** `#1A7F4B` → `#15804A`, fundo `#EEFBF3` sólido.
- Sombras e brilhos avermelhados (`shadow-ferrari`, glow da sidebar, cartões do dashboard) com o novo vermelho.
- O texto crítico do diagnóstico fica em `#A01000` (tijolo), enquanto o erro virou `#C8103F` (carmim): possível descompasso visual, a decidir.
- Modo escuro: não validado. O bloco `body.dark` não foi alterado.

### Prova de que os gráficos não mudaram
Comparei o CSS gerado em `dist/` da `main` com o da branch para tudo que o gráfico lê: variáveis `--fin-*`, `--finm-*`, `--rel-*` (série, grade, eixo, cursor, tooltip, legenda) e as regras `.fin-tooltip*`, `.rel-tooltip*`, `.fin-legenda*`, `.rel-legenda*`, `.fin-grafico`, `.rel-grafico`, `.fin-despesas__ponto`, `.finm-despesa__ponto`. **Diferença nesses itens: vazia.** As únicas variáveis `--fin/finm/rel` que mudam são `--xx-bg`, `--xx-marca` e `--xx-marca-hover`, e nenhuma regra de gráfico as lê (busca no CSS). O donut usa `PALETA_DONUT` (literal, intocado) e o tooltip padrão do recharts. Nenhum gráfico lia uma cor alterada que não tivesse sido congelada no PR 1.

### Decisões em aberto (listadas, não resolvidas)
- Checkbox global: Figma pede grafite (`--os-control-checked`); aqui só foi para a marca nova.
- `:focus-visible` global segue em marca (o Figma tem `--os-focus-ring` azul).
- Tom do texto crítico do diagnóstico (`--color-crit-dark`, `#A01000`) × erro `#C8103F`.
- `--color-ok-bg` e `--color-crit-bg` agora sólidos (token `subtle`); se alguma tela usa sobre fundo cinza, trocar por rgba derivado.
- `#FDEDEA` e `#FFF1EE` (fundos suaves de marca nas paletas locais) mantidos.

**Validado:** `tsc --noEmit`, `npm run lint` (0 erros, 43 avisos como na `main`), `npm run knip`, `npm run build`, prova dos gráficos acima.
**NÃO validado:** navegador, modo escuro.
