from datetime import date
from flask import Blueprint, request, jsonify, session, render_template_string, url_for
from database import obter_conexao, converter_linhas_em_dicionarios
from services.empresa_service import buscar_dados_empresa
from .auth import login_obrigatorio

orcamentos_bp = Blueprint("orcamentos", __name__)

PDF_TEMPLATE = """
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <title>Orçamento #{{ cab.MOVCHAVE }}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #444444; margin: 24px; font-size: 12px; }
    .topo { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #FF6A00; padding-bottom: 12px; gap: 16px; }
    .marca { display: flex; align-items: center; gap: 12px; }
    .marca img { height: 42px; width: auto; object-fit: contain; }
    table { width: 100%; border-collapse: collapse; margin-top: 16px; }
    th, td { border: 1px solid #cbd5e1; padding: 8px; text-align: left; }
    th { background: #f1f5f9; }
    .right { text-align: right; }
    .total { margin-top: 14px; text-align: right; font-size: 15px; font-weight: bold; }
    @media print { .no-print { display: none; } }
  </style>
</head>
<body>
  <div class="no-print" style="margin-bottom:12px;">
    <button onclick="window.print()">Imprimir / Salvar PDF</button>
  </div>
  <div class="topo">
    <div class="marca">
      <img src="{{ logo_url }}" alt="Logo" />
      <div>
        <strong>{{ empresa.nome }}</strong><br/>
        {% if empresa.cnpj %}CNPJ: {{ empresa.cnpj }}<br/>{% endif %}
        {% if empresa.endereco %}{{ empresa.endereco }}{% endif %}
        {% if empresa.telefone %}{% if empresa.endereco %} - {% endif %}{{ empresa.telefone }}{% endif %}
      </div>
    </div>
    <div style="text-align:right;">
      <strong>ORÇAMENTO #{{ cab.MOVCHAVE }}</strong><br/>
      Data: {{ cab.MOVDATA }}<br/>
      CFOP: {{ cab.MOVCFOP }}
    </div>
  </div>
  <p><strong>Cliente:</strong> {{ cab.MOVCLIFOR }} - {{ cab.FORNOME }} ({{ cab.FORCNPJ or '' }})</p>
  <table>
    <thead>
      <tr><th>Cód.</th><th>Descrição</th><th class="right">Qtd</th><th class="right">Unit.</th><th class="right">Subtotal</th></tr>
    </thead>
    <tbody>
      {% for i in itens %}
      <tr>
        <td>{{ i.ITEMPRODUTO }}</td>
        <td>{{ i.ITEMDESCRICAO }}</td>
        <td class="right">{{ i.ITEMQUANTIA }}</td>
        <td class="right">{{ "%.2f"|format(i.ITEMVALORUNIT or 0) }}</td>
        <td class="right">{{ "%.2f"|format(i.ITEMVALOR or 0) }}</td>
      </tr>
      {% endfor %}
    </tbody>
  </table>
  <div class="total">Total: R$ {{ "%.2f"|format(cab.MOVTOTAL or 0) }}</div>
</body>
</html>
"""


def _converter_data_iso(valor):
    if not valor:
        return None
    texto = str(valor).strip()[:10]
    try:
        return date.fromisoformat(texto)
    except ValueError:
        return None


def _numero_ou_zero(valor):
    if valor is None or valor == "":
        return 0.0
    if isinstance(valor, (int, float)):
        return float(valor)
    texto = str(valor).strip().replace(",", ".")
    try:
        return float(texto)
    except ValueError:
        return 0.0


@orcamentos_bp.route("/api/orcamentos", methods=["GET"])
@login_obrigatorio
def listar_orcamentos():
    try:
        with obter_conexao() as conexao:
            with conexao.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT FIRST 40
                        M.MOVCHAVE, M.MOVDOCUMENTO, M.MOVCLIFOR,
                        F.FORNOME AS CLIENTE_NOME,
                        M.MOVDATA, M.MOVTOTAL,
                        COALESCE(M.MOVCANCELADA, 'N') AS MOVCANCELADA,
                        COALESCE(M.MOVTIPO2, 'O') AS MOVTIPO2
                    FROM MOVDOC M
                    LEFT JOIN CPAFOR F ON F.FORCODIGO = M.MOVCLIFOR
                    WHERE M.MOVTIPO2 = 'O'
                    ORDER BY M.MOVCHAVE DESC
                    """
                )
                orcamentos = converter_linhas_em_dicionarios(cursor)
                return jsonify({"status": "sucesso", "orcamentos": orcamentos})
    except Exception as erro:
        return jsonify({"status": "erro", "mensagem": str(erro)}), 500


@orcamentos_bp.route("/api/orcamentos/<int:chave_orcamento>", methods=["GET"])
@login_obrigatorio
def obter_orcamento(chave_orcamento):
    try:
        with obter_conexao() as conexao:
            with conexao.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT FIRST 1
                        M.MOVCHAVE, M.MOVDOCUMENTO, M.MOVCLIFOR,
                        F.FORNOME, F.FORCNPJ, F.FORCIDADE, F.FORESTADO,
                        M.MOVDATA, M.MOVDATAFECHAMENTO, M.MOVCFOP,
                        M.MOVVALOR, M.MOVDESCONTO, M.MOVPCDESCONTO,
                        M.MOVACRESCIMO, M.MOV_PC_ACRESCIMO,
                        M.MOVTOTAL, M.MOVEMPRESA, M.MOVUSUARIO,
                        COALESCE(M.MOVCANCELADA, 'N') AS MOVCANCELADA,
                        COALESCE(M.MOVTIPO2, 'O') AS MOVTIPO2
                    FROM MOVDOC M
                    LEFT JOIN CPAFOR F ON F.FORCODIGO = M.MOVCLIFOR
                    WHERE M.MOVCHAVE = ?
                    """,
                    [chave_orcamento],
                )
                cab = converter_linhas_em_dicionarios(cursor)
                if not cab:
                    return jsonify({"status": "nao_encontrado", "mensagem": "Orçamento não encontrado."}), 404

                cursor.execute(
                    """
                    SELECT
                        ITEMSEQUENCIAL,
                        TRIM(CAST(ITEMPRODUTO AS VARCHAR(40))) AS ITEMPRODUTO,
                        ITEMDESCRICAO,
                        ITEMQUANTIA,
                        ITEMVALORUNIT,
                        ITEMVALOR,
                        ITEMCFOP
                    FROM MOVITEM
                    WHERE ITEMCHAVE = ?
                    ORDER BY ITEMSEQUENCIAL
                    """,
                    [chave_orcamento],
                )
                itens = converter_linhas_em_dicionarios(cursor)
                return jsonify({"status": "sucesso", "orcamento": cab[0], "itens": itens})
    except Exception as erro:
        return jsonify({"status": "erro", "mensagem": str(erro)}), 500


@orcamentos_bp.route("/api/orcamentos", methods=["POST"])
@login_obrigatorio
def salvar_orcamento():
    dados = request.get_json(force=True) or {}

    try:
        codigo_cliente = int(dados.get("codigo_cliente") or 0)
        chave_orc = int(dados.get("chave_orcamento") or 0)
        codigo_empresa = int(dados.get("codigo_empresa") or 1)
        usuario_sessao = int(session.get("usuario_id") or 1)
        codigo_usuario = int(dados.get("codigo_usuario") or usuario_sessao)
    except (TypeError, ValueError):
        return jsonify({"status": "erro", "mensagem": "Parâmetros numéricos inválidos."}), 400

    itens_raw = dados.get("itens") or []
    cfop = "".join(ch for ch in str(dados.get("cfop") or "") if ch.isdigit())
    movdata = _converter_data_iso(dados.get("data_orcamento")) or date.today()
    movdatafechamento = _converter_data_iso(dados.get("validade"))

    if not cfop:
        return jsonify({"status": "erro", "mensagem": "Selecione um CFOP sem baixa de estoque."}), 400
    if codigo_cliente <= 0:
        return jsonify({"status": "erro", "mensagem": "Selecione um cliente válido."}), 400
    if not itens_raw:
        return jsonify({"status": "erro", "mensagem": "Adicione pelo menos um item ao orçamento."}), 400

    itens_validados = []
    for item in itens_raw:
        cod_prod = str(item.get("codigo_produto") or "").strip()[:40]
        desc_prod = str(item.get("descricao_produto") or "").strip()[:100]
        qtd = round(_numero_ou_zero(item.get("quantidade")), 2)
        vlr_unit = round(_numero_ou_zero(item.get("valor_unitario")), 4)
        if not cod_prod or qtd <= 0 or vlr_unit < 0:
            return jsonify({"status": "erro", "mensagem": "Verifique código, quantidade e valor unitário."}), 400
        itens_validados.append({
            "codigo_produto": cod_prod,
            "descricao_produto": desc_prod,
            "quantidade": qtd,
            "valor_unitario": vlr_unit,
            "valor_item": round(qtd * vlr_unit, 2),
        })

    valor_bruto = round(sum(i["valor_item"] for i in itens_validados), 2)
    desconto_val = round(max(0.0, _numero_ou_zero(dados.get("desconto_valor"))), 2)
    desconto_pc = round(max(0.0, _numero_ou_zero(dados.get("desconto_pc"))), 2)
    acrescimo_val = round(max(0.0, _numero_ou_zero(dados.get("acrescimo_valor"))), 2)
    acrescimo_pc = round(max(0.0, _numero_ou_zero(dados.get("acrescimo_pc"))), 2)

    if desconto_val == 0 and desconto_pc > 0 and valor_bruto > 0:
        desconto_val = round(valor_bruto * (desconto_pc / 100.0), 2)
    elif desconto_pc == 0 and desconto_val > 0 and valor_bruto > 0:
        desconto_pc = round((desconto_val / valor_bruto) * 100.0, 2)

    if acrescimo_val == 0 and acrescimo_pc > 0 and valor_bruto > 0:
        acrescimo_val = round(valor_bruto * (acrescimo_pc / 100.0), 2)
    elif acrescimo_pc == 0 and acrescimo_val > 0 and valor_bruto > 0:
        acrescimo_pc = round((acrescimo_val / valor_bruto) * 100.0, 2)

    if desconto_val > valor_bruto:
        return jsonify({"status": "erro", "mensagem": "Desconto maior que o valor bruto."}), 400

    valor_total = round(max(0.0, valor_bruto - desconto_val + acrescimo_val), 2)

    try:
        with obter_conexao() as conexao:
            with conexao.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT FIRST 1 CFOPSEQUENCIAL, COALESCE(CFOPESTOQUE, 'N')
                    FROM CFOP
                    WHERE COALESCE(CFOP_SITUACAO, 'A') = 'A'
                      AND TRIM(CAST(CFOPCODIGO AS VARCHAR(20))) = ?
                    """,
                    [cfop],
                )
                linha_cfop = cursor.fetchone()
                if not linha_cfop:
                    return jsonify({"status": "erro", "mensagem": f"CFOP {cfop} não encontrado ou inativo."}), 400
                if (linha_cfop[1] or "N").strip().upper() == "S":
                    return jsonify({
                        "status": "erro",
                        "mensagem": f"CFOP {cfop} baixa estoque e não é permitido em orçamento.",
                    }), 400
                cfop_sequencial = linha_cfop[0]

                cursor.execute("SELECT FIRST 1 FORCODIGO FROM CPAFOR WHERE FORCODIGO = ?", [codigo_cliente])
                if not cursor.fetchone():
                    return jsonify({"status": "erro", "mensagem": f"Cliente #{codigo_cliente} não encontrado."}), 400

                if chave_orc > 0:
                    cursor.execute(
                        "SELECT FIRST 1 COALESCE(MOVCANCELADA, 'N'), COALESCE(MOVTIPO2, 'O') FROM MOVDOC WHERE MOVCHAVE = ?",
                        [chave_orc],
                    )
                    atual = cursor.fetchone()
                    if not atual:
                        return jsonify({"status": "nao_encontrado", "mensagem": "Orçamento não encontrado."}), 404
                    if (atual[0] or "N").strip().upper() == "S":
                        return jsonify({"status": "bloqueado", "mensagem": "Orçamento cancelado não pode ser alterado."}), 409
                    if (atual[1] or "O").strip().upper() != "O":
                        return jsonify({"status": "bloqueado", "mensagem": "Documento já convertido em pedido."}), 409

                    cursor.execute(
                        """
                        UPDATE MOVDOC SET
                            MOVCLIFOR = ?, MOVCFOP = ?, MOVDATA = ?, MOVDATAFECHAMENTO = ?,
                            MOVVALOR = ?, MOVDESCONTO = ?, MOVPCDESCONTO = ?,
                            MOVACRESCIMO = ?, MOV_PC_ACRESCIMO = ?, MOVTOTAL = ?,
                            MOVEMPRESA = ?, MOVUSUARIO = ?
                        WHERE MOVCHAVE = ?
                        """,
                        [
                            codigo_cliente, cfop, movdata, movdatafechamento,
                            valor_bruto, desconto_val, desconto_pc,
                            acrescimo_val, acrescimo_pc, valor_total,
                            codigo_empresa, codigo_usuario, chave_orc,
                        ],
                    )
                    cursor.execute("DELETE FROM MOVITEM WHERE ITEMCHAVE = ?", [chave_orc])
                else:
                    cursor.execute("SELECT GEN_ID(GEN_MOVDOC_ID, 1) FROM RDB$DATABASE")
                    chave_orc = int(cursor.fetchone()[0])

                    cursor.execute(
                        """
                        INSERT INTO MOVDOC (
                            MOVCHAVE, MOVDOCUMENTO, MOVCLIFOR, MOVDATA,
                            MOVDATAFECHAMENTO, MOVCFOP, MOVTIPO, MOVTIPO2,
                            MOVVALOR, MOVDESCONTO, MOVPCDESCONTO,
                            MOVACRESCIMO, MOV_PC_ACRESCIMO,
                            MOVTOTAL, MOVEMPRESA, MOVUSUARIO
                        ) VALUES (?, ?, ?, ?, ?, ?, 'S', 'O', ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        [
                            chave_orc, str(chave_orc), codigo_cliente,
                            movdata, movdatafechamento, cfop,
                            valor_bruto, desconto_val, desconto_pc,
                            acrescimo_val, acrescimo_pc,
                            valor_total, codigo_empresa, codigo_usuario,
                        ],
                    )

                for seq, item in enumerate(itens_validados, start=1):
                    cursor.execute(
                        """
                        INSERT INTO MOVITEM (
                            ITEMCHAVE, ITEMPRODUTO, ITEMSEQUENCIAL, ITEMDESCRICAO,
                            ITEMQUANTIA, ITEMVALORUNIT, ITEMVALOR, ITEMCFOP,
                            ITEMEMPRESA, ITEMUSUARIO
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        [
                            chave_orc, item["codigo_produto"], seq, item["descricao_produto"],
                            item["quantidade"], item["valor_unitario"], item["valor_item"],
                            cfop_sequencial, codigo_empresa, codigo_usuario,
                        ],
                    )

            conexao.commit()

        return jsonify({
            "status": "sucesso",
            "mensagem": f"Orçamento #{chave_orc} gravado com sucesso.",
            "chave_orcamento": chave_orc,
            "valor_total": valor_total,
        }), 201
    except Exception as erro:
        return jsonify({"status": "erro", "mensagem": str(erro)}), 500


@orcamentos_bp.route("/api/orcamentos/<int:chave_orcamento>/converter-pedido", methods=["POST"])
@login_obrigatorio
def converter_orcamento_em_pedido(chave_orcamento):
    dados = request.get_json(force=True) or {}
    cfop_venda = "".join(ch for ch in str(dados.get("cfop_venda") or "") if ch.isdigit())
    usuario_sessao = int(session.get("usuario_id") or 1)

    if not cfop_venda:
        return jsonify({"status": "erro", "mensagem": "Informe o CFOP de venda para converter em pedido."}), 400

    try:
        with obter_conexao() as conexao:
            with conexao.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT FIRST 1 CFOPSEQUENCIAL
                    FROM CFOP
                    WHERE COALESCE(CFOP_SITUACAO, 'A') = 'A'
                      AND TRIM(CAST(CFOPCODIGO AS VARCHAR(20))) = ?
                    """,
                    [cfop_venda],
                )
                linha_cfop = cursor.fetchone()
                if not linha_cfop:
                    return jsonify({"status": "erro", "mensagem": f"CFOP {cfop_venda} não encontrado ou inativo."}), 400
                cfop_seq_venda = linha_cfop[0]

                cursor.execute(
                    """
                    SELECT FIRST 1 COALESCE(MOVCANCELADA, 'N'), COALESCE(MOVTIPO2, 'O')
                    FROM MOVDOC
                    WHERE MOVCHAVE = ?
                    """,
                    [chave_orcamento],
                )
                doc = cursor.fetchone()
                if not doc:
                    return jsonify({"status": "nao_encontrado", "mensagem": "Orçamento não encontrado."}), 404
                if (doc[0] or "N").strip().upper() == "S":
                    return jsonify({"status": "bloqueado", "mensagem": "Orçamento cancelado não pode virar pedido."}), 409

                cursor.execute(
                    """
                    UPDATE MOVDOC
                    SET MOVTIPO = 'S',
                        MOVTIPO2 = 'P',
                        MOVCFOP = ?,
                        MOVUSUARIO = ?
                    WHERE MOVCHAVE = ?
                    """,
                    [cfop_venda, usuario_sessao, chave_orcamento],
                )
                cursor.execute(
                    "UPDATE MOVITEM SET ITEMCFOP = ? WHERE ITEMCHAVE = ?",
                    [cfop_seq_venda, chave_orcamento],
                )

            conexao.commit()

        return jsonify({
            "status": "sucesso",
            "mensagem": f"Documento #{chave_orcamento} convertido em pedido (MOVTIPO2 = P, CFOP {cfop_venda}).",
            "chave_pedido": chave_orcamento,
        })
    except Exception as erro:
        return jsonify({"status": "erro", "mensagem": str(erro)}), 500


@orcamentos_bp.route("/api/orcamentos/<int:chave_orcamento>/cancelar", methods=["POST"])
@login_obrigatorio
def cancelar_orcamento(chave_orcamento):
    try:
        with obter_conexao() as conexao:
            with conexao.cursor() as cursor:
                cursor.execute(
                    "UPDATE MOVDOC SET MOVCANCELADA = 'S' WHERE MOVCHAVE = ? AND MOVTIPO2 = 'O'",
                    [chave_orcamento],
                )
                if cursor.rowcount == 0:
                    return jsonify({"status": "nao_encontrado", "mensagem": "Orçamento não encontrado."}), 404
            conexao.commit()
        return jsonify({"status": "sucesso", "mensagem": f"Orçamento #{chave_orcamento} cancelado."})
    except Exception as erro:
        return jsonify({"status": "erro", "mensagem": str(erro)}), 500


@orcamentos_bp.route("/api/orcamentos/<int:chave_orcamento>", methods=["DELETE"])
@login_obrigatorio
def excluir_orcamento(chave_orcamento):
    try:
        with obter_conexao() as conexao:
            with conexao.cursor() as cursor:
                cursor.execute("DELETE FROM MOVITEM WHERE ITEMCHAVE = ?", [chave_orcamento])
                cursor.execute("DELETE FROM MOVDOC WHERE MOVCHAVE = ? AND MOVTIPO2 = 'O'", [chave_orcamento])
                if cursor.rowcount == 0:
                    return jsonify({"status": "nao_encontrado", "mensagem": "Orçamento não encontrado."}), 404
            conexao.commit()
        return jsonify({"status": "sucesso", "mensagem": f"Orçamento #{chave_orcamento} excluído."})
    except Exception as erro:
        return jsonify({"status": "erro", "mensagem": str(erro)}), 500


@orcamentos_bp.route("/orcamentos/<int:chave_orcamento>/pdf", methods=["GET"])
@login_obrigatorio
def pdf_orcamento(chave_orcamento):
    try:
        with obter_conexao() as conexao:
            with conexao.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT FIRST 1
                        M.MOVCHAVE, M.MOVCLIFOR, M.MOVDATA, M.MOVCFOP, M.MOVTOTAL,
                        COALESCE(M.MOVEMPRESA, 1) AS MOVEMPRESA,
                        F.FORNOME, F.FORCNPJ
                    FROM MOVDOC M
                    LEFT JOIN CPAFOR F ON F.FORCODIGO = M.MOVCLIFOR
                    WHERE M.MOVCHAVE = ? AND M.MOVTIPO2 = 'O'
                    """,
                    [chave_orcamento],
                )
                row = cursor.fetchone()
                if not row:
                    return "Orçamento não encontrado.", 404

                codigo_empresa = int(row[5] or 1)
                cab = {
                    "MOVCHAVE": row[0],
                    "MOVCLIFOR": row[1],
                    "MOVDATA": row[2],
                    "MOVCFOP": row[3],
                    "MOVTOTAL": row[4],
                    "MOVEMPRESA": codigo_empresa,
                    "FORNOME": row[6],
                    "FORCNPJ": row[7],
                }

                cursor.execute(
                    """
                    SELECT ITEMPRODUTO, ITEMDESCRICAO, ITEMQUANTIA, ITEMVALORUNIT, ITEMVALOR
                    FROM MOVITEM
                    WHERE ITEMCHAVE = ?
                    ORDER BY ITEMSEQUENCIAL
                    """,
                    [chave_orcamento],
                )
                itens = [
                    {
                        "ITEMPRODUTO": r[0],
                        "ITEMDESCRICAO": r[1],
                        "ITEMQUANTIA": r[2],
                        "ITEMVALORUNIT": r[3],
                        "ITEMVALOR": r[4],
                    }
                    for r in cursor.fetchall()
                ]

                empresa = buscar_dados_empresa(cursor, codigo_empresa=codigo_empresa)

        logo_url = url_for("static", filename="img/logo-ampla.png")
        return render_template_string(
            PDF_TEMPLATE,
            cab=cab,
            itens=itens,
            empresa=empresa,
            logo_url=logo_url,
        )
    except Exception as erro:
        return str(erro), 500