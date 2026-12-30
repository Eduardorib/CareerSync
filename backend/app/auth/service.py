import hashlib
import secrets
from datetime import UTC, datetime, timedelta

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.auth.github import GitHubUser
from app.auth.models import User, UserSession

IDLE_LIMIT = timedelta(days=7)
MAX_AGE = timedelta(days=30)
# Evita uma escrita no banco a cada requisição.
TOUCH_INTERVAL = timedelta(hours=1)


def _hash(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def sign_in(db: Session, github_user: GitHubUser) -> str:
    """Cria ou atualiza o usuário, abre uma sessão e devolve o token do cookie."""
    now = datetime.now(UTC)
    user = db.scalar(select(User).where(User.github_id == github_user.id))
    if user is None:
        user = User(github_id=github_user.id, created_at=now)
        db.add(user)
    user.github_login = github_user.login
    user.name = github_user.name
    db.flush()

    token = secrets.token_urlsafe(32)
    db.add(
        UserSession(
            user_id=user.id,
            token_hash=_hash(token),
            created_at=now,
            last_used_at=now,
            expires_at=now + MAX_AGE,
        )
    )
    db.commit()
    return token


def user_for_token(db: Session, token: str) -> User | None:
    now = datetime.now(UTC)
    row = db.execute(
        select(UserSession, User)
        .join(User, User.id == UserSession.user_id)
        .where(
            UserSession.token_hash == _hash(token),
            UserSession.expires_at > now,
            UserSession.last_used_at > now - IDLE_LIMIT,
        )
    ).first()
    if row is None:
        return None
    session, user = row
    if now - session.last_used_at > TOUCH_INTERVAL:
        session.last_used_at = now
        db.commit()
    return user


def sign_out(db: Session, token: str) -> None:
    db.execute(delete(UserSession).where(UserSession.token_hash == _hash(token)))
    db.commit()
