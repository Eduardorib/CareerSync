# ADR 0005 — Currículos no disco do servidor

**Status:** Substituída pelo [ADR 0009](0009-vercel-neon.md)

## Contexto

RF07 é condicional e guarda PDFs de até 5 MB.

## Decisão

Volume persistente, acessado por uma interface de armazenamento, com metadados no banco e inclusão no backup.

## Alternativas

| Alternativa | Vantagem | Por que não |
|---|---|---|
| No PostgreSQL | Um só backup | O banco e suas cópias crescem |
| Armazenamento de objetos | Escala melhor | Mais uma conta, custo e configuração |

## Consequências

A hospedagem precisa oferecer disco persistente. Banco e arquivos precisam de backup coerente.
