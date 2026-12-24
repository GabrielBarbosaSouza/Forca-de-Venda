import json
import os
from urllib import request as urlrequest
from urllib.error import HTTPError, URLError


DEFAULT_GEMINI_MODEL = "gemini-2.5-flash"


def obter_modelo_gemini() -> str:
    modelo = (os.getenv("GEMINI_MODEL") or "").strip()
    return modelo or DEFAULT_GEMINI_MODEL


def _montar_instrucao_modulo(modulo: str) -> str:
    base = (
        "Você é um assistente integrado ao sistema Força de Venda (Ampla Tecnologia / SisAmpla). "
        "Nunca acesse banco diretamente; apenas proponha uma ação estruturada quando o usuário pedir "
        "para criar ou alterar dados. Nunca peça ou repita senhas, tokens ou chaves. "
        "Responda SEMPRE em JSON válido no formato: "
        '{"resposta": "texto curto em pt-BR", "acao": null | {"tipo": "...", "payload": {...}}}.'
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
    return f"{base} {regras.get((modulo or '').upper(), '')}"


def consultar_ia_modulo(modulo: str, mensagem: str, contexto: dict | None = None) -> dict:
    modelo = obter_modelo_gemini()
    api_key = (os.getenv("GEMINI_API_KEY") or "").strip()
    if not api_key:
        return {
            "status": "indisponivel",
            "resposta": "GEMINI_API_KEY não configurada no ambiente. Preencha os campos manualmente.",
            "acao": None,
            "modelo": modelo,
        }

    prompt_usuario = json.dumps(
        {"modulo": (modulo or "").upper(), "mensagem": mensagem, "contexto": contexto or {}},
        ensure_ascii=False,
    )

    endpoint = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{modelo}:generateContent"
    )
    corpo = {
        "systemInstruction": {"parts": [{"text": _montar_instrucao_modulo(modulo)}]},
        "contents": [{"role": "user", "parts": [{"text": prompt_usuario}]}],
        "generationConfig": {
            "temperature": 0.2,
            "maxOutputTokens": 600,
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

    try:
        with urlrequest.urlopen(req, timeout=20) as resp:
            raw = json.loads(resp.read().decode("utf-8"))
        texto = (
            raw.get("candidates", [{}])[0]
            .get("content", {})
            .get("parts", [{}])[0]
            .get("text", "")
        )
        parsed = json.loads(texto) if texto else {}
        return {
            "status": "ok",
            "resposta": str(parsed.get("resposta") or "Proposta gerada. Revise antes de gravar."),
            "acao": parsed.get("acao"),
            "modelo": modelo,
        }
    except HTTPError as erro:
        if erro.code == 429:
            msg = "Limite de requisições do plano gratuito atingido (429). Aguarde um pouco e tente novamente."
        else:
            msg = f"Não foi possível consultar a IA agora (HTTP {erro.code}). Continue manualmente."
        return {
            "status": "erro",
            "resposta": msg,
            "acao": None,
            "modelo": modelo,
        }
    except (URLError, TimeoutError, json.JSONDecodeError, KeyError, IndexError) as erro:
        return {
            "status": "erro",
            "resposta": f"Não foi possível consultar a IA agora ({erro}). Continue manualmente.",
            "acao": None,
            "modelo": modelo,
        }