import os
import sys
from pathlib import Path
from dotenv import load_dotenv
from waitress import serve

RAIZ_PROJETO = Path(__file__).resolve().parent
if str(RAIZ_PROJETO) not in sys.path:
    sys.path.insert(0, str(RAIZ_PROJETO))

# Carrega o .env do cliente (NSSM) ou da raiz antes de importar app/rotas/serviços
env_cliente = Path(os.getcwd()) / ".env"
env_raiz = RAIZ_PROJETO / ".env"
if env_cliente.exists():
    load_dotenv(dotenv_path=env_cliente, override=False)
elif env_raiz.exists():
    load_dotenv(dotenv_path=env_raiz, override=False)

from app import aplicacao  # noqa: E402


def _ler_inteiro_env(nome: str, padrao: int, minimo: int = 1, maximo: int = 65535) -> int:
    bruta = (os.getenv(nome) or "").strip()
    if not bruta:
        return padrao
    try:
        valor = int(bruta)
        return valor if minimo <= valor <= maximo else padrao
    except ValueError:
        return padrao


def main():
    host = (os.getenv("SERVIDOR_HOST") or "127.0.0.1").strip() or "127.0.0.1"
    porta = _ler_inteiro_env("SERVIDOR_PORTA", 8010, minimo=1, maximo=65535)
    threads = _ler_inteiro_env("SERVIDOR_THREADS", 4, minimo=1, maximo=64)

    # Mantenha False apenas atrás de reverse proxy confiável (ex.: Nginx/IIS/Caddy)
    clear_untrusted = (os.getenv("WAITRESS_CLEAR_UNTRUSTED_HEADERS") or "0").strip() == "1"

    print(f"[ForcaVenda] Rodando em http://{host}:{porta} (threads={threads})")
    serve(
        aplicacao,
        host=host,
        port=porta,
        threads=threads,
        clear_untrusted_proxy_headers=clear_untrusted,
    )


if __name__ == "__main__":
    main()