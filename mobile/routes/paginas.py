from flask import Blueprint, render_template
from .auth import login_obrigatorio

paginas_bp = Blueprint("paginas", __name__)


@paginas_bp.route("/")
@paginas_bp.route("/clientes")
@login_obrigatorio
def tela_clientes():
    return render_template("clientes.html")


@paginas_bp.route("/pedidos")
@login_obrigatorio
def tela_pedidos():
    return render_template("pedidos.html")


@paginas_bp.route("/orcamentos")
@login_obrigatorio
def tela_orcamentos():
    return render_template("orcamentos.html")


@paginas_bp.route("/ia")
@login_obrigatorio
def tela_ia():
    return render_template("ia.html")