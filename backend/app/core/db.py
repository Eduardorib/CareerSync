from collections.abc import Iterator
from functools import lru_cache

from sqlalchemy import Engine, MetaData, create_engine
from sqlalchemy.orm import DeclarativeBase, Session

from app.core.config import get_settings


class Base(DeclarativeBase):
    metadata = MetaData(
        naming_convention={
            "pk": "pk_%(table_name)s",
            "uq": "uq_%(table_name)s_%(column_0_name)s",
            "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
            "ix": "ix_%(table_name)s_%(column_0_name)s",
            "ck": "ck_%(table_name)s_%(constraint_name)s",
        }
    )


@lru_cache
def get_engine() -> Engine:
    # Pool pequeno: cada função atende poucas requisições; o pooler do Neon faz o resto.
    return create_engine(
        get_settings().database_url,
        pool_pre_ping=True,
        pool_size=1,
        max_overflow=4,
        # O pooler do Neon opera em modo de transação.
        connect_args={"prepare_threshold": None},
    )


def get_db() -> Iterator[Session]:
    with Session(get_engine()) as session:
        yield session
