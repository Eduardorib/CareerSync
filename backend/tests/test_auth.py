from datetime import timedelta
from urllib.parse import parse_qs, urlsplit

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import func, select, update
from sqlalchemy.orm import Session

from app.auth.models import User, UserSession
from app.core.config import get_settings
from app.core.db import get_engine
from app.main import app
from tests.conftest import ORIGIN, schema_differences


def browser() -> TestClient:
    # HTTPS para o cliente de teste devolver os cookies marcados como Secure.
    return TestClient(app, base_url="https://testserver", follow_redirects=False)


def sign_in(client: TestClient, code: str) -> str:
    start = client.get("/api/auth/login")
    state = parse_qs(urlsplit(start.headers["location"]).query)["state"][0]
    response = client.get("/api/auth/callback", params={"code": code, "state": state})
    return response.headers["location"]


def count(model: type[User] | type[UserSession]) -> int:
    with Session(get_engine()) as db:
        return db.scalar(select(func.count()).select_from(model)) or 0


def test_migrations_match_models() -> None:
    assert schema_differences() == []


def test_login_redirects_to_github_with_state_and_pkce() -> None:
    response = browser().get("/api/auth/login")

    query = parse_qs(urlsplit(response.headers["location"]).query)
    assert response.headers["location"].startswith(
        "https://github.com/login/oauth/authorize?"
    )
    assert query["redirect_uri"] == [f"{ORIGIN}/api/auth/callback"]
    assert query["code_challenge_method"] == ["S256"]
    assert query["prompt"] == ["select_account"]
    assert query["state"][0] and query["code_challenge"][0]
    cookie = response.headers["set-cookie"].lower()
    assert "httponly" in cookie and "secure" in cookie and "samesite=lax" in cookie


def test_authorized_user_gets_a_session() -> None:
    client = browser()

    assert sign_in(client, "ana") == f"{ORIGIN}/"
    assert client.get("/api/me").json()["github_login"] == "ana"


def test_unauthorized_account_creates_nothing() -> None:
    client = browser()

    assert sign_in(client, "intruso") == f"{ORIGIN}/entrar?erro=nao_autorizado"
    assert count(User) == 0
    assert count(UserSession) == 0
    assert client.get("/api/me").status_code == 401


def test_wrong_state_is_rejected() -> None:
    client = browser()
    client.get("/api/auth/login")

    response = client.get(
        "/api/auth/callback", params={"code": "ana", "state": "outro"}
    )

    assert response.headers["location"] == f"{ORIGIN}/entrar?erro=falha"
    assert count(UserSession) == 0


def test_callback_without_login_cookie_is_rejected() -> None:
    response = browser().get("/api/auth/callback", params={"code": "ana", "state": "x"})

    assert response.headers["location"] == f"{ORIGIN}/entrar?erro=falha"


def test_github_failure_returns_to_login() -> None:
    assert sign_in(browser(), "codigo-invalido") == f"{ORIGIN}/entrar?erro=falha"


def test_each_user_sees_only_their_own_session() -> None:
    ana, bia = browser(), browser()
    sign_in(ana, "ana")
    sign_in(bia, "bia")

    assert ana.get("/api/me").json()["github_login"] == "ana"
    assert bia.get("/api/me").json()["github_login"] == "bia"

    assert ana.post("/api/auth/logout", headers={"Origin": ORIGIN}).status_code == 204
    assert ana.get("/api/me").status_code == 401
    assert bia.get("/api/me").status_code == 200


def test_logout_invalidates_the_token_on_the_server() -> None:
    client = browser()
    sign_in(client, "ana")
    token = client.cookies["session"]
    client.post("/api/auth/logout", headers={"Origin": ORIGIN})

    client.cookies.set("session", token)

    assert client.get("/api/me").status_code == 401


@pytest.mark.parametrize("headers", [{}, {"Origin": "https://outro.example"}])
def test_changes_from_another_origin_are_refused(headers: dict[str, str]) -> None:
    client = browser()
    sign_in(client, "ana")

    response = client.post("/api/auth/logout", headers=headers)

    assert response.status_code == 403
    assert response.json()["error"]["code"] == "invalid_origin"
    assert client.get("/api/me").status_code == 200


@pytest.mark.parametrize(
    ("column", "age"),
    [("last_used_at", timedelta(days=8)), ("expires_at", timedelta(seconds=1))],
)
def test_expired_session_is_refused(column: str, age: timedelta) -> None:
    client = browser()
    sign_in(client, "ana")
    with get_engine().begin() as connection:
        connection.execute(update(UserSession).values({column: func.now() - age}))

    assert client.get("/api/me").status_code == 401


def test_removed_from_allow_list_loses_access(monkeypatch: pytest.MonkeyPatch) -> None:
    client = browser()
    sign_in(client, "ana")
    monkeypatch.setenv("ALLOWED_GITHUB_IDS", "2")
    get_settings.cache_clear()
    try:
        assert client.get("/api/me").status_code == 401
    finally:
        monkeypatch.undo()
        get_settings.cache_clear()
