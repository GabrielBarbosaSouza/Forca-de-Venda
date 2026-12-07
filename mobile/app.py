import os
from pathlib import Path
from flask import Flask
from dotenv import load_dotenv
from werkzeug.middleware.proxy_fix import ProxyFix
from routes import registrar_rotas
from database import configuracao_banco

RAIZ_PROJETO = Path(__file__).resolve().parent

# Carrega o .env da pasta atual (ex: C:\ForcaVenda\clientes\tiamaura) ou da raiz
env_atual = Path(os.getcwd()) / ".env"
env_raiz = RAIZ_PROJETO / ".env"
if env_atual.exists():
    load_dotenv(dotenv_path=env_atual, override=False)
elif env_raiz.exists():
    load_dotenv(dotenv_path=env_raiz, override=False)

aplicacao = Flask(__name__)
aplicacao.secret_key = os.getenv("FLASK_SECRET_KEY", "chave-padrao-desenvolvimento-trocar")

# Necessário atrás do IIS Reverse Proxy para manter HTTPS, host e IP real
aplicacao.wsgi_app = ProxyFix(
    aplicacao.wsgi_app,
    x_for=1,
    x_proto=1,
    x_host=1,
    x_port=1,
)

# Mantém exatamente o registro centralizado do seu routes/__init__.py
registrar_rotas(aplicacao)


@aplicacao.context_processor
def injetar_info_base():
    caminho = (
        os.getenv("FB_CAMINHO_BANCO")
        or os.getenv("CAMINHO_BANCO_FIREBIRD")
        or configuracao_banco.get("caminho_banco")
        or ""
    )
    nome_base = os.path.basename(caminho.replace("\\", "/")).strip() or "BASEDEDADOS.fdb"
    versao_fb = os.getenv("VERSAO_FIREBIRD", "Firebird 3.0").strip() or "Firebird 3.0"
    return {
        "nome_base_fdb": nome_base,
        "versao_firebird": versao_fb,
    }


if __name__ == "__main__":
    debug_ativo = os.getenv("FLASK_DEBUG", "0").strip() == "1"
    host_dev = os.getenv("FLASK_HOST", "0.0.0.0").strip() or "0.0.0.0"
    porta_dev = int(os.getenv("FLASK_PORT", "5000"))
    aplicacao.run(host=host_dev, port=porta_dev, debug=debug_ativo)