import uuid
from typing import Annotated

from fastapi import APIRouter, Depends

from app.applications import service
from app.applications.models import Application
from app.applications.schemas import (
    ApplicationCreate,
    ApplicationDetail,
    ApplicationSummary,
    ApplicationUpdate,
)
from app.auth.dependencies import CurrentUser, Db
from app.core.errors import ApiError

router = APIRouter(prefix="/api")


def owned_application(
    application_id: uuid.UUID, db: Db, user: CurrentUser
) -> Application:
    application = service.get_application(db, user.id, application_id)
    if application is None:
        raise ApiError(404, "not_found", "Candidatura não encontrada.")
    return application


Owned = Annotated[Application, Depends(owned_application)]


@router.get("/applications", response_model=list[ApplicationSummary])
def list_applications(db: Db, user: CurrentUser) -> list[Application]:
    return service.list_applications(db, user.id)


@router.post("/applications", response_model=ApplicationDetail, status_code=201)
def create(data: ApplicationCreate, db: Db, user: CurrentUser) -> Application:
    return service.create_application(db, user.id, data)


@router.get("/applications/{application_id}", response_model=ApplicationDetail)
def detail(application: Owned) -> Application:
    return application


@router.patch("/applications/{application_id}", response_model=ApplicationDetail)
def update(application: Owned, data: ApplicationUpdate, db: Db) -> Application:
    return service.update_application(db, application, data)


@router.delete("/applications/{application_id}", status_code=204)
def delete(application: Owned, db: Db) -> None:
    service.trash_application(db, application)


@router.get("/sources", response_model=list[str])
def sources(db: Db, user: CurrentUser) -> list[str]:
    return service.used_sources(db, user.id)
