import os
from pathlib import Path
from flask import Flask, session
from dotenv import load_dotenv
from werkzeug.middleware.proxy_fix import ProxyFix
from routes import registrar_rotas

RAIZ_PROJETO = Path(__file__).resolve().parent

env_atual = Path(os.getcwd()) / ".env"
env_raiz = RAIZ_PROJETO / ".env"
if env_atual.exists():
    load_dotenv(dotenv_path=env_atual, override=False)
elif env_raiz.exists():
    load_dotenv(dotenv_path=env_raiz, override=False)

aplicacao = Flask(__name__)

debug_ativo = os.getenv("FLASK_DEBUG", "0").strip() == "1"
secret_key = (os.getenv("FLASK_SECRET_KEY") or "").strip()
if not secret_key or secret_key == "troque_por_uma_chave_hex_de_64_caracteres":
    if not debug_ativo:
        raise RuntimeError("FLASK_SECRET_KEY não configurada corretamente no .env.")
    secret_key = "chave-padrao-desenvolvimento-trocar"

aplicacao.secret_key = secret_key

aplicacao.wsgi_app = ProxyFix(
    aplicacao.wsgi_app,
    x_for=1,
    x_proto=1,
    x_host=1,
    x_port=1,
)

registrar_rotas(aplicacao)


@aplicacao.context_processor
def injetar_info_base():
    if not session.get("usuario_id"):
        return {
            "nome_base_fdb": "",
            "versao_firebird": "",
        }
    caminho = (
        os.getenv("FB_CAMINHO_BANCO")
        or os.getenv("CAMINHO_BANCO_FIREBIRD")
        or ""
    )
    nome_base = os.path.basename(caminho.replace("\\", "/")).strip() or "BASEDEDADOS.fdb"
    versao_fb = os.getenv("VERSAO_FIREBIRD", "Firebird 3.0").strip() or "Firebird 3.0"
    return {
        "nome_base_fdb": nome_base,
        "versao_firebird": versao_fb,
    }


if __name__ == "__main__":
    host_dev = os.getenv("FLASK_HOST", "0.0.0.0").strip() or "0.0.0.0"
    porta_dev = int(os.getenv("FLASK_PORT", "5000"))
    aplicacao.run(host=host_dev, port=porta_dev, debug=debug_ativo)