from flask import Flask
from routes import registrar_rotas

aplicacao = Flask(__name__)
registrar_rotas(aplicacao)

if __name__ == "__main__":
    # Executa o servidor web acessível na rede local pela porta 5000
    aplicacao.run(host="0.0.0.0", port=5000, debug=True)