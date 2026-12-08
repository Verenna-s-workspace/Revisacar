import math
import re
from datetime import datetime, timezone
from decimal import Decimal
from rest_framework import serializers
from django.contrib.auth.hashers import make_password, check_password

from . import campos_os as campos

# ── Sub-serializers ────────────────────────────────────────────────────────────


class OSHeaderSerializer(serializers.Serializer):
    os_num = serializers.CharField()
    os_date = serializers.CharField(default="", allow_blank=True)
    os_time = serializers.CharField(default="", allow_blank=True)
    os_km = serializers.CharField(default="", allow_blank=True)
    # Previsão de entrega do veículo ao cliente (data AAAA-MM-DD e hora HH:MM, ambas opcionais).
    previsao_entrega = serializers.CharField(default="", allow_blank=True)
    previsao_hora = serializers.CharField(default="", allow_blank=True)

    # Regras de formato dos campos da OS: orders/campos_os.py (espelho de utils/campos_checklist.ts).
    def validate_os_num(self, value):
        return campos.os_num(value)

    def validate_os_date(self, value):
        return campos.data_iso(value)

    def validate_os_time(self, value):
        return campos.hora(value)

    def validate_os_km(self, value):
        return campos.km(value)

    def validate_previsao_entrega(self, value):
        return campos.data_iso(value)      # pode ser futura (é uma previsão)

    def validate_previsao_hora(self, value):
        return campos.hora(value)

    def validate(self, attrs):
        prev, entrada = attrs.get("previsao_entrega"), attrs.get("os_date")
        if prev and entrada and prev < entrada:
            raise serializers.ValidationError({"previsao_entrega": "A previsão não pode ser anterior à data de entrada"})
        if attrs.get("previsao_hora") and not prev:
            raise serializers.ValidationError({"previsao_hora": "Informe a data da previsão"})
        return attrs


def _id_opcional(value):
    """`id` de cliente/veículo escolhido na tela (sugestão aceita). Valor que não é uuid é ignorado, não é erro:
    o backend só usa o id se ele existir na carteira da oficina."""
    v = str(value or "").strip()
    return v if re.fullmatch(r"[0-9a-fA-F]{8}-([0-9a-fA-F]{4}-){3}[0-9a-fA-F]{12}", v) else ""


class ClienteSerializer(serializers.Serializer):
    id = serializers.CharField(required=False, allow_blank=True)
    nome = serializers.CharField()
    doc = serializers.CharField(default="", allow_blank=True)
    tel = serializers.CharField()
    email = serializers.CharField(default="", allow_blank=True)

    def validate_id(self, value):
        return _id_opcional(value)

    def validate_nome(self, value):
        return campos.nome(value, obrigatorio=True)

    def validate_doc(self, value):
        return campos.documento(value)

    def validate_tel(self, value):
        return campos.telefone(value)

    def validate_email(self, value):
        return campos.email(value)


def normalize_doc(value: str) -> str:
    return re.sub(r"\D", "", value or "")


def _validate_cnpj(digits: str) -> None:
    if len(digits) != 14:
        raise serializers.ValidationError("CNPJ deve conter 14 dígitos")
    if len(set(digits)) == 1:
        raise serializers.ValidationError("CNPJ inválido")
    # Primeiro dígito verificador
    weights1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
    s = sum(int(digits[i]) * weights1[i] for i in range(12))
    r = 0 if s % 11 < 2 else 11 - (s % 11)
    if r != int(digits[12]):
        raise serializers.ValidationError("CNPJ inválido")
    # Segundo dígito verificador
    weights2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
    s = sum(int(digits[i]) * weights2[i] for i in range(13))
    r = 0 if s % 11 < 2 else 11 - (s % 11)
    if r != int(digits[13]):
        raise serializers.ValidationError("CNPJ inválido")


class AdminSerializer(serializers.Serializer):
    nome = serializers.CharField()
    doc = serializers.CharField(default="")
    email = serializers.CharField()
    senha = serializers.CharField(write_only=True)  # pra nao aparecer no json

    def validate_nome(self, value):
        if not value.strip():
            raise serializers.ValidationError("Nome obrigatório")
        return value.strip()

    def validate_doc(self, value):
        digits = normalize_doc(value)
        _validate_cnpj(digits)
        return digits

    def validate_email(self, value):
        v = value.strip().lower()
        if not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", v):
            raise serializers.ValidationError("Email inválido")
        return v

    def validate_senha(self, value):
        if len(value) < 6:
            raise serializers.ValidationError("Senha deve ter pelo menos 6 caracteres")
        return value


class AdminLoginSerializer(serializers.Serializer):
    doc = serializers.CharField(default="")
    senha = serializers.CharField(write_only=True)

    def validate_doc(self, value):
        digits = normalize_doc(value)
        _validate_cnpj(digits)
        return digits

    def validate_senha(self, value):
        if not value:
            raise serializers.ValidationError("Senha obrigatória")
        return value


# ── Funcionários (RBAC) ──────────────────────────────────────────────────────

from .rbac import cargo_valido_para_funcionario


def validate_pin_format(value: str) -> str:
    v = str(value).strip()
    if not re.match(r"^\d{6}$", v):
        raise serializers.ValidationError("PIN deve ter exatamente 6 dígitos numéricos")
    return v


class FuncionarioSerializer(serializers.Serializer):
    """Cadastro de funcionário pelo dono/gerente. O PIN aqui é o inicial —
    o funcionário pode trocar depois via 'esqueci meu PIN'."""
    nome = serializers.CharField()
    email = serializers.CharField()
    pin = serializers.CharField(write_only=True)
    cargo = serializers.CharField()

    def validate_nome(self, value):
        if not value.strip():
            raise serializers.ValidationError("Nome obrigatório")
        return value.strip()

    def validate_email(self, value):
        v = value.strip().lower()
        if not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", v):
            raise serializers.ValidationError("Email inválido")
        return v

    def validate_pin(self, value):
        return validate_pin_format(value)

    def validate_cargo(self, value):
        v = value.strip().lower()
        if not cargo_valido_para_funcionario(v):
            raise serializers.ValidationError("Cargo inválido")
        return v


class FuncionarioPinLoginSerializer(serializers.Serializer):
    """Login pelo fluxo de quiosque: funcionário já foi escolhido na lista
    (funcionario_id), só falta confirmar com o PIN."""
    funcionario_id = serializers.CharField()
    pin = serializers.CharField(write_only=True)

    def validate_pin(self, value):
        return validate_pin_format(value)


NOME_CONTA_MIN = 2
NOME_CONTA_MAX = 80
_CONTROLE_RE = re.compile(r"[\x00-\x1f\x7f]")


class ContaNomeSerializer(serializers.Serializer):
    """Nome da PESSOA que usa a conta (dono ou funcionário) — não é o nome comercial da oficina
    (esse fica em Configurações > Dados da Oficina). Livre como no cadastro (há donos que usam o
    nome da oficina aqui), só sem caracteres de controle e com tamanho razoável."""
    nome = serializers.CharField(max_length=NOME_CONTA_MAX * 2)   # folga: o limite real vale depois de limpar os espaços

    def validate_nome(self, value):
        v = " ".join(str(value).split())    # tira pontas e junta espaços repetidos
        if _CONTROLE_RE.search(v):
            raise serializers.ValidationError("O nome tem caracteres que não podem ser usados.")
        if len(v) < NOME_CONTA_MIN or not any(c.isalnum() for c in v):
            raise serializers.ValidationError("Informe o seu nome (pelo menos 2 letras).")
        if len(v) > NOME_CONTA_MAX:
            raise serializers.ValidationError(f"O nome pode ter no máximo {NOME_CONTA_MAX} caracteres.")
        return v


class VeiculoSerializer(serializers.Serializer):
    id = serializers.CharField(required=False, allow_blank=True)
    placa = serializers.CharField()
    modelo = serializers.CharField()
    ano = serializers.CharField(default="", allow_blank=True)
    cor = serializers.CharField(default="", allow_blank=True)
    combustivel = serializers.CharField(default="", allow_blank=True)
    nivel_combustivel = serializers.CharField(default="", allow_blank=True)
    chassi = serializers.CharField(default="", allow_blank=True)
    obs_entrada = serializers.CharField(default="", allow_blank=True)
    obs_cliente = serializers.CharField(default="", allow_blank=True)

    def validate_id(self, value):
        return _id_opcional(value)

    def validate_placa(self, value):
        v = value.upper().strip()
        if not re.match(r"^[A-Z]{3}[-]?\d{4}$|^[A-Z]{3}\d[A-Z]\d{2}$", v):
            raise serializers.ValidationError("Placa inválida")
        return v

    def validate_modelo(self, value):
        return campos.modelo(value, obrigatorio=True)

    def validate_ano(self, value):
        return campos.ano(value)

    def validate_cor(self, value):
        return campos.cor(value)

    def validate_combustivel(self, value):
        return campos.opcao(value, campos.COMBUSTIVEIS)

    def validate_nivel_combustivel(self, value):
        return campos.opcao(value, campos.NIVEIS_COMBUSTIVEL)

    def validate_chassi(self, value):
        return campos.chassi(value)

    def validate_obs_entrada(self, value):
        return campos.texto_livre(value, campos.OBS_LONGA_MAX)

    def validate_obs_cliente(self, value):
        return campos.texto_livre(value, campos.OBS_LONGA_MAX)


class ChecklistItemSerializer(serializers.Serializer):
    status = serializers.CharField(allow_null=True, required=False)
    obs = serializers.CharField(default="", allow_blank=True)

    def validate_status(self, value):
        if value is not None and value not in ("ok", "warn", "crit", "na"):
            raise serializers.ValidationError("Status inválido")
        return value

    def validate_obs(self, value):
        return campos.texto_livre(value, campos.OBS_ITEM_MAX)


class TecnicoSerializer(serializers.Serializer):
    nome = serializers.CharField(default="", allow_blank=True)
    registro = serializers.CharField(default="", allow_blank=True)
    data_saida = serializers.CharField(default="", allow_blank=True)
    hora_saida = serializers.CharField(default="", allow_blank=True)
    km_saida = serializers.CharField(default="", allow_blank=True)
    parecer_geral = serializers.CharField(default="", allow_blank=True)

    def validate_nome(self, value):
        return campos.nome(value)

    def validate_registro(self, value):
        return campos.registro(value)

    def validate_data_saida(self, value):
        return campos.data_iso(value)

    def validate_hora_saida(self, value):
        return campos.hora(value)

    def validate_km_saida(self, value):
        return campos.km(value)

    def validate_parecer_geral(self, value):
        return campos.texto_livre(value, campos.PARECER_MAX)


class TabelaPecaSerializer(serializers.Serializer):
    """Linha da tabela de peças do diagnóstico (inspeção). Todo texto é opcional: a linha manual nasce vazia."""
    id = serializers.CharField(max_length=64)
    peca = serializers.CharField(default="", allow_blank=True)
    modelo = serializers.CharField(default="", allow_blank=True)
    marca = serializers.CharField(default="", allow_blank=True)
    codigo = serializers.CharField(default="", allow_blank=True)
    quantidade = serializers.CharField(default="", allow_blank=True)
    isAuto = serializers.BooleanField(required=False, default=False)
    sourceKey = serializers.CharField(required=False, allow_blank=True, allow_null=True, max_length=200)

    def validate_peca(self, value):
        return campos.campo_peca("peca", value)

    def validate_modelo(self, value):
        return campos.campo_peca("modelo", value)

    def validate_marca(self, value):
        return campos.campo_peca("marca", value)

    def validate_codigo(self, value):
        return campos.campo_peca("codigo", value)

    def validate_quantidade(self, value):
        return campos.campo_peca("quantidade", value)


# ── Ordem principal ────────────────────────────────────────────────────────────

class OrdemServicoSerializer(serializers.Serializer):
    os_header = OSHeaderSerializer()
    cliente = ClienteSerializer()
    veiculo = VeiculoSerializer()
    servicos_selecionados = serializers.ListField(
        child=serializers.CharField(max_length=60), default=list, max_length=campos.MAX_SERVICOS
    )
    checklist = serializers.DictField(
        child=ChecklistItemSerializer(), default=dict
    )
    # Estado do checklist de inspeção que a tela já carrega de volta (loadOrder) — antes eram descartados
    # no salvamento. Itens livres, peças a trocar e a tabela de peças do diagnóstico.
    itens_adicionais = serializers.ListField(
        child=serializers.CharField(), default=list, max_length=campos.MAX_ITENS_ADICIONAIS
    )
    troca_set = serializers.ListField(
        child=serializers.CharField(max_length=200), default=list, max_length=campos.MAX_TROCA
    )
    tabela_pecas = TabelaPecaSerializer(many=True, required=False, default=list, max_length=campos.MAX_PECAS)
    fotos_base64 = serializers.ListField(
        child=serializers.CharField(), default=list
    )
    fotos_paths = serializers.ListField(
        child=serializers.CharField(), default=list
    )
    tecnico = TecnicoSerializer(required=False, allow_null=True)
    # Só uma sugestão (rascunho/em_orcamento): quem decide é ordem_status.status_no_salvamento.
    status = serializers.CharField(default="rascunho", required=False)

    def validate_itens_adicionais(self, value):
        return [campos.item_adicional(v) for v in value]

    def validate_checklist(self, value):
        if len(value) > 1000 or any(len(k) > 200 for k in value):
            raise serializers.ValidationError("Checklist grande demais")
        return value

    def validate(self, data):
        # Valida sub-serializers aninhados manualmente
        for field_name in ("os_header", "cliente", "veiculo"):
            nested = data.get(field_name)
            if nested is None:
                raise serializers.ValidationError({field_name: "Campo obrigatório"})
        return data

# ── Criptografia de senha ────────────────────────────────────────────────────────────


def pwhash(senha: str):
    return make_password(senha)


def valhash(senha: str, pwhash: str):
    return check_password(senha, pwhash)


# ── Financeiro ────────────────────────────────────────────────────────────────
#
# Categorias fixas por código (mesma filosofia do rbac.py: começar simples,
# só virar tabela configurável se um dia isso for pedido de verdade).

CATEGORIAS_ENTRADA = ("servicos", "pecas", "acessorios", "outros")
CATEGORIAS_SAIDA = (
    "aluguel", "energia", "agua", "internet", "salarios", "contabilidade",
    "compra_pecas", "ferramentas", "equipamentos", "manutencao",
    "impostos", "marketing", "taxas", "outros",
)
FORMAS_PAGAMENTO = ("pix", "dinheiro", "debito", "credito", "boleto", "transferencia")


class FinanceiroTransacaoSerializer(serializers.Serializer):
    tipo = serializers.ChoiceField(choices=["entrada", "saida"])
    categoria = serializers.CharField()
    descricao = serializers.CharField(required=False, allow_blank=True, default="", max_length=200)
    valor = serializers.DecimalField(max_digits=12, decimal_places=2, min_value=Decimal("0.01"))
    # Taxa (R$) que a maquininha descontou de uma ENTRADA. `valor` é o que o cliente pagou (bruto);
    # o líquido é valor - taxa. Quem informa é o dono: cada oficina tem a sua maquininha e a sua tabela.
    taxa = serializers.DecimalField(max_digits=12, decimal_places=2, min_value=Decimal("0"),
                                    required=False, default=Decimal("0"))
    forma_pagamento = serializers.ChoiceField(choices=list(FORMAS_PAGAMENTO), required=False, allow_null=True, default=None)
    # 'vencido' nunca é gravado — é calculado na leitura (status='pendente' + venceu).
    status = serializers.ChoiceField(choices=["pendente", "pago", "cancelado"], default="pendente")
    data_competencia = serializers.DateField()
    data_vencimento = serializers.DateField(required=False, allow_null=True, default=None)
    data_pagamento = serializers.DateTimeField(required=False, allow_null=True, default=None)
    cliente_nome = serializers.CharField(required=False, allow_blank=True, default="", max_length=120)
    # Preparado pra quando a OS gerar a entrada sozinha — ninguém preenche isso ainda.
    ordem_servico_id = serializers.CharField(required=False, allow_null=True, default=None)

    def validate_categoria(self, value):
        v = value.strip().lower()
        tipo = self.initial_data.get("tipo")
        validas = CATEGORIAS_ENTRADA if tipo == "entrada" else CATEGORIAS_SAIDA
        if v not in validas:
            raise serializers.ValidationError(f"Categoria inválida para tipo '{tipo}'")
        return v

    def validate(self, data):
        taxa = data.get("taxa") or Decimal("0")
        if taxa > 0:
            if data.get("tipo") != "entrada":
                raise serializers.ValidationError({"taxa": ["Só as entradas têm taxa de maquininha."]})
            if taxa >= data["valor"]:
                raise serializers.ValidationError({"taxa": ["A taxa precisa ser menor que o valor do lançamento."]})
        if data.get("status") == "pago" and not data.get("data_pagamento"):
            from django.utils import timezone
            data["data_pagamento"] = timezone.now()
        return data


# ── Reserva de caixa ──────────────────────────────────────────────────────────
# Manter em sincronia com ESCOPOS_RESERVA em frontend/src/utils/reserva_utils.ts e com
# reserva_categorias() em sql/migrations/0008_reserva_caixa.sql.
ESCOPOS_RESERVA = ("servicos", "pecas", "ambos")


class ReservaConfigSerializer(serializers.Serializer):
    """Configuração da reserva de caixa da oficina. PUT manda tudo; o que vier substitui o que havia."""
    ativa = serializers.BooleanField()
    percentual = serializers.DecimalField(max_digits=5, decimal_places=2, min_value=Decimal("0"), max_value=Decimal("100"))
    escopo = serializers.ChoiceField(choices=list(ESCOPOS_RESERVA))

    def validate(self, attrs):
        if attrs["ativa"] and attrs["percentual"] <= 0:
            raise serializers.ValidationError({"percentual": ["Informe um percentual maior que zero."]})
        return attrs


class ReservaRetiradaSerializer(serializers.Serializer):
    valor = serializers.DecimalField(max_digits=12, decimal_places=2, min_value=Decimal("0.01"))
    descricao = serializers.CharField(required=False, allow_blank=True, default="", max_length=200)

    def validate_descricao(self, value):
        return value.strip()


# ── Estoque ───────────────────────────────────────────────────────────────────
#
# O frontend de Estoque usa camelCase (`fotoDataUrl`, `servicoId`) e um objeto
# `quarentena` aninhado; as colunas no banco são snake_case e a quarentena é
# achatada em 3 colunas. Os serializers abaixo fazem essa ponte na ENTRADA
# (camelCase → colunas, via `source=` e `validate()`); a SAÍDA (colunas →
# camelCase) é feita pelos mapeadores em estoque_views.py.

# Manter em sincronia com CATEGORIA_GRUPOS em frontend/src/utils/estoque_utils.ts.
CATEGORIAS_ESTOQUE = (
    "Pneus", "Calotas", "Rodas",
    "Motor", "Lubrificantes", "Filtros", "Correias", "Elétrica",
    "Freios", "Suspensão", "Fluidos",
    "Volante", "Bancos", "Acessórios",
    "Funilaria",
)

# A foto chega comprimida (~480px, JPEG 0.7 ≈ 20–60 KB). O teto é folga pra
# não aceitar um arquivo gigante por engano e engordar a tabela.
MAX_FOTO_DATA_URL_CHARS = 700_000
MAX_QUANTIDADE = 9_999_999


class _NumeroFinito(serializers.FloatField):
    """FloatField que recusa NaN/Infinity. O Postgres aceita 'NaN' em numeric
    e ele passaria pelo CHECK (quantidade >= 0), porque NaN > qualquer número."""

    def to_internal_value(self, data):
        valor = super().to_internal_value(data)
        if not math.isfinite(valor):
            raise serializers.ValidationError("Número inválido")
        return valor


def _validar_foto(value):
    """Aceita data URL de imagem (o que o frontend envia hoje) ou URL https
    (caminho aberto pra Supabase Storage). Vazio vira None = sem foto."""
    v = (value or "").strip()
    if not v:
        return None
    if len(v) > MAX_FOTO_DATA_URL_CHARS:
        raise serializers.ValidationError({"fotoDataUrl": ["Foto grande demais. Escolha uma imagem menor."]})
    if not (v.startswith("data:image/") or v.startswith("https://")):
        raise serializers.ValidationError({"fotoDataUrl": ["Formato de foto inválido."]})
    return v


def _normalizar_data_entrada(value) -> str:
    """O modal manda 'AAAA-MM-DD'; os dados antigos podem vir como ISO completo.
    Sempre devolve ISO com fuso (UTC se não vier nenhum). Vazio = agora."""
    v = (value or "").strip()
    if not v:
        return datetime.now(timezone.utc).isoformat()
    try:
        dt = datetime.fromisoformat(v.replace("Z", "+00:00"))
    except ValueError:
        raise serializers.ValidationError({"quarentena": ["Data de entrada inválida."]})
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.isoformat()


class EstoqueQuarentenaSerializer(serializers.Serializer):
    motivo = serializers.CharField(max_length=500)
    fornecedor = serializers.CharField(max_length=200)
    dataEntrada = serializers.CharField(required=False, allow_blank=True, allow_null=True)


class EstoqueItemSerializer(serializers.Serializer):
    """Entrada de criação/edição de um item. `validated_data` sai já no formato
    das colunas de estoque_itens (quarentena achatada, foto em foto_data_url)."""
    nome = serializers.CharField(max_length=200)
    categoria = serializers.ChoiceField(choices=list(CATEGORIAS_ESTOQUE))
    quantidade = _NumeroFinito(min_value=0, max_value=MAX_QUANTIDADE)
    minimo = _NumeroFinito(min_value=0, max_value=MAX_QUANTIDADE, required=False, default=0)
    preco = _NumeroFinito(min_value=0, max_value=99_999_999, required=False, default=0)
    localizacao = serializers.CharField(max_length=200)
    descricao = serializers.CharField(required=False, allow_blank=True, allow_null=True, max_length=2000)
    aplicacao = serializers.CharField(required=False, allow_blank=True, allow_null=True, max_length=2000)
    fotoDataUrl = serializers.CharField(
        source="foto_data_url", required=False, allow_blank=True, allow_null=True,
    )
    status = serializers.ChoiceField(choices=["ativo", "quarentena"], required=False, default="ativo")
    quarentena = EstoqueQuarentenaSerializer(required=False, allow_null=True)

    def validate(self, attrs):
        quarentena = attrs.pop("quarentena", None)

        if attrs["status"] == "quarentena":
            if not quarentena:
                raise serializers.ValidationError({"quarentena": ["Informe o motivo e o fornecedor da quarentena."]})
            attrs["quarentena_motivo"] = quarentena["motivo"]
            attrs["quarentena_fornecedor"] = quarentena["fornecedor"]
            attrs["quarentena_data_entrada"] = _normalizar_data_entrada(quarentena.get("dataEntrada"))
        else:
            # Voltou pra ativo: limpa qualquer resquício de quarentena.
            attrs["quarentena_motivo"] = None
            attrs["quarentena_fornecedor"] = None
            attrs["quarentena_data_entrada"] = None

        attrs["foto_data_url"] = _validar_foto(attrs.get("foto_data_url"))
        for campo in ("descricao", "aplicacao"):
            attrs[campo] = (attrs.get(campo) or "").strip() or None
        attrs["preco"] = round(attrs["preco"], 2)
        attrs["quantidade"] = round(attrs["quantidade"], 3)
        attrs["minimo"] = round(attrs["minimo"], 3)
        return attrs


class EstoqueKitReceitaSerializer(serializers.Serializer):
    itemId = serializers.UUIDField()
    quantidade = _NumeroFinito(min_value=0.001, max_value=MAX_QUANTIDADE)


class EstoqueKitSerializer(serializers.Serializer):
    """Entrada de criação/edição de kit. `itens` sai como a lista que a função
    estoque_salvar_kit espera: [{"item_id": "<uuid>", "quantidade": n}, ...]."""
    nome = serializers.CharField(max_length=200)
    descricao = serializers.CharField(required=False, allow_blank=True, allow_null=True, max_length=2000)
    itens = EstoqueKitReceitaSerializer(many=True, allow_empty=False)
    servicoId = serializers.CharField(
        source="servico_id", required=False, allow_blank=True, allow_null=True, max_length=100,
    )
    fotoDataUrl = serializers.CharField(
        source="foto_data_url", required=False, allow_blank=True, allow_null=True,
    )

    def validate(self, attrs):
        vistos = set()
        itens = []
        for r in attrs["itens"]:
            item_id = str(r["itemId"])
            if item_id in vistos:
                raise serializers.ValidationError({"itens": ["O mesmo item aparece mais de uma vez na receita."]})
            vistos.add(item_id)
            itens.append({"item_id": item_id, "quantidade": round(r["quantidade"], 3)})
        attrs["itens"] = itens

        attrs["foto_data_url"] = _validar_foto(attrs.get("foto_data_url"))
        attrs["descricao"] = (attrs.get("descricao") or "").strip() or None
        attrs["servico_id"] = (attrs.get("servico_id") or "").strip() or None
        return attrs

# ── Catálogo de serviços ──────────────────────────────────────────────────────


class ServicoSerializer(serializers.Serializer):
    """Entrada de criação/edição de serviço. `validated_data` sai no formato das
    colunas de `servicos`. Preço 0 é aceito (ex.: cortesia); o modal do frontend
    já exige preço > 0 pro cadastro normal."""
    nome = serializers.CharField(max_length=200)
    categoria = serializers.CharField(max_length=100)
    preco = _NumeroFinito(min_value=0, max_value=99_999_999)
    duracao = serializers.CharField(max_length=50, required=False, allow_blank=True, default="")
    descricao = serializers.CharField(max_length=2000, required=False, allow_blank=True, allow_null=True, default="")
    ativo = serializers.BooleanField(required=False, default=True)

    def validate(self, attrs):
        for campo in ("nome", "categoria", "duracao"):
            attrs[campo] = (attrs.get(campo) or "").strip()
        attrs["descricao"] = (attrs.get("descricao") or "").strip()
        attrs["preco"] = round(attrs["preco"], 2)
        return attrs


# ── Orçamento ─────────────────────────────────────────────────────────────────

MAX_ITENS_ORCAMENTO = 100
MAX_VALOR_UNITARIO = 99_999_999


class OrcamentoItemSerializer(serializers.Serializer):
    """Um item (peça ou serviço) do orçamento. `id` só serve pra reaproveitar o
    custo já gravado quando o cliente não manda `custoUnitario` (quem não tem
    financeiro.ver_margem nunca recebe o custo, então não tem como devolvê-lo)."""
    id = serializers.UUIDField(required=False, allow_null=True)
    tipo = serializers.ChoiceField(choices=("peca", "servico"))
    descricao = serializers.CharField(max_length=300)
    marca = serializers.CharField(max_length=100, required=False, allow_blank=True, allow_null=True)
    quantidade = _NumeroFinito(min_value=0.001, max_value=MAX_QUANTIDADE)
    precoUnitario = _NumeroFinito(min_value=0, max_value=MAX_VALOR_UNITARIO)
    # Ausente = "não mexer" (preserva o que existe); null = limpar.
    custoUnitario = _NumeroFinito(min_value=0, max_value=MAX_VALOR_UNITARIO, required=False, allow_null=True)
    motivo = serializers.CharField(max_length=500, required=False, allow_blank=True, allow_null=True)
    estoqueItemId = serializers.UUIDField(required=False, allow_null=True)
    servicoId = serializers.UUIDField(required=False, allow_null=True)

    def validate(self, attrs):
        attrs["descricao"] = attrs["descricao"].strip()
        if not attrs["descricao"]:
            raise serializers.ValidationError({"descricao": ["Informe a descrição do item."]})
        if attrs.get("estoqueItemId") and attrs["tipo"] != "peca":
            raise serializers.ValidationError({"estoqueItemId": ["Só peças se ligam ao Estoque."]})
        if attrs.get("servicoId") and attrs["tipo"] != "servico":
            raise serializers.ValidationError({"servicoId": ["Só serviços se ligam ao Catálogo."]})
        return attrs


class OrcamentoSerializer(serializers.Serializer):
    """Entrada de salvamento do rascunho (PUT/PATCH). A lista de itens, quando
    vem, SUBSTITUI a anterior inteira."""
    validadeDias = serializers.IntegerField(min_value=1, max_value=90, required=False)
    observacoes = serializers.CharField(max_length=2000, required=False, allow_blank=True, allow_null=True)
    itens = OrcamentoItemSerializer(many=True, required=False, max_length=MAX_ITENS_ORCAMENTO)


CANAIS_APROVACAO = ("whatsapp", "presencial", "telefone", "app", "outro")   # o canal "link" só o link público usa


class OrcamentoAprovacaoSerializer(serializers.Serializer):
    """O mecânico registra a resposta que o cliente deu fora do sistema."""
    canal = serializers.ChoiceField(choices=CANAIS_APROVACAO, required=False, default="whatsapp")
    observacao = serializers.CharField(max_length=500, required=False, allow_blank=True, allow_null=True)
    # Assinatura desenhada do cliente (canvas.toDataURL('image/png')). Opcional.
    # Vira bytes de um PNG limpo, ou None se o traço veio em branco.
    assinatura = serializers.CharField(max_length=600_000, required=False, allow_blank=True, allow_null=True)

    def validate_assinatura(self, value):
        if not value:
            return None
        from .orcamento_pdf import decodificar_assinatura
        try:
            return decodificar_assinatura(value)
        except ValueError as e:
            raise serializers.ValidationError(str(e))


class LinkOrcamentoSerializer(serializers.Serializer):
    """Gerar o link público do orçamento. `renovar` revoga o link atual e cria outro."""
    renovar = serializers.BooleanField(required=False, default=False)


class AprovacaoPublicaSerializer(serializers.Serializer):
    """O cliente aprova pelo link: precisa dizer quem é e aceitar explicitamente."""
    nome = serializers.CharField(min_length=2, max_length=120)
    aceito = serializers.BooleanField()
    observacao = serializers.CharField(max_length=500, required=False, allow_blank=True, allow_null=True)

    def validate_nome(self, value):
        if any(ord(c) < 32 for c in value):
            raise serializers.ValidationError("Nome inválido.")
        return value

    def validate_aceito(self, value):
        if value is not True:
            raise serializers.ValidationError("Confirme que aceita o orçamento.")
        return value


class ConclusaoOrdemSerializer(serializers.Serializer):
    """Conclusão do serviço (Fase 5). `ignorarFaltas`: baixa só o que existe em estoque."""
    observacao = serializers.CharField(max_length=1000, required=False, allow_blank=True, allow_null=True)
    ignorarFaltas = serializers.BooleanField(required=False, default=False)


# ── Pagamento e entrega da OS (migration 0012) ───────────────────────────────

FORMAS_COM_TAXA = ("pix", "debito", "credito")


class PreviaPagamentoSerializer(serializers.Serializer):
    valor = serializers.DecimalField(max_digits=12, decimal_places=2, min_value=Decimal("0.01"))
    taxa = serializers.DecimalField(max_digits=12, decimal_places=2, min_value=Decimal("0"),
                                    required=False, default=Decimal("0"))

    def validate(self, attrs):
        if attrs["taxa"] >= attrs["valor"]:
            raise serializers.ValidationError({"taxa": ["A taxa precisa ser menor que o valor recebido."]})
        return attrs


class PagamentoOSSerializer(PreviaPagamentoSerializer):
    """Um recebimento na OS. `chave` identifica a tentativa e é repetida no reenvio. context: hoje."""
    formaPagamento = serializers.ChoiceField(choices=list(FORMAS_PAGAMENTO))
    data = serializers.DateField()
    chave = serializers.CharField(min_length=8, max_length=80)

    def validate_data(self, value):
        if value > self.context["hoje"]:
            raise serializers.ValidationError("A data do recebimento não pode ser no futuro.")
        if value < campos.DATA_MIN:
            raise serializers.ValidationError("Data muito antiga.")
        return value

    def validate(self, attrs):
        attrs = super().validate(attrs)
        if attrs["taxa"] > 0 and attrs["formaPagamento"] not in FORMAS_COM_TAXA:
            raise serializers.ValidationError({"taxa": ["Só Pix, débito e crédito têm taxa."]})
        return attrs


class EntregaOSSerializer(serializers.Serializer):
    """Saída do veículo. context: hoje, entrada (data de entrada da OS ou None)."""
    data = serializers.DateField()
    hora = serializers.CharField(max_length=5)
    kmSaida = serializers.CharField(max_length=20, required=False, allow_blank=True, default="")
    confirmarSaldoAberto = serializers.BooleanField(required=False, default=False)

    def validate_data(self, value):
        if value > self.context["hoje"]:
            raise serializers.ValidationError("A data da entrega não pode ser no futuro.")
        entrada = self.context.get("entrada")
        if value < campos.DATA_MIN or (entrada and value < entrada):
            raise serializers.ValidationError("A entrega não pode ser antes da entrada do veículo.")
        return value

    def validate_hora(self, value):
        return campos.hora(value)

    def validate_kmSaida(self, value):
        return campos.km(value)


class ClienteAvisadoSerializer(serializers.Serializer):
    """Marca/desmarca que o cliente foi avisado de que o serviço terminou."""
    avisado = serializers.BooleanField()


class AlertaDispensarSerializer(serializers.Serializer):
    """Esconde um alerta pra este usuário: adiar N dias, ou dispensar até o problema se resolver."""
    modo = serializers.ChoiceField(choices=["adiar", "dispensar"])
    dias = serializers.IntegerField(min_value=1, max_value=30, required=False)

    def validate(self, attrs):
        if attrs["modo"] == "adiar" and "dias" not in attrs:
            raise serializers.ValidationError({"dias": "Informe por quantos dias adiar (1 a 30)."})
        return attrs


class AlertaLimparSerializer(serializers.Serializer):
    ids = serializers.ListField(child=serializers.CharField(max_length=120), allow_empty=True, max_length=200)


class OrcamentoRecusaSerializer(serializers.Serializer):
    motivo = serializers.CharField(max_length=500, required=False, allow_blank=True, allow_null=True)


# ── Visão Geral ───────────────────────────────────────────────────────────────

class OficinaConfigSerializer(serializers.Serializer):
    """Dados da oficina (tela Configurações). PUT manda tudo: o que vier substitui o que havia."""
    nome = serializers.CharField(max_length=120)
    telefone = serializers.CharField(max_length=30, required=False, allow_blank=True, default="")
    email = serializers.EmailField(max_length=200, required=False, allow_blank=True, default="")
    endereco = serializers.CharField(max_length=300, required=False, allow_blank=True, default="")
    valorHora = _NumeroFinito(min_value=0, max_value=99_999, required=False, default=0)
    horaAbertura = serializers.RegexField(r"^([01]\d|2[0-3]):[0-5]\d$", max_length=5)
    horaFechamento = serializers.RegexField(r"^([01]\d|2[0-3]):[0-5]\d$", max_length=5)

    def validate_nome(self, value):
        if len(value.strip()) < 2:
            raise serializers.ValidationError("Informe o nome da oficina.")
        return value.strip()

    def validate(self, attrs):
        if attrs["horaFechamento"] <= attrs["horaAbertura"]:   # 'HH:MM' compara certo como texto
            raise serializers.ValidationError({"horaFechamento": ["Deve ser depois do horário de abertura."]})
        attrs["telefone"] = attrs["telefone"].strip()
        attrs["endereco"] = attrs["endereco"].strip()
        attrs["valorHora"] = round(attrs["valorHora"], 2)
        return attrs


class MetaMensalSerializer(serializers.Serializer):
    """Meta de faturamento mensal da oficina. `null` = remover a meta."""
    valor = _NumeroFinito(min_value=0, max_value=99_999_999, allow_null=True)
