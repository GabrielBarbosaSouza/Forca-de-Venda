import json
import logging
from flask import Blueprint, request, jsonify, session
from database import obter_conexao
from services.ia_service import consultar_ia_modulo, diagnostico_ia
from .auth import login_obrigatorio

logger = logging.getLogger(__name__)

ia_bp = Blueprint("ia", __name__)

MODULOS_VALIDOS = {"CLIENTES", "ORCAMENTOS", "PEDIDOS", "AMPLA_IA"}


def _registrar_conversa(
    cursor,
    *,
    movchave,
    modulo,
    usucodigo,
    papel,
    mensagem,
    acao_json=None,
    confirmado="N",
):
    cursor.execute("SELECT GEN_ID(GEN_FV_CONVERSA_IA_ID, 1) FROM RDB$DATABASE")
    novo_id = int(cursor.fetchone()[0])
    cursor.execute(
        """
        INSERT INTO FV_CONVERSA_IA (
            ID_CONVERSA, MOVCHAVE, MODULO, USUCODIGO, PAPEL,
            MENSAGEM, ACAO_JSON, CONFIRMADO
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        [
            novo_id,
            movchave,
            modulo,
            usucodigo,
            papel,
            mensagem,
            json.dumps(acao_json, ensure_ascii=False) if acao_json is not None else None,
            confirmado,
        ],
    )
    return novo_id


def _parse_movchave(movchave):
    try:
        return int(movchave) if movchave not in (None, "", "Automático") else None
    except (TypeError, ValueError):
        return None


@ia_bp.route("/api/ia/status", methods=["GET"])
@login_obrigatorio
def status_ia():
    info = diagnostico_ia()
    return jsonify({"status": "ok", **info})


@ia_bp.route("/api/ia/chat", methods=["POST"])
@login_obrigatorio
def chat_ia():
    dados = request.get_json(silent=True) or {}
    modulo = str(dados.get("modulo") or "").strip().upper()
    mensagem = str(dados.get("mensagem") or "").strip()
    contexto = dados.get("contexto") or {}
    movchave = dados.get("movchave")
    usuario_id = int(session.get("usuario_id") or 1)

    if modulo not in MODULOS_VALIDOS:
        return jsonify({"status": "erro", "mensagem": "Módulo inválido para IA."}), 400
    if not mensagem:
        return jsonify({"status": "erro", "mensagem": "Digite uma mensagem."}), 400
    if not isinstance(contexto, dict):
        contexto = {}

    movchave_int = _parse_movchave(movchave)
    resultado = consultar_ia_modulo(modulo, mensagem, contexto)
    status_ia_resp = resultado.get("status", "erro")

    id_resp = None
    aviso_log = None
    try:
        with obter_conexao() as conexao:
            with conexao.cursor() as cursor:
                _registrar_conversa(
                    cursor,
                    movchave=movchave_int,
                    modulo=modulo,
                    usucodigo=usuario_id,
                    papel="USER",
                    mensagem=mensagem[:4000],
                    confirmado="N",
                )
                if status_ia_resp == "ok":
                    id_resp = _registrar_conversa(
                        cursor,
                        movchave=movchave_int,
                        modulo=modulo,
                        usucodigo=usuario_id,
                        papel="ASSISTANT",
                        mensagem=resultado["resposta"][:4000],
                        acao_json=resultado.get("acao"),
                        confirmado="N",
                    )
            conexao.commit()
    except Exception as erro:
        logger.exception("Falha ao gravar histórico em FV_CONVERSA_IA")
        aviso_log = f"Falha ao gravar histórico em FV_CONVERSA_IA: {erro}"

    payload = {
        "status": status_ia_resp,
        "id_conversa": id_resp,
        "resposta": resultado["resposta"],
        "acao": resultado.get("acao"),
        "modelo": resultado.get("modelo"),
    }
    if resultado.get("http_status"):
        payload["http_status"] = resultado["http_status"]
    if aviso_log:
        payload["aviso_log"] = aviso_log

    if status_ia_resp == "indisponivel":
        return jsonify(payload), 503
    if status_ia_resp == "erro":
        return jsonify(payload), 502
    return jsonify(payload)


@ia_bp.route("/api/ia/confirmar", methods=["POST"])
@login_obrigatorio
def confirmar_acao_ia():
    dados = request.get_json(silent=True) or {}
    usuario_id = int(session.get("usuario_id") or 1)
    modulo = str(dados.get("modulo") or "").strip().upper()
    movchave = dados.get("movchave")
    acao = dados.get("acao")

    if modulo not in MODULOS_VALIDOS or not isinstance(acao, dict) or not acao:
        return jsonify({"status": "erro", "mensagem": "Dados de confirmação inválidos."}), 400

    tipo_acao = str(acao.get("tipo") or "").strip()
    if not tipo_acao:
        return jsonify({"status": "erro", "mensagem": "Tipo de ação ausente."}), 400

    movchave_int = _parse_movchave(movchave)

    try:
        with obter_conexao() as conexao:
            with conexao.cursor() as cursor:
                id_conf = _registrar_conversa(
                    cursor,
                    movchave=movchave_int,
                    modulo=modulo,
                    usucodigo=usuario_id,
                    papel="TOOL",
                    mensagem=f"Usuário confirmou ação proposta pela IA ({tipo_acao}).",
                    acao_json=acao,
                    confirmado="S",
                )
            conexao.commit()
        return jsonify({
            "status": "sucesso",
            "modo": "apenas_tela",
            "id_conversa": id_conf,
            "acao_registrada": tipo_acao,
            "payload": acao.get("payload") or {},
        })
    except Exception:
        logger.exception("Falha ao confirmar ação da IA em FV_CONVERSA_IA")
        return jsonify({"status": "erro", "mensagem": "Falha ao registrar confirmação."}), 500