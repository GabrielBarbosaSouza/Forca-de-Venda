_CACHE_COLUNAS_EMPRESA = None
_CACHE_COLUNA_CODIGO_EMPRESA = None


def _resolver_colunas_empresa(cursor):
    global _CACHE_COLUNAS_EMPRESA
    if _CACHE_COLUNAS_EMPRESA is not None:
        return _CACHE_COLUNAS_EMPRESA

    cursor.execute(
        """
        SELECT DISTINCT TRIM(RF.RDB$FIELD_NAME)
        FROM RDB$RELATION_FIELDS RF
        WHERE TRIM(RF.RDB$RELATION_NAME) = 'EMPRESA'
        """
    )
    existentes = {linha[0].upper() for linha in cursor.fetchall() if linha and linha[0]}

    candidatos = {
        "nome": ["EMPNOME", "EMPRAZAO", "RAZAO", "EMPFANTASIA", "NOME"],
        "cnpj": ["EMPCNPJ", "CNPJ", "EMP_CNPJ"],
        "endereco": ["EMPENDERECO", "ENDERECO", "EMPLOGRADOURO", "LOGRADOURO"],
        "telefone": ["EMPFONE", "EMPTELEFONE", "FONE", "TELEFONE"],
    }

    mapa = {campo: next((col for col in opcoes if col in existentes), None) for campo, opcoes in candidatos.items()}
    _CACHE_COLUNAS_EMPRESA = mapa
    return mapa


def _resolver_coluna_codigo_empresa(cursor):
    global _CACHE_COLUNA_CODIGO_EMPRESA
    if _CACHE_COLUNA_CODIGO_EMPRESA is not None:
        return _CACHE_COLUNA_CODIGO_EMPRESA

    cursor.execute(
        """
        SELECT DISTINCT TRIM(RF.RDB$FIELD_NAME)
        FROM RDB$RELATION_FIELDS RF
        WHERE TRIM(RF.RDB$RELATION_NAME) = 'EMPRESA'
          AND TRIM(RF.RDB$FIELD_NAME) IN ('EMPCODIGO', 'CODEMP', 'EMPRESA', 'CODIGO')
        """
    )
    linha = cursor.fetchone()
    _CACHE_COLUNA_CODIGO_EMPRESA = linha[0].strip().upper() if linha and linha[0] else ""
    return _CACHE_COLUNA_CODIGO_EMPRESA


def buscar_dados_empresa(cursor, codigo_empresa=1):
    empresa = {
        "nome": "Ampla Tecnologia",
        "cnpj": "",
        "endereco": "",
        "telefone": "",
    }
    try:
        mapa = _resolver_colunas_empresa(cursor)
        colunas_select = [col for col in mapa.values() if col]
        if not colunas_select:
            return empresa

        col_codigo = _resolver_coluna_codigo_empresa(cursor)
        sql = f"SELECT FIRST 1 {', '.join(colunas_select)} FROM EMPRESA"
        params = []
        if col_codigo:
            sql += f" WHERE {col_codigo} = ?"
            params.append(int(codigo_empresa or 1))

        cursor.execute(sql, params)
        row = cursor.fetchone()
        if not row and col_codigo:
            cursor.execute(f"SELECT FIRST 1 {', '.join(colunas_select)} FROM EMPRESA")
            row = cursor.fetchone()

        if not row:
            return empresa

        valores_por_col = {col: row[idx] for idx, col in enumerate(colunas_select)}
        for campo, col in mapa.items():
            if col and valores_por_col.get(col) not in (None, ""):
                empresa[campo] = str(valores_por_col[col]).strip()
    except Exception:
        pass

    return empresa