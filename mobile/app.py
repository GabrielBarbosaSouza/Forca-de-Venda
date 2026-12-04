import os
from flask import Flask
from dotenv import load_dotenv
from routes import registrar_rotas
from database import configuracao_banco

load_dotenv()

aplicacao = Flask(__name__)
registrar_rotas(aplicacao)


@aplicacao.context_processor
def injetar_info_base():
    caminho = (
        os.getenv("FB_CAMINHO_BANCO")
        or configuracao_banco.get("caminho_banco")
        or ""
    )
    nome_base = os.path.basename(caminho.replace("\\", "/")).strip() or "BASEDEDADOS.fdb"
    return {
        "nome_base_fdb": nome_base,
        "versao_firebird": "Firebird 3.0",
    }


if __name__ == "__main__":
    aplicacao.run(host="0.0.0.0", port=5000, debug=True)