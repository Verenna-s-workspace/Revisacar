"""
Pagamento dentro da OS e entrega do veículo (migration 0012).

Rotas:
  GET    /ordens/<id>/pagamento                    (financeiro.ver)    situação e recebimentos
  GET    /ordens/<id>/pagamento/previa?valor&taxa  (financeiro.ver)    o que o recebimento vai fazer (não grava)
  POST   /ordens/<id>/pagamento                    (financeiro.editar) {valor, taxa?, formaPagamento, data, chave}
  DELETE /ordens/<id>/pagamento/<recebimentoId>    (financeiro.editar) desfaz um lançado por engano
  POST   /ordens/<id>/entrega                      (ordens.editar)     {data, hora, kmSaida?, confirmarSaldoAberto?}

A cobrança é a do orçamento (`financeiro_transacoes`, origem 'orcamento'): pago = soma das linhas pagas,
em aberto = soma das pendentes. Lançamento manual ligado à OS pela tela Financeiro NÃO entra aqui.

Quem grava são as funções SQL (travam a OS: dois cliques ou dois aparelhos não duplicam). A divisão do
recebimento entre peças e serviços tem uma fonte só, `os_pagamento_ratear`, usada também na prévia.

Pagamento e entrega são independentes: não existe status "paga" nem "entregue" na OS. Pode receber a partir
de 'aprovada' (sinal) e entregar só 'finalizada'; com saldo, a entrega pede confirmação.
"""
import logging
from datetime import date, datetime
from decimal import Decimal
from zoneinfo import ZoneInfo

from postgrest.exceptions import APIError
from rest_framework import status as http_status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from . import ordem_status as os_status
from .estoque_views import _corpo_valido, _jsonb, _negado, _nao_encontrado, _num, _uuid_valido
from .fechamento_views import _ordem, resumo_do_fechamento
from .orcamento_views import _centavos, _hoje, _payload_da_ordem
from .reserva_views import _ler_config
from .serializers import EntregaOSSerializer, PagamentoOSSerializer, PreviaPagamentoSerializer
from .views import supabase, require_auth, _oficina_doc_do_token, _now

logger = logging.getLogger(__name__)

TZ_OFICINA = ZoneInfo("America/Sao_Paulo")   # mesma zona em que a função SQL grava data_pagamento

PODE_RECEBER = (os_status.APROVADA, os_status.EM_EXECUCAO, os_status.AGUARDANDO, os_status.FINALIZADA)

OBJETO_AUSENTE = ("42P01", "PGRST205", "42883", "PGRST202", "42703", "PGRST204")
MSG_MIGRACAO = ("O pagamento pela OS e a entrega ainda não existem no banco. "
                "Rode backend/sql/migrations/0012_os_pagamento_entrega.sql no SQL Editor do Supabase "
                "(antes dele: orcamentos.sql, ordens_execucao.sql e as migrations 0008 e 0009).")

STATUS_POR_CODIGO = {
    "nao_encontrado": http_status.HTTP_404_NOT_FOUND,
    "taxa_invalida": http_status.HTTP_422_UNPROCESSABLE_ENTITY,
}


def _precisa_da_migracao(view_func):
    def wrapper(request, *args, **kwargs):
        try:
            return view_func(request, *args, **kwargs)
        except APIError as e:
            codigo = getattr(e, "code", None)
            if codigo in OBJETO_AUSENTE:
                logger.error("Pagamento: objeto do banco ausente (%s): %s", codigo, getattr(e, "message", e))
                return Response({"detail": MSG_MIGRACAO}, status=http_status.HTTP_503_SERVICE_UNAVAILABLE)
            if codigo == "42501":
                logger.error("Pagamento: permissão negada no banco. A SUPABASE_KEY precisa ser a service_role.")
                return Response(
                    {"detail": "O backend não tem permissão para acessar o banco. Confira a chave no supabase.env."},
                    status=http_status.HTTP_500_INTERNAL_SERVER_ERROR,
                )
            logger.exception("Pagamento: erro do banco (%s)", codigo)
            return Response({"detail": "Erro ao acessar o banco de dados."},
                            status=http_status.HTTP_500_INTERNAL_SERVER_ERROR)
    wrapper.__name__ = view_func.__name__
    return wrapper


def _falha(resultado: dict) -> Response:
    codigo = resultado.get("codigo")
    return Response(
        {"detail": resultado.get("mensagem") or "Não foi possível concluir.", "codigo": codigo},
        status=STATUS_POR_CODIGO.get(codigo, http_status.HTTP_409_CONFLICT),
    )


def _erro_422(erros) -> Response:
    return Response(erros, status=http_status.HTTP_422_UNPROCESSABLE_ENTITY)


def _contexto(request, ordem_id: str, permissao: str):
    """(oficina_doc, ordem, None) ou (None, None, resposta de erro)."""
    negado = _negado(request, permissao)
    if negado:
        return None, None, negado
    oficina_doc = _oficina_doc_do_token(request.admin)
    ordem = _ordem(oficina_doc, ordem_id)
    if ordem is None:
        return None, None, _nao_encontrado("OS não encontrada.")
    return oficina_doc, ordem, None


# ── Leitura ───────────────────────────────────────────────────────────────────

def _soma(linhas) -> Decimal:
    return sum((Decimal(str(l["valor"])) for l in linhas), Decimal("0"))


def _data_do_pagamento(linha: dict) -> str:
    bruto = linha.get("data_pagamento")
    if bruto:
        try:
            quando = datetime.fromisoformat(str(bruto).replace("Z", "+00:00"))
            if quando.tzinfo:
                quando = quando.astimezone(TZ_OFICINA)
            return quando.date().isoformat()
        except ValueError:
            pass
    return str(linha.get("data_competencia") or "")[:10]


def pagamento_para_api(oficina_doc: str, ordem: dict) -> dict:
    ordem_id = ordem["id"]
    # A tabela de recebimentos vem primeiro: sem a 0012, o erro (→ 503) sai daqui.
    recebimentos = supabase.table("os_recebimentos").select("*").eq("oficina_doc", oficina_doc) \
        .eq("ordem_id", ordem_id).eq("status", "ativo").order("data").order("created_at").execute().data or []
    linhas = supabase.table("financeiro_transacoes").select("*").eq("oficina_doc", oficina_doc) \
        .eq("ordem_servico_id", ordem_id).eq("origem", "orcamento").neq("status", "cancelado") \
        .order("created_at").order("id").execute().data or []

    pagas = [l for l in linhas if l["status"] == "pago"]
    pago, em_aberto = _soma(pagas), _soma(l for l in linhas if l["status"] == "pendente")
    total = pago + em_aberto
    if em_aberto == 0 and pago > 0:
        # Revisão para baixo depois de receber: o total é o do orçamento, não o que entrou.
        vigente = supabase.table("orcamentos").select("total,status").eq("oficina_doc", oficina_doc) \
            .eq("ordem_id", ordem_id).in_("status", ["enviado", "aprovado"]) \
            .order("versao", desc=True).limit(1).execute().data
        if vigente and Decimal(str(vigente[0]["total"])) < pago:
            total = Decimal(str(vigente[0]["total"]))

    lista = [{
        "id": str(r["id"]), "valor": _num(r["valor"]), "taxa": _num(r["taxa"]),
        "formaPagamento": r["forma_pagamento"], "data": str(r["data"])[:10],
        "registradoPorNome": r.get("registrado_por_nome") or "",
    } for r in recebimentos]
    # Pagamento marcado direto na tela Financeiro (sem recebimento): aparece como um recebimento.
    lista += [{
        "id": str(l["id"]), "valor": _num(l["valor"]), "taxa": _num(l.get("taxa") or 0),
        "formaPagamento": l.get("forma_pagamento") or "", "data": _data_do_pagamento(l),
        "registradoPorNome": "",
    } for l in pagas if not l.get("recebimento_id")]
    lista.sort(key=lambda r: r["data"])

    return {
        "total": _num(_centavos(total)),
        "pago": _num(_centavos(pago)),
        "emAberto": _num(_centavos(em_aberto)),
        "quitado": em_aberto == 0 and pago > 0,
        "podeReceber": em_aberto > 0 and (ordem.get("status") or os_status.RASCUNHO) in PODE_RECEBER,
        "recebimentos": lista,
    }


def _reserva_prevista(oficina_doc: str, partes: list):
    """Mesma conta do gatilho `reserva_sincronizar` (0009): líquido de cada linha paga × percentual."""
    cfg = _ler_config(oficina_doc)
    if not cfg["ativa"] or not cfg["percentual"]:
        return None
    percentual = Decimal(str(cfg["percentual"]))
    categorias = {"servicos": ("servicos",), "pecas": ("pecas",), "ambos": ("servicos", "pecas")}.get(cfg["escopo"], ())
    valor = sum(
        (_centavos((Decimal(str(p["parte"])) - Decimal(str(p["parte_taxa"]))) * percentual / 100)
         for p in partes if p["categoria"] in categorias),
        Decimal("0"),
    )
    return {"percentual": cfg["percentual"], "valor": _num(valor)} if valor > 0 else None


# ── Rotas ─────────────────────────────────────────────────────────────────────

@api_view(["GET", "POST"])
@require_auth
@_precisa_da_migracao
def pagamento(request, ordem_id):
    permissao = "financeiro.ver" if request.method == "GET" else "financeiro.editar"
    oficina_doc, ordem, erro = _contexto(request, ordem_id, permissao)
    if erro:
        return erro
    if request.method == "GET":
        return Response(pagamento_para_api(oficina_doc, ordem))

    if not _corpo_valido(request):
        return Response({"detail": "Corpo da requisição inválido."}, status=http_status.HTTP_400_BAD_REQUEST)
    hoje, erro = _hoje(request)
    if erro:
        return erro
    serializer = PagamentoOSSerializer(data=request.data, context={"hoje": hoje})
    if not serializer.is_valid():
        return _erro_422(serializer.errors)
    dados = serializer.validated_data

    resultado = _jsonb(supabase.rpc("os_pagamento_registrar", {
        "p_oficina_doc": oficina_doc,
        "p_ordem_id": ordem_id,
        "p_os_permitidos": list(PODE_RECEBER),
        "p_valor": str(dados["valor"]),
        "p_taxa": str(dados["taxa"]),
        "p_forma": dados["formaPagamento"],
        "p_data": dados["data"].isoformat(),
        "p_chave": dados["chave"],
        "p_nome": request.admin.get("nome", ""),
    }).execute().data)
    if not resultado["ok"]:
        return _falha(resultado)
    return Response(pagamento_para_api(oficina_doc, ordem))


@api_view(["GET"])
@require_auth
@_precisa_da_migracao
def pagamento_previa(request, ordem_id):
    oficina_doc, ordem, erro = _contexto(request, ordem_id, "financeiro.ver")
    if erro:
        return erro
    serializer = PreviaPagamentoSerializer(data=request.query_params.dict())
    if not serializer.is_valid():
        return _erro_422(serializer.errors)
    valor, taxa = serializer.validated_data["valor"], serializer.validated_data["taxa"]

    em_aberto = Decimal(str(pagamento_para_api(oficina_doc, ordem)["emAberto"]))
    if em_aberto <= 0:
        return _falha({"codigo": "nada_em_aberto", "mensagem": "Não há valor em aberto nesta OS."})
    if valor > em_aberto:
        return _falha({"codigo": "valor_acima_do_aberto",
                       "mensagem": "O valor é maior do que o que está em aberto nesta OS."})

    partes = _jsonb(supabase.rpc("os_pagamento_ratear", {
        "p_oficina_doc": oficina_doc, "p_ordem_id": ordem_id,
        "p_valor": str(valor), "p_taxa": str(taxa),
    }).execute().data) or []
    if sum((Decimal(str(p["parte_taxa"])) for p in partes), Decimal("0")) != taxa:
        return _falha({"codigo": "taxa_invalida",
                       "mensagem": "A taxa é alta demais para este recebimento. Confira o valor da taxa."})
    return Response({
        "liquido": _num(_centavos(valor - taxa)),
        "emAbertoDepois": _num(_centavos(em_aberto - valor)),
        "reserva": _reserva_prevista(oficina_doc, partes),
    })


@api_view(["DELETE"])
@require_auth
@_precisa_da_migracao
def pagamento_recebimento(request, ordem_id, recebimento_id):
    oficina_doc, ordem, erro = _contexto(request, ordem_id, "financeiro.editar")
    if erro:
        return erro
    if not _uuid_valido(recebimento_id):
        return _nao_encontrado("Recebimento não encontrado.")
    resultado = _jsonb(supabase.rpc("os_pagamento_desfazer", {
        "p_oficina_doc": oficina_doc,
        "p_ordem_id": ordem_id,
        "p_id": recebimento_id,
        "p_nome": request.admin.get("nome", ""),
    }).execute().data)
    if not resultado["ok"]:
        return _falha(resultado)
    return Response(pagamento_para_api(oficina_doc, ordem))


def _data_de_entrada(ordem: dict):
    bruto = (_payload_da_ordem(ordem).get("os_header") or {}).get("os_date")
    try:
        return date.fromisoformat(str(bruto))
    except ValueError:
        return None


@api_view(["POST"])
@require_auth
@_precisa_da_migracao
def entrega(request, ordem_id):
    oficina_doc, ordem, erro = _contexto(request, ordem_id, "ordens.editar")
    if erro:
        return erro
    if not _corpo_valido(request):
        return Response({"detail": "Corpo da requisição inválido."}, status=http_status.HTTP_400_BAD_REQUEST)
    hoje, erro = _hoje(request)
    if erro:
        return erro
    serializer = EntregaOSSerializer(
        data=request.data, context={"hoje": hoje, "entrada": _data_de_entrada(ordem)},
    )
    if not serializer.is_valid():
        return _erro_422(serializer.errors)
    dados = serializer.validated_data

    resultado = _jsonb(supabase.rpc("os_registrar_entrega", {
        "p_oficina_doc": oficina_doc,
        "p_ordem_id": ordem_id,
        "p_data": dados["data"].isoformat(),
        "p_hora": dados["hora"],
        "p_km": dados["kmSaida"],
        "p_confirmar": dados["confirmarSaldoAberto"],
        "p_nome": request.admin.get("nome", ""),
        "p_agora": _now(),
    }).execute().data)
    if not resultado["ok"]:
        return _falha(resultado)
    return Response(resumo_do_fechamento(request, oficina_doc, _ordem(oficina_doc, ordem_id)))
