from flask import Blueprint, render_template

paginas_bp = Blueprint("paginas", __name__)


@paginas_bp.route("/")
@paginas_bp.route("/clientes")
def tela_clientes():
    return render_template("clientes.html")


@paginas_bp.route("/pedidos")
def tela_pedidos():
    return render_template("pedidos.html")