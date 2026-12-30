from typing import Annotated

from fastapi import Cookie, Depends
from sqlalchemy.orm import Session

from app.auth import service
from app.auth.models import User
from app.core.config import Settings, get_settings
from app.core.db import get_db
from app.core.errors import ApiError

SESSION_COOKIE = "session"

Db = Annotated[Session, Depends(get_db)]
Config = Annotated[Settings, Depends(get_settings)]


def current_user(
    db: Db, config: Config, session: Annotated[str | None, Cookie()] = None
) -> User:
    user = service.user_for_token(db, session) if session else None
    # Quem sai da lista de autorizados perde o acesso, mesmo com sessão aberta.
    if user is None or user.github_id not in config.allowed_github_ids:
        raise ApiError(401, "not_authenticated", "Entre para continuar.")
    return user


CurrentUser = Annotated[User, Depends(current_user)]
