import os
from flask import Flask
from routes import registrar_rotas
from database import configuracao_banco

aplicacao = Flask(__name__)
registrar_rotas(aplicacao)

@aplicacao.context_processor
def injetar_info_base():
    caminho = configuracao_banco.get("caminho_banco", "")
    nome_arquivo = os.path.basename(caminho.replace("\\", "/")) or "BASEDEDADOS.fdb"
    return {
        "nome_base_fdb": nome_arquivo,
        "versao_firebird": "Firebird 3.0",
    }
    
if __name__ == "__main__":
    # Executa o servidor web acessível na rede local pela porta 5000
    aplicacao.run(host="0.0.0.0", port=5000, debug=True)