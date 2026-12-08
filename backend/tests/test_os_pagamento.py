"""Pagamento dentro da OS e entrega do veículo (migration 0012)."""
import threading
import uuid

import django
import pytest

django.setup()

from orders import (  # noqa: E402
    estoque_views, fechamento_views, financeiro_views, pagamento_views, reserva_views,
)

from .conftest import OFICINA_A, OFICINA_B  # noqa: E402
from .fake_supabase import FakeSupabase  # noqa: E402
from .test_orcamento import (  # noqa: E402,F401
    _cliente, _enviado, _forca_os, _os, _peca, _servico, dono, fake, gerente, hoje,
)
from .test_orcamento_efeitos import _aprovar, _revisar  # noqa: E402

HOJE_ISO = "2026-10-12"


@pytest.fixture(autouse=True)
def _modulos_no_fake(fake, monkeypatch):
    for modulo in (estoque_views, fechamento_views, financeiro_views, pagamento_views, reserva_views):
        monkeypatch.setattr(modulo, "supabase", fake)


def _os_aprovada(api, itens=None):
    oid = _os(api)
    orc = _enviado(api, oid, itens or [_peca("Pastilha", 1, 600), _servico("Troca", 1, 290)])
    _aprovar(api, orc)
    return oid


def _corpo(valor, **kw):
    return {"valor": valor, "taxa": 0, "formaPagamento": "pix", "data": HOJE_ISO, "chave": str(uuid.uuid4()), **kw}


def _receber(api, oid, valor, **kw):
    return api.post(f"/ordens/{oid}/pagamento", _corpo(valor, **kw), format="json")


def _ok(r):
    assert r.status_code == 200, r.content
    return r.json()


def _ver(api, oid):
    return _ok(api.get(f"/ordens/{oid}/pagamento"))


def _linhas(db, oid, cancelados=False):
    cur = db.cursor()
    cur.execute(
        "select categoria, valor, taxa, status from financeiro_transacoes where ordem_servico_id=%s "
        + ("" if cancelados else "and status <> 'cancelado' ") + "order by categoria, status, valor", (oid,))
    return [(c, float(v), float(t), s) for c, v, t, s in cur.fetchall()]


def _total_vivo(db, oid):
    return round(sum(v for _, v, _, _ in _linhas(db, oid)), 2)


def _liga_reserva(db, percentual=10, escopo="servicos", oficina=OFICINA_A):
    db.cursor().execute(
        "update admins set reserva_config = jsonb_build_object('ativa', true, 'percentual', %s::int, "
        "'escopo', %s::text) where doc = %s", (percentual, escopo, oficina))


def _reserva_total(db):
    cur = db.cursor()
    cur.execute("select coalesce(sum(valor), 0) from financeiro_reservas where status='ativo' and tipo='deposito'")
    return float(cur.fetchone()[0])


# ── ler ──────────────────────────────────────────────────────────────────────

def test_os_aprovada_mostra_tudo_em_aberto(dono):
    oid = _os_aprovada(dono)
    assert _ver(dono, oid) == {"total": 890, "pago": 0, "emAberto": 890, "quitado": False,
                               "podeReceber": True, "recebimentos": []}


def test_sem_cobranca_nao_esta_quitado_nem_pode_receber(dono):
    p = _ver(dono, _os(dono))
    assert p["total"] == 0 and not p["quitado"] and not p["podeReceber"]


# ── receber ──────────────────────────────────────────────────────────────────

def test_receber_tudo_quita_as_duas_linhas(dono, db):
    oid = _os_aprovada(dono)
    p = _ok(_receber(dono, oid, 890))
    assert p["pago"] == 890 and p["emAberto"] == 0 and p["quitado"] and not p["podeReceber"]
    assert [(r["valor"], r["formaPagamento"], r["data"]) for r in p["recebimentos"]] == [(890, "pix", HOJE_ISO)]
    assert _linhas(db, oid) == [("pecas", 600, 0, "pago"), ("servicos", 290, 0, "pago")]
    cur = db.cursor()
    cur.execute("select distinct forma_pagamento, (data_pagamento at time zone 'America/Sao_Paulo')::text "
                "from financeiro_transacoes where ordem_servico_id=%s", (oid,))
    assert cur.fetchall() == [("pix", "2026-10-12 12:00:00")]


def test_parcial_e_dividido_nao_mudam_o_total(dono, db):
    oid = _os_aprovada(dono)
    p = _ok(_receber(dono, oid, 400))
    assert (p["total"], p["pago"], p["emAberto"], p["quitado"]) == (890, 400, 490, False)
    assert _linhas(db, oid) == [("pecas", 269.66, 0, "pago"), ("pecas", 330.34, 0, "pendente"),
                                ("servicos", 130.34, 0, "pago"), ("servicos", 159.66, 0, "pendente")]
    p = _ok(_receber(dono, oid, 490, formaPagamento="credito", taxa=14.7))
    assert p["quitado"] and p["pago"] == 890 and len(p["recebimentos"]) == 2
    assert _total_vivo(db, oid) == 890
    assert round(sum(t for _, _, t, _ in _linhas(db, oid)), 2) == 14.7


@pytest.mark.parametrize("valor", [0.01, 0.02, 0.03, 1, 33.33, 889.99])
def test_centavos_fecham_em_qualquer_valor(dono, db, valor):
    oid = _os_aprovada(dono)
    p = _ok(_receber(dono, oid, valor))
    assert p["pago"] == valor and p["emAberto"] == round(890 - valor, 2) and _total_vivo(db, oid) == 890


def test_taxa_quase_do_valor_e_distribuida_ou_recusada(dono, db):
    oid = _os_aprovada(dono)
    r = _receber(dono, oid, 1, taxa=0.99)          # não cabe: cada linha precisa de 1 centavo líquido
    assert r.status_code == 422 and r.json()["codigo"] == "taxa_invalida"
    assert _ver(dono, oid)["pago"] == 0
    p = _ok(_receber(dono, oid, 1, taxa=0.98))
    assert p["recebimentos"][0]["taxa"] == 0.98
    assert round(sum(t for _, _, t, _ in _linhas(db, oid)), 2) == 0.98


def test_acima_do_aberto_e_nada_em_aberto(dono):
    oid = _os_aprovada(dono)
    r = _receber(dono, oid, 890.01)
    assert r.status_code == 409 and r.json()["codigo"] == "valor_acima_do_aberto"
    _ok(_receber(dono, oid, 890))
    r = _receber(dono, oid, 1)
    assert r.status_code == 409 and r.json()["codigo"] == "nada_em_aberto"


@pytest.mark.parametrize("status,codigo", [
    ("pendente_aprovacao", 409), ("recusada", 409), ("em_orcamento", 409),
    ("aprovada", 200), ("em_execucao", 200), ("aguardando", 200), ("finalizada", 200),
])
def test_status_da_os_que_recebem(dono, db, status, codigo):
    oid = _os_aprovada(dono)
    _forca_os(db, oid, status)
    assert _ver(dono, oid)["podeReceber"] is (codigo == 200)
    r = _receber(dono, oid, 10)
    assert r.status_code == codigo, r.content
    if codigo == 409:
        assert r.json()["codigo"] == "os_status"


@pytest.mark.parametrize("mudanca,campo", [
    ({"valor": 0}, "valor"), ({"valor": -5}, "valor"), ({"valor": 10.001}, "valor"),
    ({"taxa": 10}, "taxa"), ({"taxa": 1, "formaPagamento": "dinheiro"}, "taxa"),
    ({"formaPagamento": "cheque"}, "formaPagamento"), ({"data": "2026-10-13"}, "data"),
    ({"data": "1999-01-01"}, "data"), ({"chave": ""}, "chave"),
])
def test_validacao_422(dono, mudanca, campo):
    oid = _os_aprovada(dono)
    r = dono.post(f"/ordens/{oid}/pagamento", {**_corpo(10), **mudanca}, format="json")
    assert r.status_code == 422 and campo in r.json(), r.content
    assert _ver(dono, oid)["pago"] == 0


# ── idempotência e concorrência ──────────────────────────────────────────────

def test_mesma_chave_nao_duplica(dono, db):
    oid = _os_aprovada(dono)
    corpo = _corpo(400)
    for _ in range(3):
        p = _ok(dono.post(f"/ordens/{oid}/pagamento", corpo, format="json"))
    assert p["pago"] == 400 and len(p["recebimentos"]) == 1
    r = dono.post(f"/ordens/{oid}/pagamento", {**corpo, "valor": 50}, format="json")
    assert r.status_code == 409 and r.json()["codigo"] == "chave_reutilizada"


def test_reenvio_depois_de_quitar_continua_ok(dono):
    oid = _os_aprovada(dono)
    corpo = _corpo(890)
    _ok(dono.post(f"/ordens/{oid}/pagamento", corpo, format="json"))
    assert _ok(dono.post(f"/ordens/{oid}/pagamento", corpo, format="json"))["pago"] == 890


@pytest.mark.parametrize("mesma_chave", [True, False])
def test_duas_chamadas_ao_mesmo_tempo(dono, db, pg_dsn, mesma_chave):
    """Duas conexões reais: só um recebimento de 890 pode entrar."""
    oid = _os_aprovada(dono)
    chaves = ["chave-igual-123"] * 2 if mesma_chave else ["chave-um-12345", "chave-dois-1234"]
    saidas = []

    def chamar(chave):
        f = FakeSupabase(pg_dsn)
        try:
            saidas.append(f.rpc("os_pagamento_registrar", {
                "p_oficina_doc": OFICINA_A, "p_ordem_id": oid, "p_os_permitidos": ["aprovada"],
                "p_valor": "890", "p_taxa": "0", "p_forma": "pix", "p_data": HOJE_ISO,
                "p_chave": chave, "p_nome": "x"}).execute().data)
        finally:
            f.close()

    threads = [threading.Thread(target=chamar, args=(c,)) for c in chaves]
    for t in threads:
        t.start()
    for t in threads:
        t.join()
    assert len(saidas) == 2
    if mesma_chave:
        assert sorted(s["repetido"] for s in saidas) == [False, True]
    else:
        assert sorted(s["ok"] for s in saidas) == [False, True]
    assert _ver(dono, oid)["pago"] == 890 and _total_vivo(db, oid) == 890


# ── desfazer ─────────────────────────────────────────────────────────────────

def test_desfazer_parcial_e_total_voltam_ao_inicio(dono, db):
    oid = _os_aprovada(dono)
    r1 = _ok(_receber(dono, oid, 400))["recebimentos"][0]["id"]
    p = _ok(_receber(dono, oid, 490, formaPagamento="debito", taxa=9))
    r2 = next(r["id"] for r in p["recebimentos"] if r["id"] != r1)
    p = _ok(dono.delete(f"/ordens/{oid}/pagamento/{r1}"))
    assert (p["pago"], p["emAberto"]) == (490, 400) and [r["id"] for r in p["recebimentos"]] == [r2]
    p = _ok(dono.delete(f"/ordens/{oid}/pagamento/{r2}"))
    assert (p["total"], p["pago"], p["emAberto"]) == (890, 0, 890)
    assert _linhas(db, oid) == [("pecas", 600, 0, "pendente"), ("servicos", 290, 0, "pendente")]
    assert _ok(dono.delete(f"/ordens/{oid}/pagamento/{r2}"))["emAberto"] == 890    # repetir é inofensivo


def test_chave_de_recebimento_desfeito_nao_recria(dono):
    oid = _os_aprovada(dono)
    corpo = _corpo(100)
    rid = _ok(dono.post(f"/ordens/{oid}/pagamento", corpo, format="json"))["recebimentos"][0]["id"]
    _ok(dono.delete(f"/ordens/{oid}/pagamento/{rid}"))
    assert _ok(dono.post(f"/ordens/{oid}/pagamento", corpo, format="json"))["pago"] == 0


@pytest.mark.parametrize("rid", ["abc", str(uuid.uuid4())])
def test_desfazer_inexistente_404(dono, rid):
    assert dono.delete(f"/ordens/{_os_aprovada(dono)}/pagamento/{rid}").status_code == 404


def test_desfazer_recebimento_de_outra_os_404(dono):
    a, b = _os_aprovada(dono), _os_aprovada(dono)
    rid = _ok(_receber(dono, a, 100))["recebimentos"][0]["id"]
    assert dono.delete(f"/ordens/{b}/pagamento/{rid}").status_code == 404
    assert _ver(dono, a)["pago"] == 100


def test_pago_pela_tela_financeiro_aparece_e_pode_ser_desfeito(dono, db):
    oid = _os_aprovada(dono)
    cur = db.cursor()
    cur.execute("select id::text from financeiro_transacoes where ordem_servico_id=%s and categoria='pecas'", (oid,))
    tid = cur.fetchone()[0]
    r = dono.patch(f"/financeiro/transacoes/{tid}",
                   {"status": "pago", "forma_pagamento": "dinheiro", "data_pagamento": "2026-10-11T15:00:00-03:00"},
                   format="json")
    assert r.status_code == 200, r.content
    p = _ver(dono, oid)
    assert p["recebimentos"] == [{"id": tid, "valor": 600, "taxa": 0, "formaPagamento": "dinheiro",
                                  "data": "2026-10-11", "registradoPorNome": ""}]
    p = _ok(dono.delete(f"/ordens/{oid}/pagamento/{tid}"))
    assert (p["pago"], p["emAberto"]) == (0, 890)


# ── tela Financeiro não desmonta o recebimento ───────────────────────────────

def test_financeiro_nao_altera_nem_exclui_parte_paga_da_os(dono, db):
    oid = _os_aprovada(dono, [_peca("P", 1, 600)])
    _ok(_receber(dono, oid, 600))
    cur = db.cursor()
    cur.execute("select id::text from financeiro_transacoes where ordem_servico_id=%s", (oid,))
    tid = cur.fetchone()[0]
    assert dono.patch(f"/financeiro/transacoes/{tid}", {"categoria": "outros"}, format="json").status_code == 409
    for mudanca in ({"valor": 1}, {"status": "pendente"}, {"taxa": 5},
                    {"forma_pagamento": "boleto"}):
        r = dono.patch(f"/financeiro/transacoes/{tid}", mudanca, format="json")
        assert r.status_code == 409 and r.json()["codigo"] == "recebimento_da_os", (mudanca, r.content)
    assert dono.delete(f"/financeiro/transacoes/{tid}").status_code == 409
    # A tela manda o formulário inteiro: sem mudança no recebimento, a descrição pode ser corrigida.
    r = dono.patch(f"/financeiro/transacoes/{tid}",
                   {"descricao": "ajuste", "valor": 600, "status": "pago", "forma_pagamento": "pix"}, format="json")
    assert r.status_code == 200, r.content
    assert _ver(dono, oid)["pago"] == 600


def test_reverter_pago_antigo_com_pendente_na_mesma_categoria_da_409(dono, db):
    oid = _os_aprovada(dono, [_peca("P", 1, 100)])
    cur = db.cursor()
    cur.execute("update financeiro_transacoes set status='pago' where ordem_servico_id=%s returning id::text", (oid,))
    tid = cur.fetchone()[0]
    _revisar(dono, oid, [_peca("P", 1, 150)])
    r = dono.patch(f"/financeiro/transacoes/{tid}", {"status": "pendente"}, format="json")
    assert r.status_code == 409, r.content


# ── revisão de orçamento depois de receber ───────────────────────────────────

def test_revisao_para_cima_cobra_a_diferenca(dono):
    oid = _os_aprovada(dono)
    _ok(_receber(dono, oid, 890))
    v2 = _revisar(dono, oid, [_peca("Pastilha", 1, 600), _servico("Troca", 1, 400)])
    assert v2["efeitos"]["avisos"] == []
    p = _ver(dono, oid)
    assert (p["total"], p["pago"], p["emAberto"], p["quitado"]) == (1000, 890, 110, False)


def test_valor_que_muda_de_categoria_nao_cobra_em_dobro(dono):
    oid = _os_aprovada(dono, [_peca("P", 1, 100), _servico("S", 1, 100)])
    _ok(_receber(dono, oid, 200))
    v2 = _revisar(dono, oid, [_peca("P", 1, 150), _servico("S", 1, 50)])
    assert v2["efeitos"]["avisos"] == [{"codigo": "lancamento_pago", "categoria": "servicos"}]
    p = _ver(dono, oid)
    assert (p["total"], p["pago"], p["emAberto"]) == (200, 200, 0)


def test_revisao_parcial_divide_o_restante_pelo_que_falta(dono, db):
    oid = _os_aprovada(dono, [_peca("P", 1, 100), _servico("S", 1, 100)])
    _ok(_receber(dono, oid, 100))
    _revisar(dono, oid, [_peca("P", 1, 40), _servico("S", 1, 200)])
    assert _ver(dono, oid)["emAberto"] == 140
    assert [(c, v) for c, v, _, s in _linhas(db, oid) if s == "pendente"] == [("servicos", 140)]


def test_revisao_para_baixo_do_ja_pago_e_desfazer(dono):
    oid = _os_aprovada(dono, [_peca("P", 1, 500)])
    r1 = _ok(_receber(dono, oid, 300))["recebimentos"][0]["id"]
    _ok(_receber(dono, oid, 200, formaPagamento="dinheiro"))
    v2 = _revisar(dono, oid, [_peca("P", 1, 400)])
    assert v2["efeitos"]["avisos"] == [{"codigo": "lancamento_pago", "categoria": "pecas"}]
    p = _ver(dono, oid)
    assert (p["total"], p["pago"], p["emAberto"], p["quitado"]) == (400, 500, 0, True)
    # Desfaz os 300: sobram 200 recebidos de um orçamento de 400 → faltam 200 (não 300).
    p = _ok(dono.delete(f"/ordens/{oid}/pagamento/{r1}"))
    assert (p["total"], p["pago"], p["emAberto"]) == (400, 200, 200)


def test_desfazer_depois_de_recusar_nao_recria_cobranca(dono, db):
    oid = _os(dono)
    orc = _enviado(dono, oid, [_peca("P", 1, 500)])
    _aprovar(dono, orc)
    rid = _ok(_receber(dono, oid, 200))["recebimentos"][0]["id"]
    assert dono.post(f"/orcamentos/{orc['id']}/recusar", format="json").status_code == 200
    p = _ok(dono.delete(f"/ordens/{oid}/pagamento/{rid}"))
    assert (p["total"], p["pago"], p["emAberto"]) == (0, 0, 0) and _linhas(db, oid) == []


# ── reserva de caixa ─────────────────────────────────────────────────────────

@pytest.mark.parametrize("escopo", ["servicos", "pecas", "ambos"])
def test_previa_bate_com_a_reserva_gravada(dono, db, escopo):
    oid = _os_aprovada(dono)
    _liga_reserva(db, 20, escopo)
    previa = _ok(dono.get(f"/ordens/{oid}/pagamento/previa?valor=333.33&taxa=9.99"))
    assert previa["liquido"] == 323.34 and previa["emAbertoDepois"] == 556.67
    assert _reserva_total(db) == 0 and _ver(dono, oid)["pago"] == 0       # prévia não grava
    rid = _ok(_receber(dono, oid, 333.33, taxa=9.99, formaPagamento="credito"))["recebimentos"][0]["id"]
    assert previa["reserva"] == {"percentual": 20, "valor": _reserva_total(db)}
    _ok(dono.delete(f"/ordens/{oid}/pagamento/{rid}"))
    assert _reserva_total(db) == 0


def test_previa_sem_reserva_e_com_erros(dono):
    oid = _os_aprovada(dono)
    assert _ok(dono.get(f"/ordens/{oid}/pagamento/previa?valor=890"))["reserva"] is None
    r = dono.get(f"/ordens/{oid}/pagamento/previa?valor=900")
    assert r.status_code == 409 and r.json()["codigo"] == "valor_acima_do_aberto"
    assert dono.get(f"/ordens/{oid}/pagamento/previa?valor=abc").status_code == 422
    assert dono.get(f"/ordens/{oid}/pagamento/previa?valor=10&taxa=10").status_code == 422


# ── permissões, oficina e banco sem a migration ──────────────────────────────

@pytest.mark.parametrize("cargo,ver,editar", [
    ("dono", True, True), ("gerente", True, True), ("mecanico", False, False), ("atendente", False, False),
])
def test_permissoes_do_pagamento(dono, cargo, ver, editar):
    oid = _os_aprovada(dono)
    api = _cliente(cargo)
    assert api.get(f"/ordens/{oid}/pagamento").status_code == (200 if ver else 403)
    assert api.get(f"/ordens/{oid}/pagamento/previa?valor=1").status_code == (200 if ver else 403)
    assert _receber(api, oid, 1).status_code == (200 if editar else 403)
    if not editar:
        assert api.delete(f"/ordens/{oid}/pagamento/{uuid.uuid4()}").status_code == 403


def test_outra_oficina_recebe_404_em_tudo(dono):
    oid = _os_aprovada(dono)
    rid = _ok(_receber(dono, oid, 100))["recebimentos"][0]["id"]
    outro = _cliente("dono", OFICINA_B)
    assert outro.get(f"/ordens/{oid}/pagamento").status_code == 404
    assert outro.get(f"/ordens/{oid}/pagamento/previa?valor=1").status_code == 404
    assert _receber(outro, oid, 1).status_code == 404
    assert outro.delete(f"/ordens/{oid}/pagamento/{rid}").status_code == 404
    assert _entregar(outro, oid).status_code == 404
    assert _ver(dono, oid)["pago"] == 100


@pytest.mark.parametrize("operacao,objeto,codigo", [
    ("select", "os_recebimentos", "PGRST205"), ("rpc", "os_pagamento_registrar", "PGRST202"),
])
def test_sem_a_migration_503(dono, fake, operacao, objeto, codigo):
    oid = _os_aprovada(dono)
    fake.falhar_em[(operacao, objeto)] = codigo
    r = dono.get(f"/ordens/{oid}/pagamento") if operacao == "select" else _receber(dono, oid, 10)
    assert r.status_code == 503 and "0012_os_pagamento_entrega.sql" in r.json()["detail"]


def test_sem_a_migration_a_entrega_da_503_e_o_fechamento_segue(dono, db, fake):
    oid = _finalizada(dono, db)
    fake.falhar_em[("rpc", "os_registrar_entrega")] = "PGRST202"
    assert _entregar(dono, oid, confirmarSaldoAberto=True).status_code == 503
    assert _ok(dono.get(f"/ordens/{oid}/fechamento"))["entrega"] is None


# ── entrega ──────────────────────────────────────────────────────────────────

def _finalizada(api, db):
    oid = _os_aprovada(api)
    _forca_os(db, oid, "finalizada")
    db.cursor().execute(
        "update ordens set payload = jsonb_set(payload::jsonb, '{os_header,os_date}', '\"2026-10-10\"')::text "
        "where id=%s", (oid,))
    return oid


def _entregar(api, oid, **kw):
    corpo = {"data": HOJE_ISO, "hora": "17:00", "kmSaida": "32152", "confirmarSaldoAberto": False, **kw}
    return api.post(f"/ordens/{oid}/entrega", corpo, format="json")


def test_entrega_com_saldo_pede_confirmacao(dono, db):
    oid = _finalizada(dono, db)
    r = _entregar(dono, oid)
    assert r.status_code == 409 and r.json()["codigo"] == "saldo_em_aberto" and "890" not in r.json()["detail"]
    f = _ok(_entregar(dono, oid, confirmarSaldoAberto=True))
    assert f["entrega"] == {"data": HOJE_ISO, "hora": "17:00", "kmSaida": "32152",
                            "registradaPorNome": f["entrega"]["registradaPorNome"]}
    assert f["quitado"] is False
    assert _ver(dono, oid)["podeReceber"]            # entregou e ainda pode receber


def test_entrega_de_os_quitada_e_reenvio(dono, db):
    oid = _finalizada(dono, db)
    _ok(_receber(dono, oid, 890))
    assert _ok(_entregar(dono, oid, kmSaida=""))["entrega"]["kmSaida"] == ""
    assert _ok(_entregar(dono, oid, kmSaida=""))["quitado"] is True       # mesmo envio: ok
    r = _entregar(dono, oid, hora="18:00")
    assert r.status_code == 409 and r.json()["codigo"] == "entrega_ja_registrada"


def test_entrega_so_com_os_finalizada(dono, db):
    oid = _os_aprovada(dono)
    r = _entregar(dono, oid, confirmarSaldoAberto=True)
    assert r.status_code == 409 and r.json()["codigo"] == "os_status"


@pytest.mark.parametrize("mudanca,campo", [
    ({"data": "2026-10-13"}, "data"), ({"data": "2026-10-09"}, "data"), ({"data": ""}, "data"),
    ({"hora": "25:00"}, "hora"), ({"hora": ""}, "hora"), ({"kmSaida": "123456789"}, "kmSaida"),
])
def test_entrega_422(dono, db, mudanca, campo):
    r = _entregar(dono, _finalizada(dono, db), **mudanca)
    assert r.status_code == 422 and campo in r.json(), r.content


@pytest.mark.parametrize("cargo,codigo", [("gerente", 200), ("mecanico", 200), ("atendente", 403)])
def test_permissao_da_entrega_segue_ordens_editar(dono, db, cargo, codigo):
    from orders.rbac import permissoes_do_cargo
    assert ("ordens.editar" in permissoes_do_cargo(cargo)) is (codigo == 200)
    assert _entregar(_cliente(cargo), _finalizada(dono, db), confirmarSaldoAberto=True).status_code == codigo


def test_fechamento_diz_quitado_para_quem_nao_ve_valores(dono, db):
    oid = _finalizada(dono, db)
    mec = _cliente("mecanico")
    f = _ok(mec.get(f"/ordens/{oid}/fechamento"))
    assert f["quitado"] is False and "financeiro" not in f
    _ok(_receber(dono, oid, 890))
    assert _ok(mec.get(f"/ordens/{oid}/fechamento"))["quitado"] is True


def test_pdf_final_e_salvar_a_os_usam_a_entrega(dono, db):
    oid = _finalizada(dono, db)
    _ok(_entregar(dono, oid, confirmarSaldoAberto=True))
    cur = db.cursor()
    cur.execute("select * from ordens where id=%s", (oid,))
    ordem = dict(zip([c[0] for c in cur.description], cur.fetchone()))
    ordem["entrega_data"] = ordem["entrega_data"].isoformat()
    dados = fechamento_views.dados_do_relatorio_final(OFICINA_A, ordem)
    assert dados["saida"] == {"data": HOJE_ISO, "hora": "17:00"} and dados["veiculo"]["km_saida"] == "32152"
    # OS antiga, sem entrega registrada: continuam valendo os dados de saída do checklist.
    antiga = {**ordem, "entrega_data": None,
              "payload": {"tecnico": {"data_saida": "2026-01-02", "hora_saida": "09:00", "km_saida": "10"}}}
    dados = fechamento_views.dados_do_relatorio_final(OFICINA_A, antiga)
    assert dados["saida"] == {"data": "2026-01-02", "hora": "09:00"} and dados["veiculo"]["km_saida"] == "10"


def test_apagar_a_os_com_recebimento(dono, db):
    oid = _os_aprovada(dono)
    _ok(_receber(dono, oid, 400))
    assert dono.delete(f"/ordens/{oid}").status_code == 200
    assert sorted((s, v) for _, v, _, s in _linhas(db, oid)) == [("pago", 130.34), ("pago", 269.66)]
    cur = db.cursor()
    cur.execute("select count(*) from os_recebimentos")
    assert cur.fetchone()[0] == 0


def test_resumo_do_financeiro_nao_muda_com_o_parcial(dono):
    _os_aprovada(dono)
    oid = _os_aprovada(dono)
    url = "/financeiro/resumo?de=2026-10-01&ate=2026-10-31"
    antes = _ok(dono.get(url))
    _ok(_receber(dono, oid, 400))
    depois = _ok(dono.get(url))
    assert depois["faturamento"] == antes["faturamento"] == 1780
    assert depois["recebido"] == 400 and depois["a_receber"] == 1380


# ── tela Financeiro mexendo na cobrança (achados da revisão) ─────────────────

def _id_da_cobranca(db, oid):
    cur = db.cursor()
    cur.execute("select id::text from financeiro_transacoes where ordem_servico_id=%s and status='pendente'", (oid,))
    return cur.fetchone()[0]


@pytest.mark.parametrize("metodo,valor_recebido", [
    ("delete", 600), ("patch", 600), ("patch", 200), ("delete", 200),
])
def test_edicao_no_financeiro_nao_sobrescreve_recebimento_simultaneo(
        dono, db, fake, pg_dsn, metodo, valor_recebido):
    oid = _os_aprovada(dono, [_peca("P", 1, 600)])
    tid = _id_da_cobranca(db, oid)
    original = fake.table
    feito = []

    def tabela(nome):
        consulta = original(nome)
        atualizar = consulta.update

        def update(dados):
            if nome == "financeiro_transacoes" and not feito:   # entre a leitura e a gravação da tela
                feito.append(True)
                outro = FakeSupabase(pg_dsn)
                outro.rpc("os_pagamento_registrar", {
                    "p_oficina_doc": OFICINA_A, "p_ordem_id": oid, "p_os_permitidos": ["aprovada"],
                    "p_valor": valor_recebido, "p_taxa": 0, "p_forma": "pix", "p_data": HOJE_ISO,
                    "p_chave": "no-meio-12345", "p_nome": "x"}).execute()
                outro.close()
            return atualizar(dados)
        consulta.update = update
        return consulta

    fake.table = tabela
    url = f"/financeiro/transacoes/{tid}"
    r = dono.delete(url) if metodo == "delete" else dono.patch(
        url, {"valor": 600, "status": "pendente", "descricao": "x"}, format="json")
    fake.table = original
    assert feito and r.status_code == 409 and r.json()["codigo"] == "lancamento_mudou", r.content
    p = _ver(dono, oid)
    assert (p["total"], p["pago"]) == (600, valor_recebido)


@pytest.mark.parametrize("acao", ["parcial", "revisao", "desfazer"])
def test_taxa_digitada_na_cobranca_pendente_nao_quebra(dono, db, acao):
    oid = _os_aprovada(dono, [_peca("P", 1, 600)])
    rid = None
    if acao == "desfazer":
        rid = _ok(_receber(dono, oid, 500))["recebimentos"][0]["id"]
        _revisar(dono, oid, [_peca("P", 1, 400)])
        _revisar(dono, oid, [_peca("P", 1, 600)])
    r = dono.patch(f"/financeiro/transacoes/{_id_da_cobranca(db, oid)}", {"taxa": 20}, format="json")
    assert r.status_code == 200, r.content
    if acao == "parcial":
        assert _ok(_receber(dono, oid, 590))["emAberto"] == 10
    elif acao == "revisao":
        _revisar(dono, oid, [_peca("P", 1, 10)])
        assert _ver(dono, oid)["emAberto"] == 10
    else:
        assert _ok(dono.delete(f"/ordens/{oid}/pagamento/{rid}"))["emAberto"] == 600
    assert all(t == 0 for _, _, t, s in _linhas(db, oid) if s == "pendente")


def test_cobranca_do_orcamento_nao_troca_de_categoria(dono, db):
    oid = _os_aprovada(dono, [_peca("P", 1, 600)])
    r = dono.patch(f"/financeiro/transacoes/{_id_da_cobranca(db, oid)}", {"categoria": "outros"}, format="json")
    assert r.status_code == 409, r.content
