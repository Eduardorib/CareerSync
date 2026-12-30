import os
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from urllib.parse import quote

from dotenv import load_dotenv

# Desenvolvimento local: o .env da raiz. Variáveis já definidas têm prioridade.
load_dotenv(Path(__file__).parents[3] / ".env")


@dataclass(frozen=True)
class Settings:
    database_url: str
    app_origin: str
    github_client_id: str
    github_client_secret: str
    allowed_github_ids: frozenset[int]


def _database_url() -> str:
    url = os.environ.get("DATABASE_URL", "")
    if not url:
        user = os.environ.get("POSTGRES_USER") or "careersync"
        password = quote(os.environ.get("POSTGRES_PASSWORD", ""), safe="")
        port = os.environ.get("POSTGRES_PORT") or "5432"
        name = os.environ.get("POSTGRES_DB") or "careersync"
        url = f"postgresql://{user}:{password}@127.0.0.1:{port}/{name}"
    return url.replace("postgresql://", "postgresql+psycopg://", 1)


@lru_cache
def get_settings() -> Settings:
    ids = os.environ.get("ALLOWED_GITHUB_IDS", "")
    return Settings(
        database_url=_database_url(),
        app_origin=(os.environ.get("APP_ORIGIN") or "http://localhost:5173").rstrip(
            "/"
        ),
        github_client_id=os.environ.get("GITHUB_CLIENT_ID", ""),
        github_client_secret=os.environ.get("GITHUB_CLIENT_SECRET", ""),
        allowed_github_ids=frozenset(int(i) for i in ids.split(",") if i.strip()),
    )
