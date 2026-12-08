import traceback
from datetime import date
from flask import Blueprint, request, jsonify
from database import obter_conexao, converter_linhas_em_dicionarios
from .auth import login_obrigatorio

clientes_bp = Blueprint("clientes", __name__)


def _somente_digitos(valor, limite=None):
    digitos = "".join(ch for ch in str(valor or "") if ch.isdigit())
    return digitos[:limite] if limite else digitos


def _texto_ou_nulo(valor, limite=None):
    texto = str(valor or "").strip()
    if not texto:
        return None
    return texto[:limite] if limite else texto


def _inteiro_ou_nulo(valor):
    digitos = _somente_digitos(valor)
    if not digitos:
        return None
    try:
        return int(digitos)
    except ValueError:
        return None


@clientes_bp.route("/api/clientes", methods=["GET"])
@login_obrigatorio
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
                                FORCIDADE, FORESTADO, FORFONE, FORCELULAR, FOREMAIL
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
        traceback.print_exc()
        return jsonify({"status": "erro", "mensagem": str(erro)}), 500


@clientes_bp.route("/api/clientes/<int:codigo>", methods=["GET"])
@login_obrigatorio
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
        traceback.print_exc()
        return jsonify({"status": "erro", "mensagem": str(erro)}), 500


@clientes_bp.route("/api/clientes", methods=["POST"])
@login_obrigatorio
def salvar_cliente():
    dados = request.get_json(force=True) or {}

    try:
        forcodigo = int(dados.get("forcodigo") or 0)
    except (TypeError, ValueError):
        return jsonify({"status": "erro", "mensagem": "Código do cadastro inválido."}), 400

    forcnpj = _somente_digitos(dados.get("forcnpj"), 14)
    forestado = (str(dados.get("forestado") or "SP").strip().upper()[:2]) or "SP"
    foriestadual = _texto_ou_nulo(dados.get("foriestadual"), 20)
    forfisjuridica = (str(dados.get("forfisjuridica") or "F").strip().upper()[:1]) or "F"
    forcontribuinteicms = (str(dados.get("forcontribuinteicms") or "N").strip().upper()[:1]) or "N"
    fortip = (str(dados.get("fortip") or "C").strip().upper()[:1]) or "C"
    fornome = str(dados.get("fornome") or "").strip()[:100]
    forfantasia = _texto_ou_nulo(dados.get("forfantasia"), 100)
    forcep = _somente_digitos(dados.get("forcep"), 8)
    forbairro = str(dados.get("forbairro") or "").strip()[:60]
    forcodmunicipio = _inteiro_ou_nulo(dados.get("forcodmunicipio"))
    forcidade = str(dados.get("forcidade") or "").strip()[:60]
    forendereco = str(dados.get("forendereco") or "").strip()[:100]
    fornumerocasa = str(dados.get("fornumerocasa") or "").strip()[:15]
    forcomplementoend = _texto_ou_nulo(dados.get("forcomplementoend"), 60)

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
                            foriestadual,
                            forfisjuridica,
                            forcontribuinteicms,
                            fortip,
                            fornome,
                            forfantasia,
                            forcep,
                            forbairro,
                            forcodmunicipio,
                            forcidade,
                            forendereco,
                            fornumerocasa,
                            forcomplementoend,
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
                    cursor.execute("SELECT FORCODIGO FROM CPAFOR WHERE FORCODIGO IS NOT NULL")
                    codigos_numericos = []
                    for (cod_bruto,) in cursor.fetchall():
                        digitos = _somente_digitos(cod_bruto)
                        if digitos:
                            codigos_numericos.append(int(digitos))

                    proximo_codigo = (max(codigos_numericos) + 1) if codigos_numericos else 1
                    forcodigo = proximo_codigo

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
                            str(proximo_codigo),
                            forcnpj,
                            forestado,
                            foriestadual,
                            forfisjuridica,
                            forcontribuinteicms,
                            fortip,
                            fornome,
                            forfantasia,
                            forcep,
                            forbairro,
                            forcodmunicipio,
                            forcidade,
                            date.today(),
                            forendereco,
                            fornumerocasa,
                            forcomplementoend,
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
        traceback.print_exc()
        return jsonify({"status": "erro", "mensagem": str(erro)}), 500


@clientes_bp.route("/api/clientes/<int:codigo>", methods=["DELETE"])
@login_obrigatorio
def excluir_cliente(codigo):
    try:
        with obter_conexao() as conexao:
            with conexao.cursor() as cursor:
                cursor.execute(
                    "SELECT FIRST 1 MOVCHAVE FROM MOVDOC WHERE MOVCLIFOR = ?",
                    [codigo],
                )
                if cursor.fetchone():
                    return jsonify({
                        "status": "bloqueado",
                        "mensagem": (
                            f"Não é possível excluir o cadastro #{codigo} pois existem "
                            "pedidos vinculados a ele (MOVDOC)."
                        ),
                    }), 409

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
        traceback.print_exc()
        msg = str(erro)
        if "FOREIGN KEY" in msg.upper() or "FK_MOVDOC" in msg.upper():
            return jsonify({
                "status": "bloqueado",
                "mensagem": (
                    f"Não é possível excluir o cadastro #{codigo} pois ele possui "
                    "vínculos na base (MOVDOC)."
                ),
            }), 409
        return jsonify({"status": "erro", "mensagem": msg}), 500