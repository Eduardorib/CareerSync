# ADR 0002 — Stack

**Status:** Aceita (aprovação do bloco 2)

## Contexto

A stack do texto inicial era preferência a confirmar.

## Decisão

Python, FastAPI, SQLAlchemy (modo síncrono), Alembic, PostgreSQL, React, TypeScript e Docker. No frontend: React Router, TanStack Query e dnd-kit.

Em produção não há contêiner; o Docker fica no desenvolvimento local ([ADR 0009](0009-vercel-neon.md)).

## Alternativas

| Alternativa | Vantagem | Por que não |
|---|---|---|
| SQLAlchemy assíncrono | Mais concorrência em espera de I/O | Mais complexidade sem necessidade no volume atual |
| SQLite | Menos operação | Diferente do alvo multiusuário de produção |
| Estado global com Redux | Ferramentas maduras | O estado é quase todo vindo do servidor |

## Consequências

Passar a assíncrono depois exige alterar o acesso a dados. As bibliotecas de frontend podem ser trocadas sem afetar o backend.
