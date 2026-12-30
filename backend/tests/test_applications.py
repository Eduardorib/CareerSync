from typing import Any

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.applications.models import Application, StageEvent
from app.core.db import get_engine
from tests.conftest import ORIGIN
from tests.test_auth import browser, sign_in

HEADERS = {"Origin": ORIGIN}
BASE = {"company": "Empresa X", "role": "Dev backend"}


def user(code: str) -> TestClient:
    client = browser()
    sign_in(client, code)
    client.headers.update(HEADERS)
    return client


def create(client: TestClient, **fields: Any) -> dict[str, Any]:
    response = client.post("/api/applications", json=BASE | fields)
    assert response.status_code == 201, response.text
    body: dict[str, Any] = response.json()
    return body


def test_only_company_and_role_are_required() -> None:
    ana = user("ana")

    created = create(ana, source="  ", url="")

    assert created["stage"] == "applied"
    assert created["source"] is None and created["url"] is None
    assert ana.get(f"/api/applications/{created['id']}").json() == created


def test_create_records_the_first_stage_event() -> None:
    created = create(user("ana"), stage="closed", closing_reason="rejected")

    with Session(get_engine()) as db:
        events = db.scalars(select(StageEvent)).all()
    assert [(e.stage, e.closing_reason) for e in events] == [("closed", "rejected")]
    assert str(events[0].application_id) == created["id"]


@pytest.mark.parametrize(
    "body",
    [
        {"role": "Dev"},
        BASE | {"company": "   "},
        BASE | {"role": "x" * 201},
        BASE | {"url": "javascript:alert(1)"},
        BASE | {"url": "ftp://exemplo.com"},
        BASE | {"job_description": "x" * 50_001},
        BASE | {"stage": "outra"},
        BASE | {"stage": "closed"},
        BASE | {"closing_reason": "hired"},
        BASE | {"user_id": "00000000-0000-0000-0000-000000000000"},
    ],
)
def test_invalid_data_is_refused(body: dict[str, str]) -> None:
    ana = user("ana")

    response = ana.post("/api/applications", json=body)

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "invalid_data"
    assert ana.get("/api/applications").json() == []


def test_edit_changes_only_the_sent_fields_and_keeps_the_order() -> None:
    ana = user("ana")
    first = create(ana, source="LinkedIn", job_description="Linha 1\nLinha 2")
    second = create(ana, company="Outra")

    response = ana.patch(
        f"/api/applications/{first['id']}", json={"role": "Dev pleno", "source": None}
    )

    edited = response.json()
    assert edited["role"] == "Dev pleno" and edited["source"] is None
    assert edited["job_description"] == "Linha 1\nLinha 2"
    assert edited["stage_changed_at"] == first["stage_changed_at"]
    listed = ana.get("/api/applications").json()
    assert [item["id"] for item in listed] == [second["id"], first["id"]]
    assert "job_description" not in listed[0]


@pytest.mark.parametrize(
    "body", [{"company": None}, {"role": ""}, {"stage": "offer"}, {"url": "x"}]
)
def test_invalid_edit_is_refused(body: dict[str, str | None]) -> None:
    ana = user("ana")
    created = create(ana)

    response = ana.patch(f"/api/applications/{created['id']}", json=body)

    assert response.status_code == 422
    assert ana.get(f"/api/applications/{created['id']}").json() == created


def test_delete_sends_to_trash() -> None:
    ana = user("ana")
    created = create(ana, source="Indeed")
    path = f"/api/applications/{created['id']}"

    assert ana.delete(path).status_code == 204

    assert ana.get(path).status_code == 404
    assert ana.patch(path, json={"role": "x"}).status_code == 404
    assert ana.delete(path).status_code == 404
    assert ana.get("/api/applications").json() == []
    assert ana.get("/api/sources").json() == []
    with Session(get_engine()) as db:
        assert db.scalars(select(Application)).one().deleted_at is not None
        assert db.scalars(select(StageEvent)).all()


def test_each_user_reaches_only_their_own_applications() -> None:
    ana, bia = user("ana"), user("bia")
    created = create(ana, source="LinkedIn")
    path = f"/api/applications/{created['id']}"

    assert bia.get("/api/applications").json() == []
    assert bia.get("/api/sources").json() == []
    assert bia.get(path).status_code == 404
    assert bia.patch(path, json={"role": "x"}).status_code == 404
    assert bia.delete(path).status_code == 404
    assert ana.get(path).json() == created


def test_sources_are_listed_once_and_sorted() -> None:
    ana = user("ana")
    for source in ["LinkedIn", "Gupy", "LinkedIn", None]:
        create(ana, source=source)

    assert ana.get("/api/sources").json() == ["Gupy", "LinkedIn"]


def test_without_session_nothing_is_returned() -> None:
    client = browser()

    assert client.get("/api/applications").status_code == 401
    assert client.get("/api/sources").status_code == 401
    assert (
        client.post("/api/applications", json=BASE, headers=HEADERS).status_code == 401
    )
