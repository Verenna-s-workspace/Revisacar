import uuid
import base64
import urllib.parse
import hmac
import json
import logging
import re
import secrets
import time
from datetime import datetime

logger = logging.getLogger(__name__)

from django.conf import settings
from django.core.mail import send_mail
from rest_framework.decorators import api_view, parser_classes
from rest_framework.parsers import MultiPartParser
from rest_framework.response import Response
from rest_framework import status
from rest_framework.exceptions import ValidationError
from postgrest.exceptions import APIError
from supabase import create_client

from .serializers import (
    OrdemServicoSerializer, AdminSerializer, AdminLoginSerializer,
    FuncionarioSerializer, FuncionarioPinLoginSerializer, pwhash, valhash,
    validate_pin_format,
)
from .rbac import permissoes_do_cargo, FUNCIONARIO_CARGOS
from . import ordem_status as os_status
from .auth_store import SupabaseAuthStore

# ── Supabase client (singleton) ───────────────────────────────────────────────

supabase = create_client(settings.SUPABASE_URL, settings.SUPABASE_KEY)
BUCKET = settings.SUPABASE_BUCKET
MAX_FOTO_SIZE_BYTES = settings.MAX_FOTO_SIZE_BYTES
ACCESS_TOKEN_LIFETIME_SECONDS = 15 * 60
REFRESH_TOKEN_LIFETIME_SECONDS = 7 * 24 * 60 * 60
RESET_TOKEN_LIFETIME_SECONDS = 15 * 60
JWT_ALGORITHM = 'HS256'

# Sessões e rate-limiting são persistidos no Supabase (ver orders/auth_store.py) —
# antes viviam em dicts na memória, que quebravam a cada restart e não escalavam
# para múltiplas instâncias.
auth_store = SupabaseAuthStore(supabase)

MAX_RESET_REQUESTS = 5
RESET_REQUEST_WINDOW_SECONDS = 60 * 60
MIN_RESET_REQUEST_INTERVAL_SECONDS = 20

# PIN é um segredo curto (6 dígitos = 1 milhão de combinações) — sem
# bloqueio, é força-bruta trivial. 5 tentativas erradas / 15 min por
# funcionário, independente de quem está tentando.
MAX_PIN_ATTEMPTS = 5
PIN_ATTEMPT_WINDOW_SECONDS = 15 * 60


# ── Helpers ───────────────────────────────────────────────────────────────────

def _b64url_encode(value: bytes) -> str:
    return base64.urlsafe_b64encode(value).rstrip(b'=').decode('utf-8')


def _b64url_decode(value: str) -> bytes:
    padding = '=' * (-len(value) % 4)
    return base64.urlsafe_b64decode(value + padding)


def make_jwt(payload: dict, ttl_seconds: int) -> str:
    header = {'alg': JWT_ALGORITHM, 'typ': 'JWT'}
    body = {**payload, 'exp': int(time.time()) + ttl_seconds}
    header_b64 = _b64url_encode(json.dumps(header, separators=(',', ':')).encode('utf-8'))
    body_b64 = _b64url_encode(json.dumps(body, separators=(',', ':')).encode('utf-8'))
    signature = hmac.new(settings.SECRET_KEY.encode('utf-8'), f'{header_b64}.{body_b64}'.encode('utf-8'), digestmod='sha256').digest()
    signature_b64 = _b64url_encode(signature)
    return f'{header_b64}.{body_b64}.{signature_b64}'


def decode_jwt(token: str) -> dict | None:
    try:
        header_b64, payload_b64, signature_b64 = token.split('.')
        expected = hmac.new(settings.SECRET_KEY.encode('utf-8'), f'{header_b64}.{payload_b64}'.encode('utf-8'), digestmod='sha256').digest()
        actual = _b64url_decode(signature_b64)
        if not hmac.compare_digest(actual, expected):
            return None
        payload = json.loads(_b64url_decode(payload_b64).decode('utf-8'))
        if int(time.time()) > int(payload.get('exp', 0)):
            return None
        return payload
    except Exception:
        return None


def _now():
    # Com fuso (+00:00, -03:00...). Antes era `datetime.now().isoformat()`, sem
    # fuso — ambíguo pra qualquer relatório por dia. Linhas antigas continuam
    # sem fuso e são lidas como horário do servidor (ver relatorios_views).
    return datetime.now().astimezone().isoformat()


def _ordens_precisam_do_sql(view_func):
    """Se `ordens.oficina_doc` ainda não existe (ordens_oficina.sql não foi
    rodado), responde 503 com a instrução em vez de um 500 genérico."""
    def wrapper(request, *args, **kwargs):
        try:
            return view_func(request, *args, **kwargs)
        except APIError as e:
            codigo = getattr(e, "code", None)
            if codigo in ("42703", "PGRST204") or "oficina_doc" in str(getattr(e, "message", "")):
                logger.error("Ordens: coluna oficina_doc ausente (%s): %s", codigo, getattr(e, "message", e))
                return Response(
                    {"detail": "A tabela de ordens ainda não tem a coluna da oficina. "
                               "Rode backend/sql/ordens_oficina.sql no SQL Editor do Supabase."},
                    status=status.HTTP_503_SERVICE_UNAVAILABLE,
                )
            raise
    wrapper.__name__ = view_func.__name__
    return wrapper


def _get_ordem_or_404(ordem_id: str, oficina_doc: str):
    """Busca a ordem DESTA oficina; retorna (row, None) ou (None, Response 404).
    Ordem de outra oficina é 404 de propósito — não revela que o id existe."""
    res = (
        supabase.table("ordens").select("*")
        .eq("id", ordem_id).eq("oficina_doc", oficina_doc)
        .execute()
    )
    if not res.data:
        return None, Response({"detail": "Não encontrada"}, status=status.HTTP_404_NOT_FOUND)
    return res.data[0], None


def _get_admin_by_doc(doc: str):
    res = supabase.table("admins").select("*").eq("doc", doc).limit(1).execute()
    return res.data[0] if res.data else None


def _get_admin_by_email(email: str):
    res = supabase.table("admins").select("*").eq("email", email.lower()).limit(1).execute()
    return res.data[0] if res.data else None


def _issue_tokens(admin: dict) -> dict:
    """Emite tokens pro DONO (conta admin, login por CNPJ). Dono sempre tem
    todas as permissões — por isso 'cargo': 'dono' e permissoes = tudo."""
    permissoes = permissoes_do_cargo("dono")
    payload = {
        "tipo": "dono",
        "nome": admin["nome"],
        "doc": admin["doc"],
        "oficina_doc": admin["doc"],  # dono é a própria oficina
        "cargo": "dono",
        "permissoes": permissoes,
    }
    access_token = make_jwt(payload, ACCESS_TOKEN_LIFETIME_SECONDS)
    refresh_token = secrets.token_urlsafe(32)
    auth_store.save_refresh_token(
        refresh_token,
        tipo="dono",
        doc=admin["doc"],
        nome=admin["nome"],
        expires_at=time.time() + REFRESH_TOKEN_LIFETIME_SECONDS,
    )
    return {
        "accessToken": access_token, "refreshToken": refresh_token,
        "nome": admin["nome"], "doc": admin["doc"],
        "tipo": "dono", "cargo": "dono", "permissoes": permissoes,
    }


def _issue_funcionario_tokens(funcionario: dict) -> dict:
    """Emite tokens pra um FUNCIONÁRIO (login por email, cargo limitado)."""
    permissoes = permissoes_do_cargo(funcionario["cargo"])
    payload = {
        "tipo": "funcionario",
        "id": funcionario["id"],
        "nome": funcionario["nome"],
        "email": funcionario["email"],
        "oficina_doc": funcionario["oficina_doc"],
        "cargo": funcionario["cargo"],
        "permissoes": permissoes,
    }
    access_token = make_jwt(payload, ACCESS_TOKEN_LIFETIME_SECONDS)
    refresh_token = secrets.token_urlsafe(32)
    auth_store.save_refresh_token(
        refresh_token,
        tipo="funcionario",
        funcionario_id=funcionario["id"],
        email=funcionario["email"],
        expires_at=time.time() + REFRESH_TOKEN_LIFETIME_SECONDS,
    )
    return {
        "accessToken": access_token, "refreshToken": refresh_token,
        "nome": funcionario["nome"], "email": funcionario["email"],
        "tipo": "funcionario", "cargo": funcionario["cargo"], "permissoes": permissoes,
    }


def _get_active_refresh(refresh_token: str) -> dict | None:
    return auth_store.get_active_refresh(refresh_token)


def _invalidate_refresh_token(refresh_token: str):
    auth_store.delete_refresh_token(refresh_token)


def _invalidate_refresh_tokens_for_doc(doc: str):
    auth_store.delete_refresh_tokens_for_doc(doc)


def _send_reset_email(email: str, token: str) -> bool:
    """Envia o link de redefinição via Resend. Retorna True se o e-mail saiu."""
    from .email import send_email

    frontend_url = (getattr(settings, 'FRONTEND_URL', '') or '').rstrip('/')
    if not frontend_url:
        logger.error("[PASSWORD RESET] FRONTEND_URL não configurada — e-mail NÃO enviado.")
        return False

    reset_link = f"{frontend_url}/reset-password?token={urllib.parse.quote(token, safe='')}"
    subject = 'Redefinição de senha Revisacar'
    minutos = RESET_TOKEN_LIFETIME_SECONDS // 60

    html_content = f"""
    <p>Olá,</p>
    <p>Recebemos uma solicitação para redefinir a senha da sua conta Revisacar.</p>
    <p>Use o link abaixo para escolher uma nova senha (válido por {minutos} minutos):</p>
    <p><a href="{reset_link}">{reset_link}</a></p>
    <p>Se você não solicitou esta alteração, ignore esta mensagem — sua senha continua a mesma.</p>
    <p>Atenciosamente,<br>Revisacar</p>
    """

    text_content = (
        'Olá,\n\n'
        'Recebemos uma solicitação para redefinir a senha da sua conta Revisacar.\n\n'
        f'Use o link abaixo para escolher uma nova senha (válido por {minutos} minutos):\n\n'
        f'{reset_link}\n\n'
        'Se você não solicitou esta alteração, ignore esta mensagem — sua senha continua a mesma.\n\n'
        'Atenciosamente,\nRevisacar'
    )

    return send_email(
        to=email,
        subject=subject,
        html=html_content,
        text=text_content,
    )


def _send_pin_email(email: str, nome: str, pin: str) -> bool:
    """Envia novo PIN via Resend. Retorna True se enviado."""
    from .email import send_email

    subject = 'Seu PIN de acesso Revisacar'

    html_content = f"""
    <p>Olá, {nome},</p>
    <p>Recebemos uma solicitação para recuperar o PIN de acesso à oficina.</p>
    <p>Seu novo PIN é: <strong>{pin}</strong></p>
    <p>Esse PIN substitui o anterior — use-o na tela de login.</p>
    <p>Se você não solicitou isso, avise o responsável pela oficina.</p>
    <p>Atenciosamente,<br>Revisacar</p>
    """

    text_content = (
        f'Olá, {nome},\n\n'
        'Recebemos uma solicitação para recuperar o PIN de acesso à oficina.\n\n'
        f'Seu novo PIN é: {pin}\n\n'
        'Esse PIN substitui o anterior — use-o na tela de login.\n\n'
        'Se você não solicitou isso, avise o responsável pela oficina.\n\n'
        'Atenciososamente,\nRevisacar'
    )

    return send_email(
        to=email,
        subject=subject,
        html=html_content,
        text=text_content,
    )


def _pin_attempt_allowed(funcionario_id: str) -> bool:
    return auth_store.pin_attempt_allowed(
        funcionario_id,
        max_attempts=MAX_PIN_ATTEMPTS,
        window_seconds=PIN_ATTEMPT_WINDOW_SECONDS,
    )


def _record_pin_attempt(funcionario_id: str):
    auth_store.record_pin_attempt(funcionario_id)


def _clear_pin_attempts(funcionario_id: str):
    auth_store.clear_pin_attempts(funcionario_id)


def _can_request_password_reset(email: str) -> bool:
    return auth_store.can_request_password_reset(
        email,
        max_requests=MAX_RESET_REQUESTS,
        window_seconds=RESET_REQUEST_WINDOW_SECONDS,
        min_interval_seconds=MIN_RESET_REQUEST_INTERVAL_SECONDS,
    )


def _require_auth(request):
    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        return None
    return decode_jwt(auth_header.split(" ", 1)[1])


def require_auth(view_func):
    def wrapper(request, *args, **kwargs):
        payload = _require_auth(request)
        if payload is None:
            return Response({"detail": "Token inválido ou expirado"}, status=status.HTTP_401_UNAUTHORIZED)
        request.admin = payload
        return view_func(request, *args, **kwargs)
    return wrapper


def require_permission(permissao: str):
    """Exige token válido E que o cargo do token tenha essa permissão.
    Uso: @require_permission("financeiro.ver") acima da view.
    Dono sempre passa, porque seu token já carrega todas as permissões."""
    def decorator(view_func):
        def wrapper(request, *args, **kwargs):
            payload = _require_auth(request)
            if payload is None:
                return Response({"detail": "Token inválido ou expirado"}, status=status.HTTP_401_UNAUTHORIZED)
            if permissao not in payload.get("permissoes", []):
                return Response({"detail": "Você não tem permissão para isso"}, status=status.HTTP_403_FORBIDDEN)
            request.admin = payload
            return view_func(request, *args, **kwargs)
        return wrapper
    return decorator


def _get_funcionario_by_email(email: str):
    res = supabase.table("funcionarios").select("*").eq("email", email.lower()).limit(1).execute()
    return res.data[0] if res.data else None


def _get_funcionario_by_id(funcionario_id: str):
    res = supabase.table("funcionarios").select("*").eq("id", funcionario_id).limit(1).execute()
    return res.data[0] if res.data else None


def _oficina_doc_do_token(payload: dict) -> str:
    """Doc da oficina a que o token pertence — funciona pra dono e funcionário."""
    return payload.get("oficina_doc") or payload.get("doc", "")


# ── Root ──────────────────────────────────────────────────────────────────────

from django.utils import timezone


@api_view(["GET"])
def root(request):
    return Response({
        "status": "online",
        "version": "2",
        "timestamp": timezone.now().isoformat(),
    })


@api_view(["GET"])
def cors_info(request):
    from django.conf import settings
    return Response({
        "CORS_ALLOW_ALL_ORIGINS": getattr(settings, "CORS_ALLOW_ALL_ORIGINS", None),
        "CORS_ALLOWED_ORIGINS": getattr(settings, "CORS_ALLOWED_ORIGINS", None),
    })


@api_view(["POST"])
def admin_signup(request):
    serializer = AdminSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_422_UNPROCESSABLE_ENTITY)

    dados = serializer.validated_data
    if _get_admin_by_doc(dados["doc"]):
        return Response(
            {"detail": "Este CNPJ já está cadastrado. Entre na sua conta ou use \"Esqueci minha senha\"."},
            status=status.HTTP_409_CONFLICT,
        )
    if _get_admin_by_email(dados["email"]):
        return Response(
            {"detail": "Este e-mail já está cadastrado. Use outro e-mail ou entre na sua conta."},
            status=status.HTTP_409_CONFLICT,
        )

    try:
        supabase.table("admins").insert({
            "nome": dados["nome"],
            "doc": dados["doc"],
            "email": dados["email"],
            "pwhash": pwhash(dados["senha"]),
            "created_at": _now(),
        }).execute()
    except APIError as e:
        # Duas pessoas cadastrando o mesmo CNPJ/e-mail ao mesmo tempo: a checagem acima
        # passou para as duas e o banco barrou a segunda. Mesma resposta de antes, em vez de um 500.
        logger.warning("Cadastro de admin barrado pelo banco (%s): %s", getattr(e, "code", None), getattr(e, "message", e))
        if getattr(e, "code", None) == "23505":
            campo_email = "email" in str(getattr(e, "message", "")).lower()
            return Response(
                {"detail": "Este e-mail já está cadastrado. Use outro e-mail ou entre na sua conta." if campo_email
                           else "Este CNPJ já está cadastrado. Entre na sua conta ou use \"Esqueci minha senha\"."},
                status=status.HTTP_409_CONFLICT,
            )
        return Response(
            {"detail": "Não foi possível criar a conta agora. Tente de novo em instantes."},
            status=status.HTTP_503_SERVICE_UNAVAILABLE,
        )

    admin = _get_admin_by_doc(dados["doc"])
    tokens = _issue_tokens(admin)
    return Response(tokens, status=status.HTTP_201_CREATED)


@api_view(["POST"])
def admin_login(request):
    serializer = AdminLoginSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_422_UNPROCESSABLE_ENTITY)

    dados = serializer.validated_data
    admin = _get_admin_by_doc(dados["doc"])
    if not admin or not valhash(dados["senha"], admin.get("pwhash", "")):
        return Response({"detail": "CNPJ ou senha incorretos"}, status=status.HTTP_401_UNAUTHORIZED)

    tokens = _issue_tokens(admin)
    return Response(tokens)


@api_view(["POST"])
def admin_refresh(request):
    """Reemite tokens a partir de um refresh token válido — funciona tanto
    pra login de dono quanto de funcionário (olha o 'tipo' salvo na sessão)."""
    refresh_token = request.data.get("refreshToken")
    if not refresh_token:
        return Response({"detail": "refreshToken obrigatório"}, status=status.HTTP_400_BAD_REQUEST)

    session = _get_active_refresh(refresh_token)
    if not session:
        return Response({"detail": "Refresh token inválido ou expirado"}, status=status.HTTP_401_UNAUTHORIZED)

    _invalidate_refresh_token(refresh_token)

    if session.get("tipo") == "funcionario":
        funcionario = _get_funcionario_by_id(session["id"])
        if not funcionario or not funcionario.get("ativo", True):
            return Response({"detail": "Funcionário não encontrado ou inativo"}, status=status.HTTP_404_NOT_FOUND)
        return Response(_issue_funcionario_tokens(funcionario))

    admin = _get_admin_by_doc(session["doc"])
    if not admin:
        return Response({"detail": "Admin não encontrado"}, status=status.HTTP_404_NOT_FOUND)
    return Response(_issue_tokens(admin))


@api_view(["POST"])
def admin_logout(request):
    refresh_token = request.data.get("refreshToken")
    if refresh_token:
        _invalidate_refresh_token(refresh_token)
    return Response({"message": "Logout realizado"})


@api_view(["POST"])
def admin_forgot_password(request):
    email = request.data.get("email", "").strip().lower()
    if not email:
        return Response({"detail": "Informe o e-mail cadastrado."}, status=status.HTTP_400_BAD_REQUEST)

    if not _can_request_password_reset(email):
        return Response({"detail": "Aguarde alguns minutos antes de tentar novamente."}, status=status.HTTP_429_TOO_MANY_REQUESTS)

    admin = _get_admin_by_email(email)
    if admin:
        reset_token = secrets.token_urlsafe(32)
        salvo = auth_store.save_reset_token(
            reset_token,
            doc=admin["doc"],
            email=email,
            expires_at=time.time() + RESET_TOKEN_LIFETIME_SECONDS,
        )
        # Só manda o e-mail se o token foi gravado: senão o link nunca funcionaria.
        if salvo:
            _send_reset_email(email, reset_token)

    return Response({"message": "Se o email existir, você receberá um link de redefinição em breve."})


@api_view(["POST"])
def admin_reset_password(request):
    token = request.data.get("token", "")
    senha = request.data.get("senha", "")

    link_invalido = {"detail": "Este link de redefinição expirou ou já foi usado. Peça um novo em \"Esqueci minha senha\"."}

    if not token or not senha:
        return Response(
            {"detail": "Este link de redefinição não é válido. Peça um novo em \"Esqueci minha senha\"."}
            if not token else {"detail": "Informe a nova senha."},
            status=status.HTTP_400_BAD_REQUEST,
        )
    if len(senha) < 6:
        return Response({"detail": "A senha deve ter pelo menos 6 caracteres."}, status=status.HTTP_422_UNPROCESSABLE_ENTITY)

    record = auth_store.get_valid_reset_token(token)
    if not record:
        return Response(link_invalido, status=status.HTTP_401_UNAUTHORIZED)

    admin = _get_admin_by_doc(record["doc"])
    if not admin:
        return Response({"detail": "Conta não encontrada."}, status=status.HTTP_404_NOT_FOUND)

    # Consome o token ANTES de trocar a senha: se dois pedidos chegarem juntos
    # com o mesmo token, só um consegue consumi-lo.
    if not auth_store.mark_reset_token_used(token):
        return Response(link_invalido, status=status.HTTP_401_UNAUTHORIZED)

    supabase.table("admins").update({"pwhash": pwhash(senha)}).eq("doc", admin["doc"]).execute()
    _invalidate_refresh_tokens_for_doc(admin["doc"])
    return Response({"message": "Senha redefinida com sucesso"})


# ── Funcionários (RBAC) ──────────────────────────────────────────────────────
#
# O DONO não é uma linha em "funcionarios" — ele é a conta admin que já
# existe (login por CNPJ). "funcionarios" são Gerente/Mecânico/Atendente,
# sempre vinculados a uma oficina (oficina_doc = CNPJ do dono que os criou),
# com login próprio por email.

@api_view(["POST"])
@require_permission("funcionarios.gerenciar")
def funcionario_signup(request):
    """Cadastra um funcionário. Só quem tem 'funcionarios.gerenciar' (hoje,
    só o dono) pode chamar isso — nunca é auto-cadastro."""
    serializer = FuncionarioSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_422_UNPROCESSABLE_ENTITY)

    dados = serializer.validated_data
    oficina_doc = _oficina_doc_do_token(request.admin)

    if _get_funcionario_by_email(dados["email"]):
        return Response({"detail": "Este e-mail já está cadastrado em outro funcionário."}, status=status.HTTP_409_CONFLICT)

    try:
        supabase.table("funcionarios").insert({
            "oficina_doc": oficina_doc,
            "nome": dados["nome"],
            "email": dados["email"],
            "pin_hash": pwhash(dados["pin"]),
            "cargo": dados["cargo"],
            "ativo": True,
            "created_at": _now(),
        }).execute()
    except Exception:
        return Response(
            {"detail": "Não foi possível cadastrar o funcionário no momento."},
            status=status.HTTP_503_SERVICE_UNAVAILABLE,
        )

    return Response({"message": "Funcionário cadastrado"}, status=status.HTTP_201_CREATED)


@api_view(["GET"])
def funcionarios_publicos(request):
    """Lista pra tela de login em quiosque — SEM autenticação, porque
    ninguém logou ainda. Só nome/cargo (nada sensível: sem email, sem PIN).
    O CNPJ não é segredo (é registro público), então expor 'quem trabalha
    nessa oficina' pra quem já tem o CNPJ em mãos é uma troca aceitável
    pela UX de quiosque. O que importa (o PIN) continua protegido."""
    oficina_doc = request.query_params.get("oficina_doc", "").strip()
    if not re.match(r"^\d{14}$", oficina_doc):
        return Response({"detail": "CNPJ da oficina inválido."}, status=status.HTTP_400_BAD_REQUEST)

    res = supabase.table("funcionarios").select("id, nome, cargo").eq(
        "oficina_doc", oficina_doc
    ).eq("ativo", True).order("nome").execute()
    return Response(res.data)


@api_view(["POST"])
def funcionario_login_pin(request):
    """Segundo passo do login em quiosque: funcionário já foi escolhido na
    lista (funcionario_id), agora confirma com o PIN."""
    serializer = FuncionarioPinLoginSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_422_UNPROCESSABLE_ENTITY)

    dados = serializer.validated_data
    funcionario_id = dados["funcionario_id"]

    if not _pin_attempt_allowed(funcionario_id):
        return Response({"detail": "Muitas tentativas. Aguarde alguns minutos e tente de novo."}, status=status.HTTP_429_TOO_MANY_REQUESTS)

    funcionario = _get_funcionario_by_id(funcionario_id)
    if not funcionario or not valhash(dados["pin"], funcionario.get("pin_hash", "")):
        _record_pin_attempt(funcionario_id)
        return Response({"detail": "PIN incorreto"}, status=status.HTTP_401_UNAUTHORIZED)
    if not funcionario.get("ativo", True):
        return Response({"detail": "Este acesso foi desativado"}, status=status.HTTP_403_FORBIDDEN)

    _clear_pin_attempts(funcionario_id)
    return Response(_issue_funcionario_tokens(funcionario))


@api_view(["POST"])
def funcionario_forgot_pin(request):
    """Gera um PIN novo (aleatório) e manda por email — não existe 'ver o
    PIN antigo', só substituir por um novo, igual reset de senha."""
    email = request.data.get("email", "").strip().lower()
    if not email:
        return Response({"detail": "Informe o e-mail cadastrado."}, status=status.HTTP_400_BAD_REQUEST)

    if not _can_request_password_reset(email):
        return Response({"detail": "Aguarde alguns minutos antes de tentar novamente."}, status=status.HTTP_429_TOO_MANY_REQUESTS)

    funcionario = _get_funcionario_by_email(email)
    if funcionario and funcionario.get("ativo", True):
        novo_pin = f"{secrets.randbelow(1_000_000):06d}"
        supabase.table("funcionarios").update({"pin_hash": pwhash(novo_pin)}).eq("id", funcionario["id"]).execute()
        _clear_pin_attempts(funcionario["id"])
        _send_pin_email(email, funcionario["nome"], novo_pin)

    return Response({"message": "Se o email existir, você receberá um novo PIN em instantes."})


@api_view(["GET"])
@require_permission("funcionarios.gerenciar")
def funcionarios_list(request):
    """Lista os funcionários da oficina de quem está chamando (tenant-scoped)."""
    oficina_doc = _oficina_doc_do_token(request.admin)
    try:
        res = supabase.table("funcionarios").select(
            "id, nome, email, cargo, ativo, created_at"
        ).eq("oficina_doc", oficina_doc).order("created_at", desc=True).execute()
    except Exception:
        # Não deixa uma falha do Supabase (tabela ausente, timeout, etc.)
        # virar um 500 cru — devolve um erro limpo que o frontend já sabe
        # exibir, em vez de mascarar com dado nenhum.
        return Response(
            {"detail": "Não foi possível carregar os funcionários no momento."},
            status=status.HTTP_503_SERVICE_UNAVAILABLE,
        )
    return Response(res.data)


@api_view(["PATCH", "DELETE"])
@require_permission("funcionarios.gerenciar")
def funcionario_detail(request, funcionario_id):
    """PATCH pra mudar cargo/ativo. DELETE pra remover o acesso."""
    oficina_doc = _oficina_doc_do_token(request.admin)
    funcionario = _get_funcionario_by_id(funcionario_id)

    if not funcionario or funcionario["oficina_doc"] != oficina_doc:
        return Response({"detail": "Não encontrado"}, status=status.HTTP_404_NOT_FOUND)

    if request.method == "DELETE":
        try:
            supabase.table("funcionarios").delete().eq("id", funcionario_id).execute()
        except Exception:
            return Response(
                {"detail": "Não foi possível remover o funcionário no momento."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        return Response(status=status.HTTP_204_NO_CONTENT)

    updates = {}
    if "cargo" in request.data:
        cargo = str(request.data["cargo"]).strip().lower()
        if cargo not in FUNCIONARIO_CARGOS:
            return Response({"detail": "Cargo inválido"}, status=status.HTTP_422_UNPROCESSABLE_ENTITY)
        updates["cargo"] = cargo
    if "ativo" in request.data:
        updates["ativo"] = bool(request.data["ativo"])
    if "pin" in request.data:
        # dono resetando o PIN na mão (sem passar pelo fluxo de email)
        try:
            updates["pin_hash"] = pwhash(validate_pin_format(request.data["pin"]))
        except ValidationError:
            return Response({"detail": "PIN deve ter exatamente 6 dígitos numéricos"}, status=status.HTTP_422_UNPROCESSABLE_ENTITY)

    if not updates:
        return Response({"detail": "Nada para atualizar"}, status=status.HTTP_400_BAD_REQUEST)

    try:
        supabase.table("funcionarios").update(updates).eq("id", funcionario_id).execute()
    except Exception:
        return Response(
            {"detail": "Não foi possível atualizar o funcionário no momento."},
            status=status.HTTP_503_SERVICE_UNAVAILABLE,
        )
    if ("ativo" in updates and not updates["ativo"]) or "pin_hash" in updates:
        # desativou o funcionário, ou trocou o PIN → derruba sessões ativas na hora
        _clear_pin_attempts(funcionario_id)
        auth_store.delete_refresh_tokens_for_funcionario(funcionario_id)

    return Response({"message": "Atualizado"})


@api_view(["GET"])
@require_auth
def me(request):
    """Qualquer usuário autenticado (dono ou funcionário) chama isso pra
    saber quem é e o que pode fazer — sem precisar decodificar o JWT no front."""
    return Response({
        "tipo": request.admin.get("tipo"),
        "nome": request.admin.get("nome"),
        "cargo": request.admin.get("cargo"),
        "permissoes": request.admin.get("permissoes", []),
    })


# ── Ordens ────────────────────────────────────────────────────────────────────

def _vincular_ordem(request, oficina_doc, ordem_id, ordem):
    """Liga a OS ao cliente/veículo da carteira e cadastra o que falta se o cargo puder (melhor esforço).
    Import tardio: os_vinculo importa este módulo. Devolve o resultado para ir na resposta."""
    from . import os_vinculo
    pode_cadastrar = "clientes.editar" in (request.admin.get("permissoes") or [])
    return os_vinculo.vincular(oficina_doc, ordem_id, ordem, pode_cadastrar=pode_cadastrar)


def _com_valor_total(oficina_doc: str, ordens: list) -> list:
    """Preenche `valor_total` de cada OS com o total do orçamento que vale hoje:
    o aprovado; sem aprovado, o enviado; sem os dois, o recusado mais novo.
    Rascunho não conta. Sem orçamento (ou se a consulta falhar) fica None."""
    from .estoque_views import _listar_todos  # import tardio: estoque_views importa este módulo

    prioridade = {"aprovado": 3, "enviado": 2, "recusado": 1}
    try:
        linhas = _listar_todos(lambda: (
            supabase.table("orcamentos").select("id,ordem_id,versao,status,total")
            .eq("oficina_doc", oficina_doc).in_("status", list(prioridade))
            .order("id")
        ))
    except APIError as e:  # ex.: orcamentos.sql não rodado — a lista de OS não pode cair
        logger.error("Ordens: não foi possível ler os totais dos orçamentos: %s", getattr(e, "message", e))
        linhas = []
    escolhido = {}
    for linha in linhas:
        chave = (prioridade[linha["status"]], linha["versao"])
        atual = escolhido.get(linha["ordem_id"])
        if atual is None or chave > atual[0]:
            escolhido[linha["ordem_id"]] = (chave, float(linha["total"]))
    return [{**o, "valor_total": escolhido.get(o["id"], (None, None))[1]} for o in ordens]


@api_view(["GET", "POST"])
@require_auth
@_ordens_precisam_do_sql
def ordens_list(request):
    """
    GET  /ordens        → lista as ordens da oficina (filtrável por ?status=)
    POST /ordens        → cria nova ordem
    """
    oficina_doc = _oficina_doc_do_token(request.admin)

    if request.method == "GET":
        query = (
            supabase.table("ordens").select("*")
            .eq("oficina_doc", oficina_doc)
            .order("created_at", desc=True)
        )
        status_filter = request.query_params.get("status")
        if status_filter:
            query = query.eq("status", status_filter)
        res = query.execute()
        return Response(_com_valor_total(oficina_doc, res.data))

    # POST
    serializer = OrdemServicoSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_422_UNPROCESSABLE_ENTITY)

    ordem = serializer.validated_data
    ordem_id = str(uuid.uuid4())
    now = _now()
    status_final = os_status.status_no_salvamento(None, ordem.get("status"))
    payload = {**serializer.data, "status": status_final}

    data = {
        "id": ordem_id,
        "oficina_doc": oficina_doc,
        "created_at": now,
        "updated_at": now,
        "os_num": ordem["os_header"]["os_num"],
        "placa": ordem["veiculo"]["placa"],
        "modelo": ordem["veiculo"]["modelo"],
        "cliente": ordem["cliente"]["nome"],
        "status": status_final,
        "fotos_paths": ordem.get("fotos_paths", []),
        "payload": payload,
    }

    supabase.table("ordens").insert(data).execute()
    vinculo = _vincular_ordem(request, oficina_doc, ordem_id, ordem)
    return Response({**data, "vinculo": vinculo}, status=status.HTTP_201_CREATED)


@api_view(["GET", "PUT", "DELETE"])
@require_auth
@_ordens_precisam_do_sql
def ordem_detail(request, ordem_id):
    """
    GET    /ordens/<id>  → detalhe
    PUT    /ordens/<id>  → atualiza
    DELETE /ordens/<id>  → remove
    """
    oficina_doc = _oficina_doc_do_token(request.admin)

    if request.method == "GET":
        row, err = _get_ordem_or_404(ordem_id, oficina_doc)
        if err:
            return err
        return Response(row)

    if request.method == "PUT":
        serializer = OrdemServicoSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_422_UNPROCESSABLE_ENTITY)

        # Preserva fotos já existentes
        existing = (
            supabase.table("ordens").select("fotos_paths,status")
            .eq("id", ordem_id).eq("oficina_doc", oficina_doc).execute()
        )
        if not existing.data:
            return Response({"detail": "Não encontrada"}, status=status.HTTP_404_NOT_FOUND)
        existing_paths = existing.data[0].get("fotos_paths") or []
        status_atual = existing.data[0].get("status") or os_status.RASCUNHO

        ordem = serializer.validated_data
        status_final = os_status.status_no_salvamento(status_atual, ordem.get("status"))

        # Fotos obrigatórias da entrada: uma OS em rascunho só sobe para "em orçamento" com os
        # 5 itens resolvidos (foto ou motivo). Faltando, o salvamento NÃO falha: grava tudo e a OS
        # continua em rascunho (a resposta diz o que falta). Ver orders/fotos_obrigatorias.py.
        fotos_faltando = []
        if status_atual == os_status.RASCUNHO and status_final == os_status.EM_ORCAMENTO:
            from . import fotos_obrigatorias
            fotos_faltando = fotos_obrigatorias.fotos_pendentes(supabase, oficina_doc, ordem_id)
            if fotos_faltando:
                status_final = os_status.RASCUNHO

        update = {
            "updated_at": _now(),
            "os_num": ordem["os_header"]["os_num"],
            "placa": ordem["veiculo"]["placa"],
            "modelo": ordem["veiculo"]["modelo"],
            "cliente": ordem["cliente"]["nome"],
            "status": status_final,
            "fotos_paths": existing_paths,
            "payload": {**serializer.data, "status": status_final},
        }

        res = (
            supabase.table("ordens").update(update)
            .eq("id", ordem_id).eq("oficina_doc", oficina_doc).execute()
        )
        if not res.data:
            return Response({"detail": "Não encontrada"}, status=status.HTTP_404_NOT_FOUND)
        vinculo = _vincular_ordem(request, oficina_doc, ordem_id, ordem)
        corpo = {**res.data[0], "vinculo": vinculo}
        if fotos_faltando:
            corpo = {**corpo, "fotos_obrigatorias_pendentes": fotos_faltando}
        return Response(corpo)

    # DELETE
    row, err = _get_ordem_or_404(ordem_id, oficina_doc)
    if err:
        return err

    # Remove arquivos do storage antes de deletar a linha
    files = supabase.storage.from_(BUCKET).list(path=ordem_id)
    paths = [f"{ordem_id}/{f['name']}" for f in files]
    if paths:
        supabase.storage.from_(BUCKET).remove(paths)

    # Orçamento aprovado deixa lançamento pendente no Financeiro: cancela antes de apagar a OS
    # (a reserva de estoque some sozinha pela chave estrangeira). Sem o script da Fase 4, segue.
    try:
        supabase.rpc("orcamento_desfazer_efeitos", {"p_oficina_doc": oficina_doc, "p_ordem_id": ordem_id}).execute()
    except APIError as e:
        if e.code not in ("42883", "PGRST202", "42P01", "PGRST205"):
            raise

    supabase.table("ordens").delete().eq("id", ordem_id).eq("oficina_doc", oficina_doc).execute()
    return Response({"message": "Deletada"})


@api_view(["PATCH"])
@require_permission("ordens.editar")
@_ordens_precisam_do_sql
def ordem_status(request, ordem_id):
    """PATCH /ordens/<id>/status  {"status": "<novo>"}  (também aceita ?status=)

    Único caminho para mudar o status além de rascunho/em_orcamento (que o
    salvamento do checklist decide). Confere se a mudança é permitida a partir
    do status atual (ver ordem_status.TRANSICOES): 422 se o valor não existe,
    409 se a transição não é permitida. Repetir o status atual é inofensivo.
    """
    oficina_doc = _oficina_doc_do_token(request.admin)
    novo = request.query_params.get("status") or (
        request.data.get("status") if isinstance(request.data, dict) else None
    )
    if not novo:
        return Response({"detail": "Informe o novo status da OS."}, status=status.HTTP_400_BAD_REQUEST)
    if novo not in os_status.TODOS:
        return Response({"status": [f"Status inválido: '{novo}'."], "validos": list(os_status.TODOS)},
                        status=status.HTTP_422_UNPROCESSABLE_ENTITY)

    row, err = _get_ordem_or_404(ordem_id, oficina_doc)
    if err:
        return err
    atual = row.get("status") or os_status.RASCUNHO
    if novo == atual:
        return Response(row)
    if not os_status.transicao_permitida(atual, novo):
        return Response({"detail": f"Não é possível mudar a OS de '{atual}' para '{novo}'."},
                        status=status.HTTP_409_CONFLICT)

    if novo == os_status.FINALIZADA:
        # Concluir = baixar do estoque o que estava reservado, na mesma transação
        # (ver fechamento_views). Não existe atalho que conclua sem baixar.
        from . import fechamento_views
        try:
            _, falha = fechamento_views.chamar_conclusao(request, ordem_id, oficina_doc, cliente=supabase)
        except APIError as e:
            if e.code in fechamento_views.SCRIPT_AUSENTE:
                return Response({"detail": "A conclusão de OS ainda não existe no banco. "
                                           "Rode backend/sql/ordens_execucao.sql no SQL Editor do Supabase."},
                                status=status.HTTP_503_SERVICE_UNAVAILABLE)
            raise
        if falha:
            return falha
        atualizada, _ = _get_ordem_or_404(ordem_id, oficina_doc)
        return Response(atualizada)

    res = (
        supabase.table("ordens").update({"status": novo, "updated_at": _now()})
        .eq("id", ordem_id).eq("oficina_doc", oficina_doc)
        # Só grava se ninguém mudou o status no meio do caminho.
        .eq("status", atual).execute()
    )
    if not res.data:
        return Response({"detail": "A OS foi alterada por outra pessoa. Recarregue e tente de novo."},
                        status=status.HTTP_409_CONFLICT)
    return Response(res.data[0])


# ── Fotos ─────────────────────────────────────────────────────────────────────

@api_view(["POST"])
@parser_classes([MultiPartParser])
@require_auth
@_ordens_precisam_do_sql
def upload_fotos(request, ordem_id):
    """POST /ordens/<id>/fotos  — multipart/form-data, campo 'files'"""
    oficina_doc = _oficina_doc_do_token(request.admin)
    row, err = _get_ordem_or_404(ordem_id, oficina_doc)
    if err:
        return err

    existing_paths = row.get("fotos_paths", []) or []
    files = request.FILES.getlist("files")

    if not files:
        return Response({"detail": "Nenhuma foto foi enviada."}, status=status.HTTP_400_BAD_REQUEST)

    # Magic bytes para tipos permitidos (JPEG, PNG, WebP, GIF, HEIC/HEIF)
    ALLOWED_MAGIC: list[tuple[bytes, str]] = [
        (b"\xff\xd8\xff", "jpg"),
        (b"\x89PNG\r\n\x1a\n", "png"),
        (b"RIFF", "webp"),   # WebP: RIFF....WEBP
        (b"GIF87a", "gif"),
        (b"GIF89a", "gif"),
        (b"\x00\x00\x00\x18ftypheic", "heic"),
        (b"\x00\x00\x00\x18ftypheix", "heic"),
    ]

    new_paths = []
    for file in files:
        contents = file.read()

        if len(contents) > MAX_FOTO_SIZE_BYTES:
            return Response(
                {"detail": f"Arquivo '{file.name}' muito grande (máx {MAX_FOTO_SIZE_BYTES // (1024*1024)} MB)"},
                status=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            )

        # Verifica magic bytes — rejeita executáveis disfarçados como imagem
        matched_ext = None
        for magic, ext in ALLOWED_MAGIC:
            if contents[:len(magic)] == magic:
                # Confirmação extra para WebP: bytes 8-11 devem ser "WEBP"
                if ext == "webp" and contents[8:12] != b"WEBP":
                    continue
                matched_ext = ext
                break
        if matched_ext is None:
            return Response(
                {"detail": f"Arquivo '{file.name}' não é uma imagem válida (JPEG, PNG, WebP, GIF, HEIC)"},
                status=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            )

        unique_name = f"{ordem_id}/{uuid.uuid4()}.{matched_ext}"
        supabase.storage.from_(BUCKET).upload(unique_name, contents)
        new_paths.append(unique_name)

    all_paths = list(set(existing_paths + new_paths))
    supabase.table("ordens").update({
        "fotos_paths": all_paths,
        "updated_at": _now(),
    }).eq("id", ordem_id).eq("oficina_doc", oficina_doc).execute()

    return Response({"paths": all_paths})


@api_view(["DELETE"])
@require_auth
@_ordens_precisam_do_sql
def delete_foto(request, ordem_id, foto_path):
    """DELETE /ordens/<id>/fotos/<foto_path>"""
    foto_path = urllib.parse.unquote(foto_path)
    oficina_doc = _oficina_doc_do_token(request.admin)

    res = (
        supabase.table("ordens").select("fotos_paths")
        .eq("id", ordem_id).eq("oficina_doc", oficina_doc).execute()
    )
    if not res.data:
        return Response({"detail": "Ordem não encontrada"}, status=status.HTTP_404_NOT_FOUND)

    existing_paths = res.data[0].get("fotos_paths", []) or []
    if foto_path not in existing_paths:
        return Response({"detail": "Foto não encontrada"}, status=status.HTTP_404_NOT_FOUND)

    try:
        supabase.storage.from_(BUCKET).remove([foto_path])
    except Exception as e:
        logger.error("Erro ao deletar foto do storage: %s", e)

    new_paths = [p for p in existing_paths if p != foto_path]
    supabase.table("ordens").update({
        "fotos_paths": new_paths,
        "updated_at": _now(),
    }).eq("id", ordem_id).eq("oficina_doc", oficina_doc).execute()

    return Response({"message": "Foto deletada", "paths": new_paths})


@api_view(["GET"])
def get_foto(request, path):
    """GET /fotos/<path>  — retorna base64 da foto"""
    try:
        file_data = supabase.storage.from_(BUCKET).download(path)
        if file_data is None:
            return Response({"detail": "Foto não encontrada"}, status=status.HTTP_404_NOT_FOUND)
        encoded = base64.b64encode(file_data).decode("utf-8")
        return Response({"data": encoded, "filename": path})
    except Exception:
        # O detalhe técnico vai só para o log; quem usa o sistema recebe uma frase simples.
        logger.exception("Falha ao baixar a foto %s", path)
        return Response({"detail": "Não foi possível carregar a foto agora. Tente de novo."},
                        status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# ── Upload avulso / listagem ──────────────────────────────────────────────────

@api_view(["POST"])
@parser_classes([MultiPartParser])
def upload_avulso(request):
    """POST /upload  — upload simples sem associar a uma ordem"""
    file = request.FILES.get("file")
    if not file:
        return Response({"detail": "Nenhum arquivo foi enviado."}, status=status.HTTP_400_BAD_REQUEST)

    extension = file.name.split(".")[-1]
    unique_name = f"{uuid.uuid4()}.{extension}"
    contents = file.read()

    response = supabase.storage.from_(BUCKET).upload(unique_name, contents)
    return Response({"path": unique_name, "status": str(response)})


@api_view(["GET"])
def list_files(request):
    """GET /list  — lista arquivos no bucket"""
    files = supabase.storage.from_(BUCKET).list()
    return Response({"files": files})
