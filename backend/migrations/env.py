import os

from alembic import context
from sqlalchemy import create_engine

import app.applications.models  # noqa: F401  (registra as tabelas)
import app.auth.models  # noqa: F401
from app.core.config import get_settings
from app.core.db import Base

# No Neon, as migrações usam a conexão direta, sem o pooler.
direct = os.environ.get("DATABASE_URL_DIRECT", "")
url = (
    direct.replace("postgresql://", "postgresql+psycopg://", 1)
    or get_settings().database_url
)

with create_engine(url).connect() as connection:
    context.configure(connection=connection, target_metadata=Base.metadata)
    with context.begin_transaction():
        context.run_migrations()
