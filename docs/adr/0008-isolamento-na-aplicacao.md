# ADR 0008 — Isolamento por filtro na aplicação

**Status:** Aceita (escolha do autor na 0.6)

## Contexto

Aplicação multiusuário (RNF01).

## Decisão

Toda consulta recebe o usuário da sessão. Registros filhos são acessados pela candidatura já filtrada. Testes com dois usuários cobrem cada rota.

## Alternativas

| Alternativa | Vantagem | Por que não |
|---|---|---|
| Filtro mais Row-Level Security | O banco também bloqueia | Configuração e testes extras na primeira semana |

## Consequências

Um filtro esquecido expõe dados. Reavaliar o RLS antes de abrir a outras pessoas.
