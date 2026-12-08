"""Envio de e-mails via Resend API (substitui o SMTP bloqueado no Render)."""
import logging
import os
from typing import Optional

import resend
from resend.exceptions import ResendError

from django.conf import settings

logger = logging.getLogger(__name__)

# Inicializa o cliente Resend uma vez
_RESEND_API_KEY = os.getenv("RESEND_API_KEY") or getattr(settings, "RESEND_API_KEY", None)
if _RESEND_API_KEY:
    resend.api_key = _RESEND_API_KEY


def _get_from_email() -> str:
    """Retorna o e-mail remetente configurado."""
    return getattr(settings, "DEFAULT_FROM_EMAIL", "Revisacar <no-reply@revisacar.local>")


def _resend_available() -> bool:
    """Verifica se o Resend está configurado."""
    return bool(_RESEND_API_KEY)


def send_email(
    to: str | list[str],
    subject: str,
    html: str,
    text: Optional[str] = None,
    reply_to: Optional[str] = None,
) -> bool:
    """
    Envia e-mail via Resend.

    Args:
        to: Destinatário(s)
        subject: Assunto
        html: Corpo em HTML
        text: Corpo em texto plano (opcional)
        reply_to: E-mail para resposta (opcional)

    Returns:
        True se enviado com sucesso, False caso contrário
    """
    if not _resend_available():
        logger.warning("[EMAIL] RESEND_API_KEY não configurada — e-mail NÃO enviado")
        if settings.DEBUG:
            logger.info("[EMAIL] (DEBUG) Para: %s | Assunto: %s", to, subject)
        return False

    recipients = [to] if isinstance(to, str) else to

    params: dict = {
        "from": _get_from_email(),
        "to": recipients,
        "subject": subject,
        "html": html,
    }

    if text:
        params["text"] = text
    if reply_to:
        params["reply_to"] = reply_to

    try:
        result = resend.Emails.send(params)
        logger.info("[EMAIL] Enviado via Resend (id: %s)", result.get("id"))
        return True
    except ResendError as exc:
        logger.error("[EMAIL] Falha ao enviar via Resend: %s", exc)
        return False
    except Exception as exc:
        logger.exception("[EMAIL] Erro inesperado ao enviar e-mail")
        return False