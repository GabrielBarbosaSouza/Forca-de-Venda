import hmac
import json
import os
import threading
import time
from functools import wraps
from pathlib import Path
from flask import (
    Blueprint,
    render_template,
    request,
    redirect,
    url_for,
    session,
    jsonify,
)
from database import obter_conexao, converter_linhas_em_dicionarios

auth_bp = Blueprint("auth", __name__)

MAX_TENTATIVAS = 5
TEMPO_BLOQUEIO_SEGUNDOS = 10 * 60  # 10 minutos

_LOCK = threading.Lock()


def _caminho_arquivo_bloqueio() -> Path:
    """Salva o estado de tentativas na pasta do cliente (.env) ou na raiz da aplicação."""
    cwd = Path(os.getcwd())
    raiz_app = Path(__file__).resolve().parent.parent
    base_dir = cwd if (cwd / ".env").exists() else raiz_app
    return base_dir / ".login_bloqueios.json"


def _carregar_bloqueios() -> dict:
    caminho = _caminho_arquivo_bloqueio()
    if not caminho.exists():
        return {}
    try:
        with caminho.open("r", encoding="utf-8") as arq:
            dados = json.load(arq)
            return dados if isinstance(dados, dict) else {}
    except Exception:
        return {}


def _salvar_bloqueios(dados: dict) -> None:
    caminho = _caminho_arquivo_bloqueio()
    caminho.parent.mkdir(parents=True, exist_ok=True)
    temp_path = caminho.with_suffix(".tmp")
    with temp_path.open("w", encoding="utf-8") as arq:
        json.dump(dados, arq, ensure_ascii=False, indent=2)
    os.replace(temp_path, caminho)


def codificar_senha_sisampla(senha: str) -> str:
    """Inverte a senha e aplica -1 nas posições ímpares (1ª, 3ª...) e +1 nas pares (2ª, 4ª...)."""
    invertida = senha[::-1]
    resultado = []
    for idx, caractere in enumerate(invertida, start=1):
        delta = -1 if idx % 2 == 1 else 1
        resultado.append(chr(ord(caractere) + delta))
    return "".join(resultado)


def _normalizar_senha_banco(valor) -> str:
    """Converte o valor de USUSENHA para str sem remover espaços válidos à direita."""
    if valor is None:
        return ""
    if isinstance(valor, (bytes, bytearray)):
        texto = bytes(valor).decode("latin-1", errors="ignore")
    else:
        texto = str(valor)
    return texto.rstrip("\x00")


def _chave_tentativa(usuario: str) -> str:
    nome_norm = (usuario or "").strip().upper()
    return f"USER:{nome_norm}" if nome_norm else f"IP:{request.remote_addr or 'unknown'}"


def _verificar_bloqueio(chave: str) -> int:
    """Retorna quantos segundos faltam para desbloquear, ou 0 se não estiver bloqueado."""
    agora = time.time()
    with _LOCK:
        dados = _carregar_bloqueios()
        registro = dados.get(chave)
        if not registro:
            return 0

        bloqueado_ate = float(registro.get("bloqueado_ate") or 0.0)
        if bloqueado_ate > agora:
            return int(bloqueado_ate - agora) + 1

        if bloqueado_ate > 0 and bloqueado_ate <= agora:
            dados.pop(chave, None)
            _salvar_bloqueios(dados)

        return 0


def _registrar_falha(chave: str) -> int:
    """Incrementa falhas e aplica bloqueio de 10 min ao atingir 5 tentativas."""
    agora = time.time()
    with _LOCK:
        dados = _carregar_bloqueios()
        registro = dados.get(chave) or {"falhas": 0, "bloqueado_ate": 0.0}

        bloqueado_ate = float(registro.get("bloqueado_ate") or 0.0)
        if bloqueado_ate > 0 and bloqueado_ate <= agora:
            registro = {"falhas": 0, "bloqueado_ate": 0.0}

        falhas = int(registro.get("falhas") or 0) + 1
        if falhas >= MAX_TENTATIVAS:
            registro = {
                "falhas": 0,
                "bloqueado_ate": agora + TEMPO_BLOQUEIO_SEGUNDOS,
            }
            dados[chave] = registro
            _salvar_bloqueios(dados)
            return TEMPO_BLOQUEIO_SEGUNDOS

        registro["falhas"] = falhas
        registro["bloqueado_ate"] = 0.0
        dados[chave] = registro
        _salvar_bloqueios(dados)
        return 0


def _limpar_falhas(chave: str) -> None:
    with _LOCK:
        dados = _carregar_bloqueios()
        if chave in dados:
            dados.pop(chave, None)
            _salvar_bloqueios(dados)


def login_obrigatorio(view_func):
    """Protege rotas HTML ou APIs: redireciona para /login em HTML ou retorna 401 em JSON."""
    @wraps(view_func)
    def wrapper(*args, **kwargs):
        if not session.get("usuario_id"):
            aceita_json = (
                request.path.startswith("/api/")
                or request.headers.get("X-Requested-With") == "XMLHttpRequest"
                or "application/json" in (request.headers.get("Accept") or "")
            )
            if aceita_json:
                return jsonify({
                    "status": "nao_autorizado",
                    "mensagem": "Sessão expirada. Faça login novamente.",
                }), 401
            proximo = request.full_path if request.query_string else request.path
            return redirect(url_for("auth.login", next=proximo))
        return view_func(*args, **kwargs)
    return wrapper


def _buscar_usuario_por_nome(usuario_digitado: str):
    sql = """
        SELECT FIRST 1 USUCODIGO, USUNOME, USUSENHA
        FROM USUARIO
        WHERE UPPER(TRIM(COALESCE(USUNOME, ''))) = UPPER(TRIM(?))
    """
    with obter_conexao() as conexao:
        with conexao.cursor() as cursor:
            cursor.execute(sql, [usuario_digitado])
            linhas = converter_linhas_em_dicionarios(cursor)
            return linhas[0] if linhas else None


@auth_bp.route("/login", methods=["GET", "POST"])
def login():
    if session.get("usuario_id") and request.method == "GET":
        return redirect(url_for("paginas.tela_pedidos"))

    erro = None
    usuario_informado = ""

    if request.method == "POST":
        usuario_informado = (request.form.get("usuario") or "").strip()
        senha_informada = request.form.get("senha") or ""
        chave = _chave_tentativa(usuario_informado)

        segundos_restantes = _verificar_bloqueio(chave)
        if segundos_restantes > 0:
            minutos = segundos_restantes // 60
            segundos = segundos_restantes % 60
            erro = (
                f"Limite de {MAX_TENTATIVAS} tentativas excedido. "
                f"Tente novamente em {minutos}m {segundos:02d}s."
            )
        elif not usuario_informado or not senha_informada:
            restante_bloqueio = _registrar_falha(chave)
            if restante_bloqueio > 0:
                erro = "Limite de 5 tentativas atingido. Acesso bloqueado por 10 minutos."
            else:
                erro = "Informe usuário e senha."
        else:
            try:
                registro_usuario = _buscar_usuario_por_nome(usuario_informado)
                senha_esperada = _normalizar_senha_banco(
                    registro_usuario.get("ususenha") if registro_usuario else None
                )
                senha_codificada = codificar_senha_sisampla(senha_informada)

                credenciais_validas = (
                    registro_usuario is not None
                    and bool(senha_esperada)
                    and hmac.compare_digest(
                        senha_codificada.encode("latin-1", errors="ignore"),
                        senha_esperada.encode("latin-1", errors="ignore"),
                    )
                )

                if credenciais_validas:
                    _limpar_falhas(chave)
                    session.clear()
                    session["usuario_id"] = registro_usuario.get("usucodigo")
                    session["usuario_nome"] = (registro_usuario.get("usunome") or "").strip()
                    session.permanent = True

                    proximo = request.args.get("next") or url_for("paginas.tela_pedidos")
                    if not proximo.startswith("/"):
                        proximo = url_for("paginas.tela_pedidos")
                    return redirect(proximo)

                restante_bloqueio = _registrar_falha(chave)
                if restante_bloqueio > 0:
                    erro = "Limite de 5 tentativas atingido. Acesso bloqueado por 10 minutos."
                else:
                    erro = "Usuário ou senha inválidos."
            except Exception:
                erro = "Não foi possível validar o acesso no banco de dados agora."

    return render_template("login.html", erro=erro, usuario=usuario_informado)


@auth_bp.route("/logout", methods=["GET", "POST"])
def logout():
    session.clear()
    return redirect(url_for("auth.login"))