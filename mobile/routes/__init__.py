from .auth import auth_bp
from .paginas import paginas_bp
from .clientes import clientes_bp
from .pedidos import pedidos_bp


def registrar_rotas(aplicacao):
    aplicacao.register_blueprint(auth_bp)
    aplicacao.register_blueprint(paginas_bp)
    aplicacao.register_blueprint(clientes_bp)
    aplicacao.register_blueprint(pedidos_bp)