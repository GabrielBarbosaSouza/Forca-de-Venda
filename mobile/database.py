import os
import firebird.driver as fb
from firebird.driver import driver_config
from dotenv import load_dotenv

load_dotenv()


def _exigir_variavel(nome):
    valor = os.getenv(nome)
    if not valor:
        raise RuntimeError(f"Variável de ambiente obrigatória não configurada no .env: {nome}")
    return valor


caminho_biblioteca_cliente = os.getenv(
    "FB_CLIENT_LIBRARY", r"C:\Firebird3\x64\fbclient.dll"
)
driver_config.fb_client_library.set_value(caminho_biblioteca_cliente)

configuracao_banco = {
    "servidor": _exigir_variavel("FB_SERVIDOR"),
    "porta": int(os.getenv("FB_PORTA", 3052)),
    "caminho_banco": _exigir_variavel("FB_CAMINHO_BANCO"),
    "usuario": _exigir_variavel("FB_USUARIO"),
    "senha": _exigir_variavel("FB_SENHA"),
    "codificacao": os.getenv("FB_CODIFICACAO", "WIN1252"),
}


def obter_conexao():
    """Abre e retorna uma conexão ativa com o banco Firebird no servidor."""
    endereco_banco = (
        f"{configuracao_banco['servidor']}/"
        f"{configuracao_banco['porta']}:"
        f"{configuracao_banco['caminho_banco']}"
    )
    return fb.connect(
        endereco_banco,
        user=configuracao_banco["usuario"],
        password=configuracao_banco["senha"],
        charset=configuracao_banco["codificacao"],
    )


def converter_linhas_em_dicionarios(cursor):
    """Converte o resultado de um SELECT em uma lista de dicionários com chaves em minúsculo."""
    nomes_colunas = [coluna[0].lower() for coluna in cursor.description]
    registros = cursor.fetchall()
    return [dict(zip(nomes_colunas, linha)) for linha in registros]