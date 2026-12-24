import json
from flask import Blueprint, request, jsonify, session
from database import obter_conexao
from services.ia_service import consultar_ia_modulo
from .auth import login_obrigatorio

ia_bp = Blueprint("ia", __name__)

MODULOS_VALIDOS = {"CLIENTES", "ORCAMENTOS", "PEDIDOS", "AMPLA_IA"}


def _registrar_conversa(cursor, *, movchave, modulo, usucodigo, papel, mensagem, acao_json=None, confirmado="N"):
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


@ia_bp.route("/api/ia/chat", methods=["POST"])
@login_obrigatorio
def chat_ia():
    dados = request.get_json(force=True) or {}
    modulo = str(dados.get("modulo") or "").strip().upper()
    mensagem = str(dados.get("mensagem") or "").strip()
    contexto = dados.get("contexto") or {}
    movchave = dados.get("movchave")
    usuario_id = int(session.get("usuario_id") or 1)

    if modulo not in MODULOS_VALIDOS:
        return jsonify({"status": "erro", "mensagem": "Módulo inválido para IA."}), 400
    if not mensagem:
        return jsonify({"status": "erro", "mensagem": "Digite uma mensagem."}), 400

    try:
        movchave_int = int(movchave) if movchave not in (None, "", "Automático") else None
    except (TypeError, ValueError):
        movchave_int = None

    resultado = consultar_ia_modulo(modulo, mensagem, contexto)
    status_ia = resultado.get("status", "erro")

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
                if status_ia == "ok":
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
        aviso_log = f"Falha ao gravar histórico em FV_CONVERSA_IA: {erro}"

    payload = {
        "status": status_ia,
        "id_conversa": id_resp,
        "resposta": resultado["resposta"],
        "acao": resultado.get("acao"),
        "modelo": resultado.get("modelo"),
    }
    if aviso_log:
        payload["aviso_log"] = aviso_log

    if status_ia == "indisponivel":
        return jsonify(payload), 503
    if status_ia == "erro":
        return jsonify(payload), 502
    return jsonify(payload)


@ia_bp.route("/api/ia/confirmar", methods=["POST"])
@login_obrigatorio
def confirmar_acao_ia():
    dados = request.get_json(force=True) or {}
    usuario_id = int(session.get("usuario_id") or 1)
    modulo = str(dados.get("modulo") or "").strip().upper()
    movchave = dados.get("movchave")
    acao = dados.get("acao")

    if modulo not in MODULOS_VALIDOS or not acao:
        return jsonify({"status": "erro", "mensagem": "Dados de confirmação inválidos."}), 400

    try:
        movchave_int = int(movchave) if movchave not in (None, "", "Automático") else None
    except (TypeError, ValueError):
        movchave_int = None

    try:
        with obter_conexao() as conexao:
            with conexao.cursor() as cursor:
                id_conf = _registrar_conversa(
                    cursor,
                    movchave=movchave_int,
                    modulo=modulo,
                    usucodigo=usuario_id,
                    papel="TOOL",
                    mensagem="Usuário confirmou ação proposta pela IA.",
                    acao_json=acao,
                    confirmado="S",
                )
            conexao.commit()
        return jsonify({"status": "sucesso", "id_conversa": id_conf})
    except Exception as erro:
        return jsonify({"status": "erro", "mensagem": str(erro)}), 500