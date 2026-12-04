from flask import Blueprint, request, jsonify
from database import obter_conexao, converter_linhas_em_dicionarios

clientes_bp = Blueprint("clientes", __name__)


@clientes_bp.route("/api/clientes", methods=["GET"])
def listar_clientes():
    termo_busca = (request.args.get("busca") or "").strip().upper()

    try:
        with obter_conexao() as conexao:
            with conexao.cursor() as cursor:
                if termo_busca:
                    filtro_like = f"%{termo_busca}%"
                    cursor.execute(
                        """
                        SELECT FIRST 50
                            FORCODIGO, FORNOME, FORFANTASIA, FORCNPJ,
                            FORCIDADE, FORESTADO, FORCELULAR, FORTIP
                        FROM CPAFOR
                        WHERE UPPER(FORNOME) LIKE ?
                           OR UPPER(COALESCE(FORFANTASIA, '')) LIKE ?
                           OR FORCNPJ LIKE ?
                           OR CAST(FORCODIGO AS VARCHAR(20)) LIKE ?
                        ORDER BY FORCODIGO DESC
                        """,
                        [filtro_like, filtro_like, filtro_like, filtro_like],
                    )
                else:
                    cursor.execute(
                        """
                        SELECT FIRST 50
                            FORCODIGO, FORNOME, FORFANTASIA, FORCNPJ,
                            FORCIDADE, FORESTADO, FORCELULAR, FORTIP
                        FROM CPAFOR
                        ORDER BY FORCODIGO DESC
                        """
                    )

                clientes = converter_linhas_em_dicionarios(cursor)
                return jsonify({"status": "sucesso", "clientes": clientes})
    except Exception as erro:
        return jsonify({"status": "erro", "mensagem": str(erro)}), 500


@clientes_bp.route("/api/clientes/<int:codigo_cliente>", methods=["GET"])
def obter_cliente(codigo_cliente):
    try:
        with obter_conexao() as conexao:
            with conexao.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT FIRST 1
                        FORCODIGO, FORFISJURIDICA, FORCONTRIBUINTEICMS,
                        FORCNPJ, FORESTADO, FORIESTADUAL,
                        FORNOME, FORFANTASIA, FORTIP, FORCEP,
                        FORBAIRRO, FORCODMUNICIPIO, FORCIDADE, FORDTCADASTRO,
                        FORENDERECO, FORNUMEROCASA, FORCOMPLEMENTOEND,
                        FOREMAIL, FORCONTATO, FORDDDFONE, FORFONE, FORCELULAR
                    FROM CPAFOR
                    WHERE FORCODIGO = ?
                    """,
                    [codigo_cliente],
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

    usuario_logado = str(dados.get("usuario_logado") or "").strip().upper()
    if usuario_logado == "MASTER":
        return jsonify({
            "status": "bloqueado",
            "mensagem": "Utilizador MASTER não tem permissão para cadastrar ou alterar clientes.",
        }), 403

    codigo_cliente = int(dados.get("codigo_cliente") or 0)
    forfisjuridica = str(dados.get("forfisjuridica") or "J").strip().upper()[:1]
    forcontribuinteicms = str(dados.get("forcontribuinteicms") or "C").strip().upper()[:1]
    forcnpj = str(dados.get("forcnpj") or "").strip()
    forestado = str(dados.get("forestado") or "SP").strip().upper()[:2]
    foriestadual = str(dados.get("foriestadual") or "").strip()
    fornome = str(dados.get("fornome") or "").strip()
    forfantasia = str(dados.get("forfantasia") or "").strip()
    fortip = str(dados.get("fortip") or "C").strip().upper()[:1]
    forcep = str(dados.get("forcep") or "").strip()
    forbairro = str(dados.get("forbairro") or "").strip()
    forcodmunicipio = str(dados.get("forcodmunicipio") or "").strip()
    forcidade = str(dados.get("forcidade") or "").strip()
    forendereco = str(dados.get("forendereco") or "").strip()
    fornumerocasa = str(dados.get("fornumerocasa") or "").strip()
    forcomplementoend = str(dados.get("forcomplementoend") or "").strip()
    forcontato = str(dados.get("forcontato") or "").strip()
    fordddfone = str(dados.get("fordddfone") or "").strip()
    forfone = str(dados.get("forfone") or "").strip()
    forcelular = str(dados.get("forcelular") or "").strip()
    sem_email = bool(dados.get("sem_email", False))
    foremail = str(dados.get("foremail") or "").strip()

    obrigatorios = {
        "CPF / CNPJ": forcnpj,
        "UF": forestado,
        "Nome / Razão Social": fornome,
        "CEP": forcep,
        "Bairro": forbairro,
        "Cidade": forcidade,
        "Endereço": forendereco,
        "Número": fornumerocasa,
        "Nome de Contato": forcontato,
    }
    for rotulo, valor in obrigatorios.items():
        if not valor:
            return jsonify({
                "status": "erro",
                "mensagem": f"Preencha o campo obrigatório: {rotulo}.",
            }), 400

    if sem_email or not foremail:
        foremail = "np"

    try:
        with obter_conexao() as conexao:
            with conexao.cursor() as cursor:
                if codigo_cliente > 0:
                    cursor.execute(
                        "SELECT FIRST 1 FORCODIGO FROM CPAFOR WHERE FORCODIGO = ?",
                        [codigo_cliente],
                    )
                    if not cursor.fetchone():
                        return jsonify({
                            "status": "nao_encontrado",
                            "mensagem": "Cadastro não encontrado para atualização.",
                        }), 404

                    cursor.execute(
                        """
                        UPDATE CPAFOR SET
                            FORFISJURIDICA = ?,
                            FORCONTRIBUINTEICMS = ?,
                            FORCNPJ = ?,
                            FORESTADO = ?,
                            FORIESTADUAL = ?,
                            FORNOME = ?,
                            FORFANTASIA = ?,
                            FORTIP = ?,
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
                            forfisjuridica,
                            forcontribuinteicms,
                            forcnpj,
                            forestado,
                            foriestadual,
                            fornome,
                            forfantasia,
                            fortip,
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
                            codigo_cliente,
                        ],
                    )
                    acao_realizada = "atualizado"
                else:
                    cursor.execute("SELECT COALESCE(MAX(FORCODIGO), 0) + 1 FROM CPAFOR")
                    codigo_cliente = int(cursor.fetchone()[0])

                    cursor.execute(
                        """
                        INSERT INTO CPAFOR (
                            FORCODIGO, FORFISJURIDICA, FORCONTRIBUINTEICMS,
                            FORCNPJ, FORESTADO, FORIESTADUAL,
                            FORNOME, FORFANTASIA, FORTIP, FORCEP,
                            FORBAIRRO, FORCODMUNICIPIO, FORCIDADE, FORDTCADASTRO,
                            FORENDERECO, FORNUMEROCASA, FORCOMPLEMENTOEND,
                            FOREMAIL, FORCONTATO, FORDDDFONE, FORFONE, FORCELULAR
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_DATE, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        [
                            codigo_cliente,
                            forfisjuridica,
                            forcontribuinteicms,
                            forcnpj,
                            forestado,
                            foriestadual,
                            fornome,
                            forfantasia,
                            fortip,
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
                        ],
                    )
                    acao_realizada = "cadastrado"

            conexao.commit()

        return jsonify({
            "status": "sucesso",
            "mensagem": f"Cadastro #{codigo_cliente} {acao_realizada} com sucesso.",
            "codigo_cliente": codigo_cliente,
        }), 201 if acao_realizada == "cadastrado" else 200
    except Exception as erro:
        return jsonify({"status": "erro", "mensagem": str(erro)}), 500


@clientes_bp.route("/api/clientes/<int:codigo_cliente>", methods=["DELETE"])
def excluir_cliente(codigo_cliente):
    try:
        with obter_conexao() as conexao:
            with conexao.cursor() as cursor:
                cursor.execute(
                    "SELECT FIRST 1 1 FROM MOVDOC WHERE MOVCLIFOR = ?",
                    [codigo_cliente],
                )
                if cursor.fetchone():
                    return jsonify({
                        "status": "bloqueado",
                        "mensagem": "Não é possível excluir este registo pois já possui pedidos vinculados.",
                    }), 409

                cursor.execute(
                    "DELETE FROM CPAFOR WHERE FORCODIGO = ?",
                    [codigo_cliente],
                )
                if cursor.rowcount == 0:
                    return jsonify({
                        "status": "nao_encontrado",
                        "mensagem": "Cadastro não encontrado na base.",
                    }), 404

            conexao.commit()

        return jsonify({
            "status": "sucesso",
            "mensagem": f"Cadastro #{codigo_cliente} excluído com sucesso.",
        })
    except Exception as erro:
        return jsonify({"status": "erro", "mensagem": str(erro)}), 500