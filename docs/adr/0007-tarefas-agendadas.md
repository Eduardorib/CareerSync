# ADR 0007 — Tarefas periódicas sem fila

**Status:** Substituída pelo [ADR 0009](0009-vercel-neon.md)

## Contexto

A lixeira e as sessões expiradas precisam de limpeza.

## Decisão

Um comando da própria aplicação, idempotente, executado diariamente pelo agendador do ambiente.

## Alternativas

| Alternativa | Vantagem | Por que não |
|---|---|---|
| Celery ou similar com Redis | Filas e repetição de tarefas | Infraestrutura demais para uma limpeza diária |
| Agendador dentro da API | Nada externo | Duplica execuções com várias instâncias |

## Consequências

A hospedagem precisa permitir agendamento. Lembretes por e-mail podem exigir rever esta decisão.
