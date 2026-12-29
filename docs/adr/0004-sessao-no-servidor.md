# ADR 0004 — Sessão no servidor

**Status:** Aceita (escolha do autor na 0.5)

## Contexto

Login com GitHub e necessidade de revogar o acesso.

## Decisão

Identificador aleatório em cookie `HttpOnly`, `Secure`, `SameSite=Lax`; sessão no PostgreSQL.

## Alternativas

| Alternativa | Vantagem | Por que não |
|---|---|---|
| JWT | Sem consulta ao banco por requisição | Revogação exige lista de bloqueio |

## Consequências

Uma consulta por requisição e limpeza das sessões expiradas.
