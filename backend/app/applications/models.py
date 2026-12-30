import uuid
from datetime import date, datetime
from enum import StrEnum

from sqlalchemy import CheckConstraint, Date, DateTime, ForeignKey, Index, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.db import Base


class Stage(StrEnum):
    INTEREST = "interest"
    APPLIED = "applied"
    SCREENING = "screening"
    INTERVIEW = "interview"
    TECHNICAL_TEST = "technical_test"
    OFFER = "offer"
    CLOSED = "closed"


class ClosingReason(StrEnum):
    HIRED = "hired"
    REJECTED = "rejected"
    WITHDRAWN = "withdrawn"
    NO_RESPONSE = "no_response"


def _one_of(column: str, values: type[StrEnum]) -> str:
    return f"{column} IN ({', '.join(f"'{v.value}'" for v in values)})"


def _checks() -> list[CheckConstraint]:
    return [
        CheckConstraint(_one_of("stage", Stage), name="stage"),
        CheckConstraint(
            _one_of("closing_reason", ClosingReason), name="closing_reason"
        ),
        CheckConstraint(
            "(stage = 'closed') = (closing_reason IS NOT NULL)", name="closed_reason"
        ),
    ]


class Application(Base):
    __tablename__ = "applications"
    __table_args__ = (
        *_checks(),
        Index("ix_applications_user_id", "user_id", "stage", "stage_changed_at"),
    )

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE")
    )
    company: Mapped[str] = mapped_column(Text)
    role: Mapped[str] = mapped_column(Text)
    source: Mapped[str | None] = mapped_column(Text)
    url: Mapped[str | None] = mapped_column(Text)
    applied_on: Mapped[date | None] = mapped_column(Date)
    job_description: Mapped[str | None] = mapped_column(Text)
    stage: Mapped[str] = mapped_column(Text)
    closing_reason: Mapped[str | None] = mapped_column(Text)
    stage_changed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))


class StageEvent(Base):
    __tablename__ = "stage_events"
    __table_args__ = tuple(_checks())

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    application_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("applications.id", ondelete="CASCADE"), index=True
    )
    stage: Mapped[str] = mapped_column(Text)
    closing_reason: Mapped[str | None] = mapped_column(Text)
    occurred_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
