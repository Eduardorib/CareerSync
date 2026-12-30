from collections.abc import Awaitable, Callable

from fastapi import FastAPI, Request, Response

from app.applications.router import router as applications_router
from app.auth.router import router as auth_router
from app.core.config import get_settings
from app.core.errors import error_response, install_error_handlers

app = FastAPI(title="CareerSync", docs_url=None, redoc_url=None, openapi_url=None)
install_error_handlers(app)
app.include_router(auth_router)
app.include_router(applications_router)


@app.middleware("http")
async def require_own_origin(
    request: Request, call_next: Callable[[Request], Awaitable[Response]]
) -> Response:
    """Proteção contra CSRF: pedidos que alteram dados precisam vir do próprio site."""
    if request.method not in ("GET", "HEAD", "OPTIONS"):
        if request.headers.get("origin") != get_settings().app_origin:
            return error_response(403, "invalid_origin", "Origem não permitida.")
    return await call_next(request)


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
