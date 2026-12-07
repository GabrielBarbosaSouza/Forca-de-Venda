import os
from pathlib import Path
import firebird.driver as fb
from firebird.driver import driver_config
from dotenv import load_dotenv

RAIZ_PROJETO = Path(__file__).resolve().parent


def _carregar_env_ativo():
    env_atual = Path(os.getcwd()) / ".env"
    env_raiz = RAIZ_PROJETO / ".env"
    if env_atual.exists():
        load_dotenv(dotenv_path=env_atual, override=False)
    elif env_raiz.exists():
        load_dotenv(dotenv_path=env_raiz, override=False)
    else:
        load_dotenv(override=False)


_carregar_env_ativo()


def _exigir_variavel(nome, *alternativas):
    for chave in (nome, *alternativas):
        valor = os.getenv(chave)
        if valor and str(valor).strip():
            return str(valor).strip()
    nomes_tentados = ", ".join((nome, *alternativas))
    raise RuntimeError(
        f"Variável de ambiente obrigatória não configurada no .env: {nomes_tentados}"
    )


def obter_configuracao_banco():
    """Lê e retorna a configuração atual do banco Firebird a partir do ambiente."""
    _carregar_env_ativo()

    caminho_biblioteca_cliente = (
        os.getenv("FB_CLIENT_LIBRARY") or r"C:\Firebird3\x64\fbclient.dll"
    ).strip()
    if caminho_biblioteca_cliente:
        driver_config.fb_client_library.set_value(caminho_biblioteca_cliente)

    servidor = _exigir_variavel("FB_SERVIDOR", "FB_HOST")
    caminho_banco = _exigir_variavel("FB_CAMINHO_BANCO", "CAMINHO_BANCO_FIREBIRD")
    usuario = _exigir_variavel("FB_USUARIO")
    senha = _exigir_variavel("FB_SENHA")

    porta_bruta = (os.getenv("FB_PORTA") or "3052").strip()
    try:
        porta = int(porta_bruta)
    except ValueError as exc:
        raise RuntimeError(f"Valor inválido para FB_PORTA: {porta_bruta}") from exc

    codificacao = (
        os.getenv("FB_CODIFICACAO")
        or os.getenv("FB_CHARSET")
        or "WIN1252"
    ).strip()

    return {
        "servidor": servidor,
        "porta": porta,
        "caminho_banco": caminho_banco,
        "usuario": usuario,
        "senha": senha,
        "codificacao": codificacao,
    }


# Mantém compatibilidade com importações existentes (ex: app.py)
configuracao_banco = obter_configuracao_banco()


def obter_conexao():
    """Abre e retorna uma conexão ativa com o banco Firebird no servidor."""
    cfg = obter_configuracao_banco()
    endereco_banco = f"{cfg['servidor']}/{cfg['porta']}:{cfg['caminho_banco']}"
    return fb.connect(
        endereco_banco,
        user=cfg["usuario"],
        password=cfg["senha"],
        charset=cfg["codificacao"],
    )


def converter_linhas_em_dicionarios(cursor):
    """Converte o resultado de um SELECT em uma lista de dicionários com chaves em minúsculo."""
    nomes_colunas = [coluna[0].lower() for coluna in cursor.description]
    registros = cursor.fetchall()
    return [dict(zip(nomes_colunas, linha)) for linha in registros]