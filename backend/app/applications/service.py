import uuid
from datetime import UTC, datetime

from sqlalchemy import Select, select
from sqlalchemy.orm import Session, defer

from app.applications.models import Application, StageEvent
from app.applications.schemas import ApplicationCreate, ApplicationUpdate


def _owned(user_id: uuid.UUID) -> Select[Application]:
    """Base de toda consulta: só as do dono, fora da lixeira."""
    return select(Application).where(
        Application.user_id == user_id, Application.deleted_at.is_(None)
    )


def list_applications(db: Session, user_id: uuid.UUID) -> list[Application]:
    query = (
        _owned(user_id)
        .options(defer(Application.job_description))
        .order_by(Application.stage_changed_at.desc(), Application.id)
    )
    return list(db.scalars(query))


def get_application(
    db: Session, user_id: uuid.UUID, application_id: uuid.UUID
) -> Application | None:
    return db.scalar(_owned(user_id).where(Application.id == application_id))


def create_application(
    db: Session, user_id: uuid.UUID, data: ApplicationCreate
) -> Application:
    now = datetime.now(UTC)
    application = Application(
        id=uuid.uuid4(),
        user_id=user_id,
        stage_changed_at=now,
        created_at=now,
        updated_at=now,
        **data.model_dump(),
    )
    db.add(application)
    db.flush()
    # Todo cadastro gera o primeiro registro do histórico, na mesma transação.
    db.add(
        StageEvent(
            application_id=application.id,
            stage=application.stage,
            closing_reason=application.closing_reason,
            occurred_at=now,
        )
    )
    db.commit()
    return application


def update_application(
    db: Session, application: Application, data: ApplicationUpdate
) -> Application:
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(application, field, value)
    application.updated_at = datetime.now(UTC)
    db.commit()
    return application


def trash_application(db: Session, application: Application) -> None:
    application.deleted_at = datetime.now(UTC)
    db.commit()


def used_sources(db: Session, user_id: uuid.UUID) -> list[str]:
    query = (
        select(Application.source)
        .where(
            Application.user_id == user_id,
            Application.deleted_at.is_(None),
            Application.source.is_not(None),
        )
        .distinct()
        .order_by(Application.source)
    )
    return [source for source in db.scalars(query) if source is not None]
