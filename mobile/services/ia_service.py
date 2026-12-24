import json
import logging
import os
import re
from urllib import request as urlrequest
from urllib.error import HTTPError, URLError

logger = logging.getLogger(__name__)

DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite"
DEFAULT_GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta"
MENSAGEM_FORA_ESCOPO = (
    "Fui programada apenas para responder e auxiliar sobre o sistema Força de Venda "
    "(clientes/fornecedores, orçamentos, pedidos de venda e operação)."
)

ACOES_PERMITIDAS = {
    "CLIENTES": {"buscar_cliente", "preparar_cliente"},
    "ORCAMENTOS": {"preparar_orcamento", "preparar_conversao_pedido"},
    "PEDIDOS": {"preparar_pedido"},
    "AMPLA_IA": {
        "buscar_cliente",
        "preparar_cliente",
        "preparar_orcamento",
        "preparar_conversao_pedido",
        "preparar_pedido",
    },
}

PADROES_FORA_ESCOPO = (
    r"\bquem\s+descobriu\b",
    r"\bcapital\s+d[oa]\b",
    r"\bpresidente\s+d[oa]\b",
    r"\breceita\s+de\b",
    r"\bpiada\b",
    r"\bfilme\b|\bs[eé]rie\b|\bm[uú]sica\b|\bjogo\b",
    r"\bhor[oó]scopo\b|\bsigno\b",
    r"\bquanto\s+[eé]\s+\d+\s*[\+\-\*\/]\s*\d+",
)


def obter_modelo_gemini() -> str:
    modelo = (os.getenv("GEMINI_MODEL") or "").strip()
    if not modelo or modelo.endswith("gemini-2.5-flash"):
        return DEFAULT_GEMINI_MODEL
    return modelo.removeprefix("models/")


def obter_base_url_gemini() -> str:
    base = (os.getenv("GEMINI_API_BASE") or "").strip().rstrip("/")
    return base or DEFAULT_GEMINI_BASE_URL


def diagnostico_ia() -> dict:
    api_key = (os.getenv("GEMINI_API_KEY") or "").strip()
    return {
        "configurada": bool(api_key),
        "modelo": obter_modelo_gemini(),
        "base_url": obter_base_url_gemini(),
        "timeout_segundos": _ler_timeout(),
    }


def _ler_timeout() -> int:
    bruto = (os.getenv("GEMINI_TIMEOUT") or "30").strip()
    try:
        valor = int(bruto)
        return valor if 5 <= valor <= 120 else 30
    except ValueError:
        return 30


def _mensagem_fora_de_escopo(mensagem: str, contexto: dict | None = None) -> bool:
    texto = (mensagem or "").strip().lower()
    if not texto:
        return False

    ctx = contexto or {}
    if ctx.get("ultima_acao") or ctx.get("ultima_resposta"):
        acompanhamento = (
            "o que", "qual", "como", "isso", "acima", "anterior",
            "altera", "muda", "confirma", "fez", "fiz", "explica",
        )
        if any(p in texto for p in acompanhamento):
            return False

    termos_sistema = (
        "cliente", "fornecedor", "cadastro", "cpf", "cnpj",
        "orçamento", "orcamento", "pedido", "venda", "item", "produto",
        "estoque", "cfop", "movtipo", "firebird", "banco", "base",
        "tabela", "nota", "nf-e", "nfe", "login", "usuário", "usuario",
        "sistema", "ampla", "sisampla", "conversa", "ação", "acao",
    )
    if any(t in texto for t in termos_sistema):
        return False

    return any(re.search(padrao, texto) for padrao in PADROES_FORA_ESCOPO)


def _detectar_multi_etapa(mensagem: str) -> bool:
    texto = (mensagem or "").strip().lower()
    pede_cliente = any(t in texto for t in ("cadastr", "criar cliente", "novo cliente", "cliente "))
    pede_movimento = any(t in texto for t in ("pedido", "orçamento", "orcamento"))
    conector = any(t in texto for t in (" e depois ", " depois ", " e fazer ", " e criar ", " e montar ", " em seguida "))
    return pede_cliente and pede_movimento and conector


def _montar_instrucao_modulo(modulo: str) -> str:
    mod = (modulo or "AMPLA_IA").upper()
    base = (
        "Você é um assistente integrado EXCLUSIVAMENTE ao sistema Força de Venda (Ampla Tecnologia / SisAmpla). "
        "REGRA 1 (ESCOPO): Responda APENAS sobre o sistema Força de Venda, clientes/fornecedores, "
        "orçamentos, pedidos de venda, regras fiscais/operacionais e perguntas sobre o que você acabou de propor. "
        "Se o usuário fizer qualquer pergunta fora do sistema (história, atualidades, ciência, entretenimento, "
        "matemática solta, vida pessoal, código genérico não ligado ao sistema), NÃO responda o conteúdo e "
        f'retorne EXATAMENTE: {{"resposta": "{MENSAGEM_FORA_ESCOPO}", "acao": null}}. '
        "REGRA 2 (APENAS PREENCHER NA TELA): Nunca acesse ou grave no banco diretamente; apenas proponha uma ação "
        "estruturada com os campos conhecidos no 'payload' para preencher a tela e o usuário revisar/salvar. "
        "REGRA 3 (UM PASSO DE CADA VEZ): Se o usuário pedir mais de uma operação na mesma mensagem "
        "(ex.: cadastrar um cliente E depois fazer um pedido ou orçamento para ele), avise explicitamente que é necessário "
        "fazer um passo de cada vez: proponha SOMENTE a primeira ação (ex.: 'preparar_cliente') com os dados informados "
        "e oriente que, após confirmar e salvar o cliente na tela, ele deve pedir o pedido ou orçamento. "
        "Nunca peça ou repita senhas, tokens ou chaves. "
        "Responda SEMPRE em JSON válido no formato: "
        '{"resposta": "texto curto e objetivo em pt-BR", "acao": null | {"tipo": "...", "payload": {...}}}.'
    )
    regras = {
        "CLIENTES": "Ações permitidas: buscar_cliente, preparar_cliente.",
        "ORCAMENTOS": (
            "Ações permitidas: preparar_orcamento, preparar_conversao_pedido. "
            "Orçamentos usam MOVTIPO='S', MOVTIPO2='O' e CFOP sem baixa de estoque."
        ),
        "PEDIDOS": "Ações permitidas: preparar_pedido. Pedidos usam MOVTIPO='S', MOVTIPO2='P'.",
        "AMPLA_IA": (
            "Você está no modo ampla.ia (chat unificado). "
            "O usuário pode pedir ajuda ou ações para Clientes/Fornecedores, Orçamentos e Pedidos de Venda. "
            "Ações permitidas: buscar_cliente, preparar_cliente, preparar_orcamento, "
            "preparar_conversao_pedido, preparar_pedido. "
            "Orçamentos usam MOVTIPO='S', MOVTIPO2='O' e CFOP sem baixa de estoque. "
            "Pedidos usam MOVTIPO='S', MOVTIPO2='P'."
        ),
    }
    return f"{base} {regras.get(mod, regras['AMPLA_IA'])}"


def _extrair_texto_gemini(raw: dict) -> str:
    candidatos = raw.get("candidates") or []
    if not candidatos:
        return ""
    partes = ((candidatos[0].get("content") or {}).get("parts")) or []
    textos = [p.get("text", "") for p in partes if isinstance(p, dict) and p.get("text")]
    return "\n".join(textos).strip()


def _normalizar_acao(modulo: str, acao) -> dict | None:
    if not isinstance(acao, dict):
        return None
    tipo = str(acao.get("tipo") or "").strip()
    permitidas = ACOES_PERMITIDAS.get((modulo or "AMPLA_IA").upper(), set())
    if not tipo or tipo not in permitidas:
        return None
    payload = acao.get("payload")
    if not isinstance(payload, dict):
        payload = {}
    return {"tipo": tipo, "payload": payload}


def _parsear_resposta_modelo(modulo: str, texto: str) -> tuple[str, dict | None]:
    if not texto:
        return "Proposta gerada. Revise antes de gravar.", None

    limpo = texto.strip()
    if limpo.startswith("```"):
        linhas = [ln for ln in limpo.splitlines() if not ln.strip().startswith("```")]
        limpo = "\n".join(linhas).strip()

    try:
        parsed = json.loads(limpo)
        if isinstance(parsed, dict):
            resposta = str(parsed.get("resposta") or parsed.get("mensagem") or "").strip()
            acao = _normalizar_acao(modulo, parsed.get("acao"))
            return (resposta or "Proposta gerada. Revise antes de gravar."), acao
    except json.JSONDecodeError:
        pass

    return limpo, None


def _chamar_gemini(modelo: str, api_key: str, modulo: str, mensagem: str, contexto: dict) -> dict:
    prompt_usuario = json.dumps(
        {"modulo": (modulo or "").upper(), "mensagem": mensagem, "contexto": contexto or {}},
        ensure_ascii=False,
    )
    endpoint = f"{obter_base_url_gemini()}/models/{modelo}:generateContent"
    corpo = {
        "systemInstruction": {"parts": [{"text": _montar_instrucao_modulo(modulo)}]},
        "contents": [{"role": "user", "parts": [{"text": prompt_usuario}]}],
        "generationConfig": {
            "temperature": 0.1,
            "maxOutputTokens": 1400,
            "responseMimeType": "application/json",
        },
    }

    req = urlrequest.Request(
        endpoint,
        data=json.dumps(corpo).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "x-goog-api-key": api_key,
        },
        method="POST",
    )

    with urlrequest.urlopen(req, timeout=_ler_timeout()) as resp:
        return json.loads(resp.read().decode("utf-8"))


def consultar_ia_modulo(modulo: str, mensagem: str, contexto: dict | None = None) -> dict:
    modelo_configurado = obter_modelo_gemini()
    ctx = contexto if isinstance(contexto, dict) else {}

    if _mensagem_fora_de_escopo(mensagem, ctx):
        return {
            "status": "ok",
            "resposta": MENSAGEM_FORA_ESCOPO,
            "acao": None,
            "modelo": modelo_configurado,
        }

    api_key = (os.getenv("GEMINI_API_KEY") or "").strip()
    if not api_key:
        return {
            "status": "indisponivel",
            "resposta": "GEMINI_API_KEY não configurada no ambiente. Preencha os campos manualmente.",
            "acao": None,
            "modelo": modelo_configurado,
        }

    aviso_multi_etapa = _detectar_multi_etapa(mensagem)
    modelos_tentativa = [modelo_configurado]
    if modelo_configurado != DEFAULT_GEMINI_MODEL:
        modelos_tentativa.append(DEFAULT_GEMINI_MODEL)

    ultimo_erro = None
    for idx, modelo in enumerate(modelos_tentativa):
        try:
            raw = _chamar_gemini(modelo, api_key, modulo, mensagem, ctx)
            texto = _extrair_texto_gemini(raw)
            resposta, acao = _parsear_resposta_modelo(modulo, texto)

            if aviso_multi_etapa and "um passo de cada vez" not in resposta.lower():
                resposta = (
                    "Para segurança dos dados, é preciso fazer um passo de cada vez. "
                    + resposta
                    + " Depois de confirmar e salvar o cliente, peça o pedido ou orçamento."
                )

            return {
                "status": "ok",
                "resposta": resposta,
                "acao": acao,
                "modelo": modelo,
            }
        except HTTPError as erro:
            corpo_erro = ""
            try:
                corpo_erro = erro.read().decode("utf-8", errors="replace").strip()
            except Exception:
                corpo_erro = ""
            logger.error("Gemini HTTPError %s no modelo %s: %s", erro.code, modelo, corpo_erro[:1000])

            detalhe_google = ""
            if corpo_erro:
                try:
                    err_json = json.loads(corpo_erro)
                    detalhe_google = str(((err_json.get("error") or {}).get("message")) or "").strip()
                except Exception:
                    detalhe_google = corpo_erro[:240]

            if erro.code == 404 and idx + 1 < len(modelos_tentativa):
                ultimo_erro = (erro.code, f"Modelo '{modelo}' não encontrado; tentando fallback.")
                continue

            if erro.code == 429:
                msg = "Limite de requisições do plano atingido (429). Aguarde e tente novamente."
            elif detalhe_google:
                msg = f"Erro na API Gemini (HTTP {erro.code}): {detalhe_google}"
            else:
                msg = f"Não foi possível consultar a IA agora (HTTP {erro.code})."

            return {
                "status": "erro",
                "resposta": msg,
                "acao": None,
                "modelo": modelo,
                "http_status": erro.code,
            }
        except (URLError, TimeoutError, json.JSONDecodeError, KeyError, IndexError) as erro:
            logger.exception("Falha ao consultar Gemini no modelo %s", modelo)
            ultimo_erro = (None, str(erro))

    detalhe = ultimo_erro[1] if ultimo_erro else "falha desconhecida"
    return {
        "status": "erro",
        "resposta": f"Não foi possível consultar a IA agora ({detalhe}).",
        "acao": None,
        "modelo": modelo_configurado,
    }