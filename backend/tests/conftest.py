import os
from collections.abc import Iterator
from pathlib import Path

import pytest
from alembic import command
from alembic.autogenerate import compare_metadata
from alembic.config import Config
from alembic.migration import MigrationContext
from sqlalchemy import create_engine, make_url, text

from app.auth.github import GitHubClient, GitHubError, GitHubUser, get_github
from app.core.config import Settings, get_settings
from app.core.db import Base, get_engine
from app.main import app

ANA = GitHubUser(id=1, login="ana", name="Ana")
BIA = GitHubUser(id=2, login="bia", name=None)
INTRUDER = GitHubUser(id=999, login="intruso", name=None)
ORIGIN = "http://localhost:5173"


class FakeGitHub(GitHubClient):
    users = {"ana": ANA, "bia": BIA, "intruso": INTRUDER}

    def fetch_user(
        self, settings: Settings, code: str, verifier: str, redirect_uri: str
    ) -> GitHubUser:
        if code not in self.users:
            raise GitHubError
        return self.users[code]


@pytest.fixture(scope="session", autouse=True)
def database() -> Iterator[None]:
    """Banco próprio dos testes, criado pelas migrações; nunca o de desenvolvimento."""
    base = make_url(get_settings().database_url)
    test_url = base.set(database=f"{base.database}_test")
    admin = create_engine(base, isolation_level="AUTOCOMMIT")
    with admin.connect() as connection:
        connection.execute(
            text(f'DROP DATABASE IF EXISTS "{test_url.database}" WITH (FORCE)')
        )
        connection.execute(text(f'CREATE DATABASE "{test_url.database}"'))
    admin.dispose()

    os.environ.update(
        DATABASE_URL=test_url.render_as_string(hide_password=False).replace(
            "+psycopg", ""
        ),
        DATABASE_URL_DIRECT="",
        APP_ORIGIN=ORIGIN,
        GITHUB_CLIENT_ID="test-client",
        GITHUB_CLIENT_SECRET="test-secret",
        ALLOWED_GITHUB_IDS=f"{ANA.id},{BIA.id}",
    )
    get_settings.cache_clear()
    get_engine.cache_clear()
    command.upgrade(Config(Path(__file__).parents[1] / "alembic.ini"), "head")
    yield
    get_engine().dispose()


@pytest.fixture(autouse=True)
def clean_state(database: None) -> Iterator[None]:
    with get_engine().begin() as connection:
        connection.execute(text("TRUNCATE users CASCADE"))
    app.dependency_overrides[get_github] = FakeGitHub
    yield
    app.dependency_overrides.clear()


def schema_differences() -> list[object]:
    with get_engine().connect() as connection:
        return list(
            compare_metadata(MigrationContext.configure(connection), Base.metadata)
        )
