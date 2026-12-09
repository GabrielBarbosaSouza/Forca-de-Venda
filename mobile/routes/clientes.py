import re
import traceback
from datetime import date
from flask import Blueprint, request, jsonify
from database import obter_conexao, converter_linhas_em_dicionarios
from .auth import login_obrigatorio

clientes_bp = Blueprint("clientes", __name__)

REGEX_EMAIL = re.compile(r"^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$")


def _somente_digitos(valor, limite=None):
    digitos = "".join(ch for ch in str(valor or "") if ch.isdigit())
    return digitos[:limite] if limite else digitos


def _texto_maiusculo_ou_nulo(valor, limite=None):
    texto = str(valor or "").strip().upper()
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


def _validar_cpf(cpf_digitos):
    if len(cpf_digitos) != 11 or len(set(cpf_digitos)) == 1:
        return False
    soma1 = sum(int(cpf_digitos[i]) * (10 - i) for i in range(9))
    d1 = (soma1 * 10) % 11
    d1 = 0 if d1 == 10 else d1
    if d1 != int(cpf_digitos[9]):
        return False

    soma2 = sum(int(cpf_digitos[i]) * (11 - i) for i in range(10))
    d2 = (soma2 * 10) % 11
    d2 = 0 if d2 == 10 else d2
    return d2 == int(cpf_digitos[10])


def _validar_cnpj(cnpj_digitos):
    if len(cnpj_digitos) != 14 or len(set(cnpj_digitos)) == 1:
        return False
    pesos1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
    soma1 = sum(int(cnpj_digitos[i]) * pesos1[i] for i in range(12))
    r1 = soma1 % 11
    d1 = 0 if r1 < 2 else 11 - r1
    if d1 != int(cnpj_digitos[12]):
        return False

    pesos2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
    soma2 = sum(int(cnpj_digitos[i]) * pesos2[i] for i in range(13))
    r2 = soma2 % 11
    d2 = 0 if r2 < 2 else 11 - r2
    return d2 == int(cnpj_digitos[13])


def _validar_email_opcional(email_texto, permitir_np=True):
    if not email_texto:
        return True, None
    if permitir_np and email_texto.strip().lower() == "np":
        return True, "np"
    if len(email_texto) > 80:
        return False, "E-mail deve ter no máximo 80 caracteres."
    if not REGEX_EMAIL.match(email_texto):
        return False, f"E-mail inválido: {email_texto}"
    return True, email_texto.lower()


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
                                FORCIDADE, FORESTADO, FORFONE, FORCELULAR,
                                FOREMAIL, FOR_EMAIL_SECUNDARIO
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
                                FORCIDADE, FORESTADO, FORFONE, FORCELULAR,
                                FOREMAIL, FOR_EMAIL_SECUNDARIO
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
                            FORCIDADE, FORESTADO, FORFONE, FORCELULAR,
                            FOREMAIL, FOR_EMAIL_SECUNDARIO
                        FROM CPAFOR
                        ORDER BY FORCODIGO DESC
                        """
                    )
                clientes = converter_linhas_em_dicionarios(cursor)
                return jsonify({"status": "sucesso", "clientes": clientes})
    except Exception as erro:
        traceback.print_exc()
        return jsonify({"status": "erro", "mensagem": str(erro)}), 500


@clientes_bp.route("/api/clientes/verificar-documento", methods=["GET"])
@login_obrigatorio
def verificar_documento_existente():
    doc = _somente_digitos(request.args.get("documento"), 14)
    ignorar_codigo = _inteiro_ou_nulo(request.args.get("ignorar_codigo"))
    if not doc:
        return jsonify({"status": "sucesso", "duplicado": False})

    try:
        with obter_conexao() as conexao:
            with conexao.cursor() as cursor:
                if ignorar_codigo:
                    cursor.execute(
                        """
                        SELECT FIRST 1 FORCODIGO, FORNOME, FORCNPJ, FORFISJURIDICA
                        FROM CPAFOR
                        WHERE FORCNPJ = ? AND FORCODIGO <> ?
                        """,
                        [doc, str(ignorar_codigo)],
                    )
                else:
                    cursor.execute(
                        """
                        SELECT FIRST 1 FORCODIGO, FORNOME, FORCNPJ, FORFISJURIDICA
                        FROM CPAFOR
                        WHERE FORCNPJ = ?
                        """,
                        [doc],
                    )
                encontrados = converter_linhas_em_dicionarios(cursor)
                if encontrados:
                    return jsonify({
                        "status": "sucesso",
                        "duplicado": True,
                        "cadastro": encontrados[0],
                    })
                return jsonify({"status": "sucesso", "duplicado": False})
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
                        FOREMAIL, FOR_EMAIL_SECUNDARIO, FORCONTATO,
                        FORDDDFONE, FORFONE, FORCELULAR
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

    cadastro_incompleto = bool(dados.get("cadastro_incompleto"))
    forcnpj = _somente_digitos(dados.get("forcnpj"), 14)
    forestado = (str(dados.get("forestado") or "SP").strip().upper()[:2]) or "SP"
    foriestadual = _texto_maiusculo_ou_nulo(dados.get("foriestadual"), 20)
    forfisjuridica = (str(dados.get("forfisjuridica") or "F").strip().upper()[:1]) or "F"
    forcontribuinteicms = (str(dados.get("forcontribuinteicms") or "N").strip().upper()[:1]) or "N"
    fortip = (str(dados.get("fortip") or "C").strip().upper()[:1]) or "C"

    fornome = _texto_maiusculo_ou_nulo(dados.get("fornome"), 60)
    # FORFANTASIA no Firebird possui 40 bytes; limita-se na tela a 60 e trunca a 40 na gravação
    forfantasia = _texto_maiusculo_ou_nulo(dados.get("forfantasia"), 40)

    forcep = _somente_digitos(dados.get("forcep"), 8)
    forbairro = _texto_maiusculo_ou_nulo(dados.get("forbairro"), 40)
    forcodmunicipio = _inteiro_ou_nulo(dados.get("forcodmunicipio"))
    forcidade = _texto_maiusculo_ou_nulo(dados.get("forcidade"), 60)
    forendereco = _texto_maiusculo_ou_nulo(dados.get("forendereco"), 90)
    fornumerocasa = _texto_maiusculo_ou_nulo(dados.get("fornumerocasa"), 10)
    forcomplementoend = _texto_maiusculo_ou_nulo(dados.get("forcomplementoend"), 60)
    forcontato = _texto_maiusculo_ou_nulo(dados.get("forcontato"), 60)

    forfone = _somente_digitos(dados.get("forfone"), 10)
    forcelular = _somente_digitos(dados.get("forcelular"), 11)
    ddd_origem = forcelular[:2] if len(forcelular) >= 10 else (forfone[:2] if len(forfone) >= 10 else "")
    fordddfone = _somente_digitos(ddd_origem, 2) or None

    sem_email = bool(dados.get("sem_email"))
    email_principal_bruto = "np" if sem_email else str(dados.get("foremail") or "").strip()[:80]
    email_secundario_bruto = str(dados.get("for_email_secundario") or "").strip()[:80]

    ok_email1, foremail = _validar_email_opcional(email_principal_bruto, permitir_np=True)
    if not ok_email1:
        return jsonify({"status": "erro", "mensagem": foremail}), 400

    ok_email2, foremail_sec = _validar_email_opcional(email_secundario_bruto, permitir_np=False)
    if not ok_email2:
        return jsonify({"status": "erro", "mensagem": foremail_sec}), 400

    if not fornome:
        return jsonify({"status": "erro", "mensagem": "Informe o Nome / Razão Social."}), 400

    if not cadastro_incompleto and not forcnpj:
        return jsonify({"status": "erro", "mensagem": "Informe o CPF / CNPJ ou marque Cadastro Incompleto."}), 400

    if forcnpj:
        if forfisjuridica == "F":
            if len(forcnpj) != 11 or not _validar_cpf(forcnpj):
                return jsonify({"status": "erro", "mensagem": "CPF inválido para Pessoa Física."}), 400
        elif forfisjuridica == "J":
            if len(forcnpj) != 14 or not _validar_cnpj(forcnpj):
                return jsonify({"status": "erro", "mensagem": "CNPJ inválido para Pessoa Jurídica."}), 400
        else:
            if len(forcnpj) == 11 and not _validar_cpf(forcnpj):
                return jsonify({"status": "erro", "mensagem": "CPF inválido."}), 400
            if len(forcnpj) == 14 and not _validar_cnpj(forcnpj):
                return jsonify({"status": "erro", "mensagem": "CNPJ inválido."}), 400
            if len(forcnpj) not in (11, 14):
                return jsonify({"status": "erro", "mensagem": "CPF deve ter 11 dígitos ou CNPJ 14 dígitos."}), 400

    try:
        with obter_conexao() as conexao:
            with conexao.cursor() as cursor:
                if forcnpj:
                    if forcodigo > 0:
                        cursor.execute(
                            """
                            SELECT FIRST 1 FORCODIGO, FORNOME
                            FROM CPAFOR
                            WHERE FORCNPJ = ? AND FORCODIGO <> ?
                            """,
                            [forcnpj, str(forcodigo)],
                        )
                    else:
                        cursor.execute(
                            """
                            SELECT FIRST 1 FORCODIGO, FORNOME
                            FROM CPAFOR
                            WHERE FORCNPJ = ?
                            """,
                            [forcnpj],
                        )
                    duplicado = cursor.fetchone()
                    if duplicado:
                        return jsonify({
                            "status": "duplicado",
                            "mensagem": (
                                f"CPF/CNPJ já cadastrado no registro #{duplicado[0]} "
                                f"({str(duplicado[1] or '').strip()})."
                            ),
                            "forcodigo_existente": duplicado[0],
                        }), 409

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
                            FOR_EMAIL_SECUNDARIO = ?,
                            FORCONTATO = ?,
                            FORDDDFONE = ?,
                            FORFONE = ?,
                            FORCELULAR = ?
                        WHERE FORCODIGO = ?
                        """,
                        [
                            forcnpj or None,
                            forestado,
                            foriestadual,
                            forfisjuridica,
                            forcontribuinteicms,
                            fortip,
                            fornome,
                            forfantasia,
                            forcep or None,
                            forbairro,
                            forcodmunicipio,
                            forcidade,
                            forendereco,
                            fornumerocasa,
                            forcomplementoend,
                            foremail,
                            foremail_sec,
                            forcontato,
                            fordddfone,
                            forfone or None,
                            forcelular or None,
                            str(forcodigo),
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
                            FOREMAIL, FOR_EMAIL_SECUNDARIO, FORCONTATO,
                            FORDDDFONE, FORFONE, FORCELULAR
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        [
                            str(proximo_codigo),
                            forcnpj or None,
                            forestado,
                            foriestadual,
                            forfisjuridica,
                            forcontribuinteicms,
                            fortip,
                            fornome,
                            forfantasia,
                            forcep or None,
                            forbairro,
                            forcodmunicipio,
                            forcidade,
                            date.today(),
                            forendereco,
                            fornumerocasa,
                            forcomplementoend,
                            foremail,
                            foremail_sec,
                            forcontato,
                            fordddfone,
                            forfone or None,
                            forcelular or None,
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