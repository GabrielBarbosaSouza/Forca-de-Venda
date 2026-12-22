from .auth import auth_bp
from .paginas import paginas_bp
from .clientes import clientes_bp
from .pedidos import pedidos_bp
from .orcamentos import orcamentos_bp
from .ia import ia_bp


def registrar_rotas(aplicacao):
    aplicacao.register_blueprint(auth_bp)
    aplicacao.register_blueprint(paginas_bp)
    aplicacao.register_blueprint(clientes_bp)
    aplicacao.register_blueprint(pedidos_bp)
    aplicacao.register_blueprint(orcamentos_bp)
    aplicacao.register_blueprint(ia_bp)