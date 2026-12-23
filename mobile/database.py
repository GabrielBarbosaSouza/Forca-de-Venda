import os
import threading
from pathlib import Path
import firebird.driver as fb
from firebird.driver import driver_config
from dotenv import load_dotenv

RAIZ_PROJETO = Path(__file__).resolve().parent
_ENV_LOCK = threading.Lock()
_ENV_CARREGADO = False
_DRIVER_LOCK = threading.Lock()
_DRIVER_INICIALIZADO = False


def _carregar_env_ativo():
    global _ENV_CARREGADO
    if _ENV_CARREGADO:
        return
    with _ENV_LOCK:
        if _ENV_CARREGADO:
            return
        env_atual = Path(os.getcwd()) / ".env"
        env_raiz = RAIZ_PROJETO / ".env"
        if env_atual.exists():
            load_dotenv(dotenv_path=env_atual, override=False)
        elif env_raiz.exists():
            load_dotenv(dotenv_path=env_raiz, override=False)
        else:
            load_dotenv(override=False)
        _ENV_CARREGADO = True


def _exigir_variavel(nome, *alternativas):
    for chave in (nome, *alternativas):
        valor = os.getenv(chave)
        if valor and str(valor).strip():
            return str(valor).strip()
    nomes_tentados = ", ".join((nome, *alternativas))
    raise RuntimeError(
        f"Variável de ambiente obrigatória não configurada no .env: {nomes_tentados}"
    )


def _garantir_driver_configurado():
    global _DRIVER_INICIALIZADO
    if _DRIVER_INICIALIZADO:
        return
    with _DRIVER_LOCK:
        if _DRIVER_INICIALIZADO:
            return
        caminho_biblioteca_cliente = (
            os.getenv("FB_CLIENT_LIBRARY") or r"C:\Firebird3\x64\fbclient.dll"
        ).strip()
        if caminho_biblioteca_cliente:
            driver_config.fb_client_library.set_value(caminho_biblioteca_cliente)
        _DRIVER_INICIALIZADO = True


def obter_configuracao_banco():
    _carregar_env_ativo()
    _garantir_driver_configurado()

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


def obter_conexao():
    cfg = obter_configuracao_banco()
    endereco_banco = f"{cfg['servidor']}/{cfg['porta']}:{cfg['caminho_banco']}"
    return fb.connect(
        endereco_banco,
        user=cfg["usuario"],
        password=cfg["senha"],
        charset=cfg["codificacao"],
    )


def converter_linhas_em_dicionarios(cursor):
    nomes_colunas = [coluna[0].lower() for coluna in cursor.description]
    registros = cursor.fetchall()
    return [dict(zip(nomes_colunas, linha)) for linha in registros]