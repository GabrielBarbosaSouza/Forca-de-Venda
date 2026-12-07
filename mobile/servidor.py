import os
import sys
from pathlib import Path
from dotenv import load_dotenv
from waitress import serve

RAIZ_PROJETO = Path(__file__).resolve().parent
if str(RAIZ_PROJETO) not in sys.path:
    sys.path.insert(0, str(RAIZ_PROJETO))

# Carrega o .env do diretório atual (pasta do cliente no NSSM) ou da raiz do projeto
env_cliente = Path(os.getcwd()) / ".env"
env_raiz = RAIZ_PROJETO / ".env"
if env_cliente.exists():
    load_dotenv(dotenv_path=env_cliente, override=True)
elif env_raiz.exists():
    load_dotenv(dotenv_path=env_raiz, override=True)

from app import aplicacao  # noqa: E402


def main():
    host = (os.getenv("SERVIDOR_HOST") or "127.0.0.1").strip()
    try:
        porta = int((os.getenv("SERVIDOR_PORTA") or "8010").strip())
    except ValueError:
        porta = 8010

    try:
        threads = int((os.getenv("SERVIDOR_THREADS") or "4").strip())
    except ValueError:
        threads = 4

    print(f"[ForcaVenda] Rodando em http://{host}:{porta} (threads={threads})")
    serve(
        aplicacao,
        host=host,
        port=porta,
        threads=threads,
        clear_untrusted_proxy_headers=False,
    )


if __name__ == "__main__":
    main()