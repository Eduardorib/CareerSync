# ADR 0003 — SPA com Vite na mesma origem

**Status:** Aceita; a forma de servir foi ajustada pelo ADR 0009

## Contexto

Aplicação atrás de login, sem necessidade de indexação por buscadores.

## Decisão

SPA React gerada pelo Vite. A Vercel publica os arquivos e a API em `/api` no mesmo domínio ([ADR 0009](0009-vercel-neon.md)).

## Alternativas

| Alternativa | Vantagem | Por que não |
|---|---|---|
| Next.js | Renderização no servidor | Sem benefício para um app atrás de login com API em Python |
| Servidor web separado para os arquivos | Entrega estática mais eficiente | Mais uma peça para configurar agora |

## Consequências

Sem CORS e com cookie simples. Frontend e backend são publicados juntos.
