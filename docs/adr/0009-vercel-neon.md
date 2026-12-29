# ADR 0009 — Hospedagem na Vercel com Neon

**Status:** Aceita (2026-12-28)

## Contexto

Projeto de portfólio, com poucos usuários, custo zero e prazo de uma semana. A VM gratuita da Oracle não foi criada por falta de capacidade.

## Decisão

SPA e API na Vercel Hobby (`gru1`), PostgreSQL no Neon Free (São Paulo), currículos no Vercel Blob privado e limpeza diária por uma rota protegida por segredo, chamada pelo cron.

## Alternativas

| Alternativa | Vantagem | Por que não |
|---|---|---|
| Oracle Free | Mantinha Docker e disco | Sem capacidade para `A1.Flex` no dia do teste |
| Render com Neon | Mantém o contêiner | Dorme sem uso, sem disco e sem região no Brasil |

## Consequências

- Docker só no desenvolvimento local; menos DevOps demonstrado.
- PDF de até 4 MB, pelo limite de 4,5 MB por requisição.
- Sem estado compartilhado em memória: o limite de login usa o firewall da Vercel ou o banco (a verificar).
- Conexões ao banco devem usar o *pooler* do Neon.
- O Hobby é só para uso não comercial; os termos sobre treinamento de IA precisam ser revistos antes dos dados reais.
