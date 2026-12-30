import base64
import hashlib
import secrets
import uuid
from typing import Annotated

from fastapi import APIRouter, Cookie, Depends, Response
from fastapi.responses import RedirectResponse
from pydantic import BaseModel

from app.auth import service
from app.auth.dependencies import SESSION_COOKIE, Config, CurrentUser, Db
from app.auth.github import GitHubClient, GitHubError, authorize_url, get_github

OAUTH_COOKIE = "oauth"
OAUTH_PATH = "/api/auth"

router = APIRouter(prefix="/api")


class Me(BaseModel):
    id: uuid.UUID
    github_login: str
    name: str | None


def _callback_url(origin: str) -> str:
    return f"{origin}/api/auth/callback"


def _redirect(url: str) -> RedirectResponse:
    response = RedirectResponse(url, status_code=303)
    response.delete_cookie(OAUTH_COOKIE, path=OAUTH_PATH)
    return response


@router.get("/auth/login")
def login(config: Config) -> RedirectResponse:
    state = secrets.token_urlsafe(32)
    verifier = secrets.token_urlsafe(64)
    digest = hashlib.sha256(verifier.encode()).digest()
    challenge = base64.urlsafe_b64encode(digest).rstrip(b"=").decode()
    url = authorize_url(config, _callback_url(config.app_origin), state, challenge)

    response = RedirectResponse(url, status_code=303)
    response.set_cookie(
        OAUTH_COOKIE,
        f"{state}.{verifier}",
        max_age=600,
        path=OAUTH_PATH,
        httponly=True,
        secure=True,
        samesite="lax",
    )
    return response


@router.get("/auth/callback")
def callback(
    db: Db,
    config: Config,
    github: Annotated[GitHubClient, Depends(get_github)],
    code: str = "",
    state: str = "",
    oauth: Annotated[str | None, Cookie()] = None,
) -> RedirectResponse:
    failure = _redirect(f"{config.app_origin}/entrar?erro=falha")
    expected_state, _, verifier = (oauth or "").partition(".")
    if not code or not expected_state or not verifier:
        return failure
    if not secrets.compare_digest(state.encode(), expected_state.encode()):
        return failure
    try:
        user = github.fetch_user(
            config, code, verifier, _callback_url(config.app_origin)
        )
    except GitHubError:
        return failure
    if user.id not in config.allowed_github_ids:
        return _redirect(f"{config.app_origin}/entrar?erro=nao_autorizado")

    token = service.sign_in(db, user)
    response = _redirect(f"{config.app_origin}/")
    response.set_cookie(
        SESSION_COOKIE,
        token,
        max_age=int(service.MAX_AGE.total_seconds()),
        httponly=True,
        secure=True,
        samesite="lax",
    )
    return response


@router.post("/auth/logout", status_code=204)
def logout(
    db: Db, response: Response, session: Annotated[str | None, Cookie()] = None
) -> None:
    if session:
        service.sign_out(db, session)
    response.delete_cookie(SESSION_COOKIE)


@router.get("/me", response_model=Me)
def me(user: CurrentUser) -> Me:
    return Me(id=user.id, github_login=user.github_login, name=user.name)
