from datetime import date
from flask import Blueprint, request, jsonify
from database import obter_conexao, converter_linhas_em_dicionarios

clientes_bp = Blueprint("clientes", __name__)


def _somente_digitos(valor, limite=None):
    digitos = "".join(ch for ch in str(valor or "") if ch.isdigit())
    return digitos[:limite] if limite else digitos


@clientes_bp.route("/api/clientes", methods=["GET"])
def listar_clientes():
    busca = (request.args.get("busca") or "").strip().upper()
    try:
        with obter_conexao() as conexao:
            with conexao.cursor() as cursor:
                if busca:
                    like_termo = f"%{busca}%"
                    digitos_busca = _somente_digitos(busca)
                    if digitos_busca:
                        cursor.execute(
                            """
                            SELECT FIRST 100
                                FORCODIGO, FORCNPJ, FORNOME, FORFANTASIA,
                                FORTIP, FORFISJURIDICA, FORCONTRIBUINTEICMS,
                                FORCIDADE, FORESTADO, FORFONE, FORCELULAR, FORE-MAIL
                            FROM CPAFOR
                            WHERE UPPER(COALESCE(FORNOME, '')) LIKE ?
                               OR COALESCE(FORCNPJ, '') LIKE ?
                               OR CAST(FORCODIGO AS VARCHAR(20)) LIKE ?
                            ORDER BY FORCODIGO DESC
                            """,
                            [like_termo, f"%{digitos_busca}%", f"%{digitos_busca}%"],
                        )
                    else:
                        cursor.execute(
                            """
                            SELECT FIRST 100
                                FORCODIGO, FORCNPJ, FORNOME, FORFANTASIA,
                                FORTIP, FORFISJURIDICA, FORCONTRIBUINTEICMS,
                                FORCIDADE, FORESTADO, FORFONE, FORCELULAR, FOREMAIL
                            FROM CPAFOR
                            WHERE UPPER(COALESCE(FORNOME, '')) LIKE ?
                               OR UPPER(COALESCE(FORFANTASIA, '')) LIKE ?
                            ORDER BY FORCODIGO DESC
                            """,
                            [like_termo, like_termo],
                        )
                else:
                    cursor.execute(
                        """
                        SELECT FIRST 100
                            FORCODIGO, FORCNPJ, FORNOME, FORFANTASIA,
                            FORTIP, FORFISJURIDICA, FORCONTRIBUINTEICMS,
                            FORCIDADE, FORESTADO, FORFONE, FORCELULAR, FOREMAIL
                        FROM CPAFOR
                        ORDER BY FORCODIGO DESC
                        """
                    )
                clientes = converter_linhas_em_dicionarios(cursor)
                return jsonify({"status": "sucesso", "clientes": clientes})
    except Exception as erro:
        return jsonify({"status": "erro", "mensagem": str(erro)}), 500


@clientes_bp.route("/api/clientes/<int:codigo>", methods=["GET"])
def obter_cliente(codigo):
    try:
        with obter_conexao() as conexao:
            with conexao.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT FIRST 1
                        FORCODIGO, FORCNPJ, FORESTADO, FORIESTADUAL,
                        FORFISJURIDICA, FORCONTRIBUINTEICMS, FORTIP,
                        FORNOME, FORFANTASIA, FORCEP, FORBAIRRO,
                        FORCODMUNICIPIO, FORCIDADE, FORDTCADASTRO,
                        FORENDERECO, FORNUMEROCASA, FORCOMPLEMENTOEND,
                        FOREMAIL, FORCONTATO, FORDDDFONE, FORFONE, FORCELULAR
                    FROM CPAFOR
                    WHERE FORCODIGO = ?
                    """,
                    [codigo],
                )
                registros = converter_linhas_em_dicionarios(cursor)
                if not registros:
                    return jsonify({
                        "status": "nao_encontrado",
                        "mensagem": "Cadastro não encontrado.",
                    }), 404
                return jsonify({"status": "sucesso", "cliente": registros[0]})
    except Exception as erro:
        return jsonify({"status": "erro", "mensagem": str(erro)}), 500


@clientes_bp.route("/api/clientes", methods=["POST"])
def salvar_cliente():
    dados = request.get_json(force=True) or {}

    forcodigo = int(dados.get("forcodigo") or 0)
    forcnpj = _somente_digitos(dados.get("forcnpj"), 14)
    forestado = str(dados.get("forestado") or "SP").strip().upper()[:2]
    foriestadual = str(dados.get("foriestadual") or "").strip()[:20]
    forfisjuridica = str(dados.get("forfisjuridica") or "F").strip().upper()[:1]
    forcontribuinteicms = str(dados.get("forcontribuinteicms") or "N").strip().upper()[:1]
    fortip = str(dados.get("fortip") or "C").strip().upper()[:1]
    fornome = str(dados.get("fornome") or "").strip()[:100]
    forfantasia = str(dados.get("forfantasia") or "").strip()[:100]
    forcep = _somente_digitos(dados.get("forcep"), 8)
    forbairro = str(dados.get("forbairro") or "").strip()[:60]
    forcodmunicipio = _somente_digitos(dados.get("forcodmunicipio"), 7)
    forcidade = str(dados.get("forcidade") or "").strip()[:60]
    forendereco = str(dados.get("forendereco") or "").strip()[:100]
    fornumerocasa = str(dados.get("fornumerocasa") or "").strip()[:15]
    forcomplementoend = str(dados.get("forcomplementoend") or "").strip()[:60]

    email_bruto = str(dados.get("foremail") or "").strip()[:100]
    foremail = "np" if (not email_bruto or email_bruto.lower() == "np") else email_bruto

    forcontato = str(dados.get("forcontato") or "").strip()[:60]
    fordddfone = _somente_digitos(dados.get("fordddfone"), 2)
    forfone = _somente_digitos(dados.get("forfone"), 10)
    forcelular = _somente_digitos(dados.get("forcelular"), 11)

    if not fornome:
        return jsonify({"status": "erro", "mensagem": "Informe o Nome / Razão Social."}), 400
    if not forcnpj:
        return jsonify({"status": "erro", "mensagem": "Informe o CPF / CNPJ."}), 400

    try:
        with obter_conexao() as conexao:
            with conexao.cursor() as cursor:
                if forcodigo > 0:
                    cursor.execute(
                        """
                        UPDATE CPAFOR SET
                            FORCNPJ = ?,
                            FORESTADO = ?,
                            FORIESTADUAL = ?,
                            FORFISJURIDICA = ?,
                            FORCONTRIBUINTEICMS = ?,
                            FORTIP = ?,
                            FORNOME = ?,
                            FORFANTASIA = ?,
                            FORCEP = ?,
                            FORBAIRRO = ?,
                            FORCODMUNICIPIO = ?,
                            FORCIDADE = ?,
                            FORENDERECO = ?,
                            FORNUMEROCASA = ?,
                            FORCOMPLEMENTOEND = ?,
                            FOREMAIL = ?,
                            FORCONTATO = ?,
                            FORDDDFONE = ?,
                            FORFONE = ?,
                            FORCELULAR = ?
                        WHERE FORCODIGO = ?
                        """,
                        [
                            forcnpj,
                            forestado,
                            foriestadual or None,
                            forfisjuridica,
                            forcontribuinteicms,
                            fortip,
                            fornome,
                            forfantasia or None,
                            forcep,
                            forbairro,
                            forcodmunicipio or None,
                            forcidade,
                            forendereco,
                            fornumerocasa,
                            forcomplementoend or None,
                            foremail,
                            forcontato,
                            fordddfone,
                            forfone,
                            forcelular,
                            forcodigo,
                        ],
                    )
                    if cursor.rowcount == 0:
                        return jsonify({
                            "status": "nao_encontrado",
                            "mensagem": "Cadastro não encontrado para atualização.",
                        }), 404
                else:
                    cursor.execute("SELECT COALESCE(MAX(FORCODIGO), 0) + 1 FROM CPAFOR")
                    forcodigo = int(cursor.fetchone()[0])

                    cursor.execute(
                        """
                        INSERT INTO CPAFOR (
                            FORCODIGO, FORCNPJ, FORESTADO, FORIESTADUAL,
                            FORFISJURIDICA, FORCONTRIBUINTEICMS, FORTIP,
                            FORNOME, FORFANTASIA, FORCEP, FORBAIRRO,
                            FORCODMUNICIPIO, FORCIDADE, FORDTCADASTRO,
                            FORENDERECO, FORNUMEROCASA, FORCOMPLEMENTOEND,
                            FOREMAIL, FORCONTATO, FORDDDFONE, FORFONE, FORCELULAR
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        [
                            forcodigo,
                            forcnpj,
                            forestado,
                            foriestadual or None,
                            forfisjuridica,
                            forcontribuinteicms,
                            fortip,
                            fornome,
                            forfantasia or None,
                            forcep,
                            forbairro,
                            forcodmunicipio or None,
                            forcidade,
                            date.today(),
                            forendereco,
                            fornumerocasa,
                            forcomplementoend or None,
                            foremail,
                            forcontato,
                            fordddfone,
                            forfone,
                            forcelular,
                        ],
                    )

            conexao.commit()

        return jsonify({
            "status": "sucesso",
            "mensagem": f"Cadastro #{forcodigo} salvo com sucesso.",
            "forcodigo": forcodigo,
        }), 201
    except Exception as erro:
        return jsonify({"status": "erro", "mensagem": str(erro)}), 500


@clientes_bp.route("/api/clientes/<int:codigo>", methods=["DELETE"])
def excluir_cliente(codigo):
    try:
        with obter_conexao() as conexao:
            with conexao.cursor() as cursor:
                cursor.execute("DELETE FROM CPAFOR WHERE FORCODIGO = ?", [codigo])
                if cursor.rowcount == 0:
                    return jsonify({
                        "status": "nao_encontrado",
                        "mensagem": "Cadastro não encontrado.",
                    }), 404
            conexao.commit()

        return jsonify({
            "status": "sucesso",
            "mensagem": f"Cadastro #{codigo} excluído com sucesso.",
        })
    except Exception as erro:
        return jsonify({"status": "erro", "mensagem": str(erro)}), 500