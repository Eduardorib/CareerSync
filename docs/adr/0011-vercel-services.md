# ADR 0011 — Layout na Vercel com Services

**Status:** Aceita; confirmada no primeiro deploy (2026-12-30)

## Contexto

O repositório tem `backend/` (FastAPI) e `frontend/` (SPA), servidos na mesma origem ([ADR 0009](0009-vercel-neon.md)).

## Decisão

Um projeto na Vercel com *Services*, um para cada pasta; `/api` vai para o backend. Só a `main` publica; não há prévias.

## Alternativas

| Alternativa | Vantagem | Por que não |
|---|---|---|
| Um app FastAPI servindo a SPA | Recurso estável | Pode exigir mover arquivos |

## Consequências

*Services* está em beta. Se não funcionar com a publicação pelo GitHub Actions, rever antes de mudar a estrutura.
