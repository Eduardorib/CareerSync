import uuid
from datetime import date, datetime
from typing import Annotated, Self
from urllib.parse import urlsplit

from pydantic import (
    AfterValidator,
    BaseModel,
    BeforeValidator,
    ConfigDict,
    StringConstraints,
    model_validator,
)

from app.applications.models import ClosingReason, Stage


def _blank_to_none(value: object) -> object:
    return None if isinstance(value, str) and not value.strip() else value


def _web_link(value: str) -> str:
    parts = urlsplit(value)
    if parts.scheme not in ("http", "https") or not parts.netloc:
        raise ValueError("O link deve começar com http:// ou https://.")
    return value


def _text(limit: int) -> StringConstraints:
    return StringConstraints(strip_whitespace=True, min_length=1, max_length=limit)


Required = Annotated[str, _text(200)]
Optional = Annotated[Annotated[str, _text(200)] | None, BeforeValidator(_blank_to_none)]
Link = Annotated[
    Annotated[str, _text(2000), AfterValidator(_web_link)] | None,
    BeforeValidator(_blank_to_none),
]
Description = Annotated[
    Annotated[str, _text(50_000)] | None, BeforeValidator(_blank_to_none)
]


class _Input(BaseModel):
    # Campo desconhecido é erro: a etapa, por exemplo, não muda por edição.
    model_config = ConfigDict(extra="forbid")


class ApplicationCreate(_Input):
    company: Required
    role: Required
    source: Optional = None
    url: Link = None
    applied_on: date | None = None
    job_description: Description = None
    stage: Stage = Stage.APPLIED
    closing_reason: ClosingReason | None = None

    @model_validator(mode="after")
    def reason_only_when_closed(self) -> Self:
        if (self.stage == Stage.CLOSED) != (self.closing_reason is not None):
            raise ValueError("Motivo de encerramento só, e sempre, em Encerrada.")
        return self


class ApplicationUpdate(_Input):
    """Só os campos enviados mudam; empresa e cargo não aceitam nulo."""

    company: Required = ""
    role: Required = ""
    source: Optional = None
    url: Link = None
    applied_on: date | None = None
    job_description: Description = None


class ApplicationSummary(BaseModel):
    """Item do quadro: sem a descrição da vaga."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    company: str
    role: str
    source: str | None
    url: str | None
    applied_on: date | None
    stage: Stage
    closing_reason: ClosingReason | None
    stage_changed_at: datetime
    created_at: datetime
    updated_at: datetime


class ApplicationDetail(ApplicationSummary):
    job_description: str | None
