from datetime import date
from flask import Blueprint, request, jsonify
from database import obter_conexao, converter_linhas_em_dicionarios
from .auth import login_obrigatorio

pedidos_bp = Blueprint("pedidos", __name__)


def _converter_data_iso(valor):
    if not valor:
        return None
    texto = str(valor).strip()[:10]
    try:
        return date.fromisoformat(texto)
    except ValueError:
        return None


@pedidos_bp.route("/api/grupos", methods=["GET"])
@login_obrigatorio
def listar_grupos():
    try:
        with obter_conexao() as conexao:
            with conexao.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT G.GRUPOCHAVE, G.GRUPODESCRICAO
                    FROM GRUPOPROD G
                    WHERE EXISTS (
                        SELECT 1 FROM PRODUTOS P
                        WHERE P.PROGRU = G.GRUPOCHAVE AND P.PROATIVO = 'A'
                    )
                    ORDER BY G.GRUPODESCRICAO
                    """
                )
                grupos = converter_linhas_em_dicionarios(cursor)
                return jsonify({"status": "sucesso", "grupos": grupos})
    except Exception as erro:
        return jsonify({"status": "erro", "mensagem": str(erro)}), 500


@pedidos_bp.route("/api/usuarios", methods=["GET"])
@login_obrigatorio
def listar_usuarios():
    try:
        with obter_conexao() as conexao:
            with conexao.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT USUCODIGO, USUNOME
                    FROM USUARIO
                    WHERE USUATIVO = 'A'
                      AND UPPER(TRIM(COALESCE(USUNOME, ''))) <> 'MASTER'
                    ORDER BY USUNOME
                    """
                )
                usuarios = converter_linhas_em_dicionarios(cursor)
                return jsonify({"status": "sucesso", "usuarios": usuarios})
    except Exception as erro:
        return jsonify({"status": "erro", "mensagem": str(erro)}), 500


@pedidos_bp.route("/api/produtos", methods=["GET"])
@login_obrigatorio
def listar_produtos():
    termo_busca = (request.args.get("busca") or "").strip().upper()
    grupo_filtro = (request.args.get("grupo") or "").strip()

    try:
        with obter_conexao() as conexao:
            with conexao.cursor() as cursor:
                condicoes = ["P.PROATIVO = 'A'"]
                parametros = []

                if grupo_filtro and grupo_filtro.upper() != "TODOS":
                    condicoes.append("TRIM(CAST(P.PROGRU AS VARCHAR(40))) = ?")
                    parametros.append(grupo_filtro)

                if termo_busca:
                    filtro_like = f"%{termo_busca}%"
                    condicoes.append(
                        """
                        (
                            UPPER(COALESCE(P.PRODES, '')) LIKE ?
                            OR UPPER(COALESCE(CAST(P.PROCOD AS VARCHAR(40)), '')) LIKE ?
                            OR UPPER(COALESCE(G.GRUPODESCRICAO, '')) LIKE ?
                        )
                        """
                    )
                    parametros.extend([filtro_like, filtro_like, filtro_like])

                where_sql = " AND ".join(condicoes)

                cursor.execute(
                    f"""
                    SELECT FIRST 150
                        TRIM(CAST(P.PROCOD AS VARCHAR(40))) AS PRDCODIGO,
                        TRIM(P.PRODES) AS PRDDESCRICAO,
                        TRIM(COALESCE(P.PROUNI, '')) AS PRDUNIDADE,
                        COALESCE(P.PROVAL, 0) AS PRDPRECOVENDA,
                        TRIM(CAST(P.PROGRU AS VARCHAR(40))) AS GRUPOCHAVE,
                        TRIM(COALESCE(G.GRUPODESCRICAO, 'SEM GRUPO')) AS GRPDESCRICAO
                    FROM PRODUTOS P
                    LEFT JOIN GRUPOPROD G ON G.GRUPOCHAVE = P.PROGRU
                    WHERE {where_sql}
                    ORDER BY P.PRODES
                    """,
                    parametros,
                )

                produtos = converter_linhas_em_dicionarios(cursor)
                return jsonify({"status": "sucesso", "produtos": produtos})
    except Exception as erro:
        return jsonify({"status": "erro", "mensagem": str(erro)}), 500


@pedidos_bp.route("/api/pedidos", methods=["GET"])
@login_obrigatorio
def listar_pedidos():
    try:
        with obter_conexao() as conexao:
            with conexao.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT FIRST 30
                        M.MOVCHAVE, M.MOVDOCUMENTO, M.MOVCLIFOR,
                        F.FORNOME AS CLIENTE_NOME,
                        M.MOVDATA, M.MOVTOTAL,
                        COALESCE(M.MOVCANCELADA, 'N') AS MOVCANCELADA
                    FROM MOVDOC M
                    LEFT JOIN CPAFOR F ON F.FORCODIGO = M.MOVCLIFOR
                    ORDER BY M.MOVCHAVE DESC
                    """
                )
                pedidos = converter_linhas_em_dicionarios(cursor)
                return jsonify({"status": "sucesso", "pedidos": pedidos})
    except Exception as erro:
        return jsonify({"status": "erro", "mensagem": str(erro)}), 500


@pedidos_bp.route("/api/pedidos/<int:chave_pedido>", methods=["GET"])
@login_obrigatorio
def obter_pedido(chave_pedido):
    try:
        with obter_conexao() as conexao:
            with conexao.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT FIRST 1
                        M.MOVCHAVE, M.MOVDOCUMENTO, M.MOVCLIFOR,
                        F.FORNOME, F.FORCNPJ, F.FORCIDADE, F.FORESTADO,
                        M.MOVDATA, M.MOVDATAFECHAMENTO, M.MOVCFOP,
                        M.MOVTOTAL, M.MOVEMPRESA, M.MOVUSUARIO,
                        COALESCE(M.MOVCANCELADA, 'N') AS MOVCANCELADA
                    FROM MOVDOC M
                    LEFT JOIN CPAFOR F ON F.FORCODIGO = M.MOVCLIFOR
                    WHERE M.MOVCHAVE = ?
                    """,
                    [chave_pedido],
                )
                cabecalho = converter_linhas_em_dicionarios(cursor)
                if not cabecalho:
                    return jsonify({
                        "status": "nao_encontrado",
                        "mensagem": "Pedido não encontrado.",
                    }), 404

                cursor.execute(
                    """
                    SELECT
                        ITEMSEQUENCIAL,
                        TRIM(CAST(ITEMPRODUTO AS VARCHAR(40))) AS ITEMPRODUTO,
                        ITEMDESCRICAO,
                        ITEMQUANTIA,
                        ITEMVALORUNIT,
                        ITEMVALOR
                    FROM MOVITEM
                    WHERE ITEMCHAVE = ?
                    ORDER BY ITEMSEQUENCIAL
                    """,
                    [chave_pedido],
                )
                itens = converter_linhas_em_dicionarios(cursor)

                return jsonify({
                    "status": "sucesso",
                    "pedido": cabecalho[0],
                    "itens": itens,
                })
    except Exception as erro:
        return jsonify({"status": "erro", "mensagem": str(erro)}), 500


@pedidos_bp.route("/api/pedidos", methods=["POST"])
@login_obrigatorio
def salvar_pedido():
    dados = request.get_json(force=True) or {}

    try:
        codigo_cliente = int(dados.get("codigo_cliente") or 0)
        chave_pedido = int(dados.get("chave_pedido") or 0)
        codigo_empresa = int(dados.get("codigo_empresa") or 1)
        codigo_usuario = int(dados.get("codigo_usuario") or 1)
    except (TypeError, ValueError):
        return jsonify({
            "status": "erro",
            "mensagem": "Parâmetros numéricos do pedido inválidos.",
        }), 400

    itens_pedido = dados.get("itens") or []
    movcfop = "".join(ch for ch in str(dados.get("movcfop") or "5102") if ch.isdigit())[:4] or "5102"
    movdata = _converter_data_iso(dados.get("movdata")) or date.today()
    movdatafechamento = _converter_data_iso(dados.get("movdatafechamento"))

    if codigo_cliente <= 0:
        return jsonify({
            "status": "erro",
            "mensagem": "Selecione um cliente válido (FORCODIGO).",
        }), 400

    if not itens_pedido:
        return jsonify({
            "status": "erro",
            "mensagem": "Adicione pelo menos um item ao pedido antes de gravar.",
        }), 400

    itens_validados = []
    for item in itens_pedido:
        codigo_produto = str(item.get("codigo_produto") or "").strip()[:40]
        descricao_produto = str(item.get("descricao_produto") or "").strip()[:100]
        try:
            quantidade = float(item.get("quantidade"))
            valor_unitario = float(item.get("valor_unitario"))
        except (TypeError, ValueError):
            return jsonify({
                "status": "erro",
                "mensagem": f"Quantidade ou valor unitário inválido no item {codigo_produto or 'sem código'}.",
            }), 400

        if not codigo_produto or quantidade <= 0 or valor_unitario < 0:
            return jsonify({
                "status": "erro",
                "mensagem": "Verifique código, quantidade (> 0) e valor unitário dos itens.",
            }), 400

        valor_item = round(quantidade * valor_unitario, 2)
        itens_validados.append({
            "codigo_produto": codigo_produto,
            "descricao_produto": descricao_produto,
            "quantidade": quantidade,
            "valor_unitario": round(valor_unitario, 4),
            "valor_item": valor_item,
        })

    valor_total_pedido = round(sum(i["valor_item"] for i in itens_validados), 2)

    try:
        with obter_conexao() as conexao:
            with conexao.cursor() as cursor:
                cursor.execute(
                    "SELECT FIRST 1 FORCODIGO FROM CPAFOR WHERE FORCODIGO = ?",
                    [codigo_cliente],
                )
                if not cursor.fetchone():
                    return jsonify({
                        "status": "erro",
                        "mensagem": f"Cliente #{codigo_cliente} não encontrado na base.",
                    }), 400

                if chave_pedido > 0:
                    cursor.execute(
                        "SELECT FIRST 1 MOVCANCELADA FROM MOVDOC WHERE MOVCHAVE = ?",
                        [chave_pedido],
                    )
                    registro_pedido = cursor.fetchone()
                    if not registro_pedido:
                        return jsonify({
                            "status": "nao_encontrado",
                            "mensagem": "Pedido não encontrado na base.",
                        }), 404

                    if (registro_pedido[0] or "").strip().upper() == "S":
                        return jsonify({
                            "status": "bloqueado",
                            "mensagem": "Este pedido está cancelado e não pode ser alterado.",
                        }), 409

                    cursor.execute(
                        """
                        UPDATE MOVDOC SET
                            MOVCLIFOR = ?,
                            MOVCFOP = ?,
                            MOVDATA = ?,
                            MOVDATAFECHAMENTO = ?,
                            MOVVALOR = ?,
                            MOVTOTAL = ?,
                            MOVEMPRESA = ?,
                            MOVUSUARIO = ?
                        WHERE MOVCHAVE = ?
                        """,
                        [
                            codigo_cliente,
                            movcfop,
                            movdata,
                            movdatafechamento,
                            valor_total_pedido,
                            valor_total_pedido,
                            codigo_empresa,
                            codigo_usuario,
                            chave_pedido,
                        ],
                    )

                    cursor.execute(
                        "DELETE FROM MOVITEM WHERE ITEMCHAVE = ?",
                        [chave_pedido],
                    )
                else:
                    cursor.execute("SELECT COALESCE(MAX(MOVCHAVE), 0) + 1 FROM MOVDOC")
                    chave_pedido = int(cursor.fetchone()[0])

                    cursor.execute(
                        """
                        INSERT INTO MOVDOC (
                            MOVCHAVE, MOVDOCUMENTO, MOVCLIFOR, MOVDATA,
                            MOVDATAFECHAMENTO, MOVCFOP,
                            MOVVALOR, MOVTOTAL, MOVEMPRESA, MOVUSUARIO
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        [
                            chave_pedido,
                            str(chave_pedido),
                            codigo_cliente,
                            movdata,
                            movdatafechamento,
                            movcfop,
                            valor_total_pedido,
                            valor_total_pedido,
                            codigo_empresa,
                            codigo_usuario,
                        ],
                    )

                for sequencia, item in enumerate(itens_validados, start=1):
                    cursor.execute(
                        """
                        INSERT INTO MOVITEM (
                            ITEMCHAVE, ITEMPRODUTO, ITEMSEQUENCIAL, ITEMDESCRICAO,
                            ITEMQUANTIA, ITEMVALORUNIT, ITEMVALOR, ITEMEMPRESA, ITEMUSUARIO
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        [
                            chave_pedido,
                            item["codigo_produto"],
                            sequencia,
                            item["descricao_produto"],
                            item["quantidade"],
                            item["valor_unitario"],
                            item["valor_item"],
                            codigo_empresa,
                            codigo_usuario,
                        ],
                    )

            conexao.commit()

        return jsonify({
            "status": "sucesso",
            "mensagem": f"Pedido #{chave_pedido} gravado com sucesso.",
            "chave_pedido": chave_pedido,
            "valor_total": valor_total_pedido,
        }), 201
    except Exception as erro:
        return jsonify({"status": "erro", "mensagem": str(erro)}), 500


@pedidos_bp.route("/api/pedidos/<int:chave_pedido>/cancelar", methods=["POST"])
@login_obrigatorio
def cancelar_pedido(chave_pedido):
    try:
        with obter_conexao() as conexao:
            with conexao.cursor() as cursor:
                cursor.execute(
                    "UPDATE MOVDOC SET MOVCANCELADA = 'S' WHERE MOVCHAVE = ?",
                    [chave_pedido],
                )
                if cursor.rowcount == 0:
                    return jsonify({
                        "status": "nao_encontrado",
                        "mensagem": "Pedido não encontrado.",
                    }), 404

            conexao.commit()

        return jsonify({
            "status": "sucesso",
            "mensagem": f"Pedido #{chave_pedido} cancelado com sucesso.",
        })
    except Exception as erro:
        return jsonify({"status": "erro", "mensagem": str(erro)}), 500


@pedidos_bp.route("/api/pedidos/<int:chave_pedido>", methods=["DELETE"])
@login_obrigatorio
def excluir_pedido(chave_pedido):
    try:
        with obter_conexao() as conexao:
            with conexao.cursor() as cursor:
                cursor.execute("DELETE FROM MOVITEM WHERE ITEMCHAVE = ?", [chave_pedido])
                cursor.execute("DELETE FROM MOVDOC WHERE MOVCHAVE = ?", [chave_pedido])
                if cursor.rowcount == 0:
                    return jsonify({
                        "status": "nao_encontrado",
                        "mensagem": "Pedido não encontrado.",
                    }), 404

            conexao.commit()

        return jsonify({
            "status": "sucesso",
            "mensagem": f"Pedido #{chave_pedido} excluído com sucesso.",
        })
    except Exception as erro:
        return jsonify({"status": "erro", "mensagem": str(erro)}), 500