# ADR 0006 — IA pela conta do usuário no OpenRouter

**Status:** Aceita (escolha do autor na 0.5); implementação em fase posterior

## Contexto

O desenvolvedor não paga tokens. A [documentação do OpenRouter](https://openrouter.ai/docs/guides/overview/auth/oauth), consultada em 2026-12-28, descreve um fluxo OAuth PKCE.

## Decisão

O usuário autoriza no OpenRouter e o CareerSync recebe uma chave dele, cobrada dos créditos dele. A chave é cifrada no servidor. Sugerir limite de gasto e validade.

## Alternativas

| Alternativa | Vantagem | Por que não |
|---|---|---|
| OAuth e BYOK desde o início | Mais opções | Mais telas e testes |
| Decidir depois | Nada a definir agora | Deixaria a extensão sem direção |

## Consequências

Segundo a documentação, a chave pode ser revogada pelo usuário e aceita limite e validade opcionais, que ele pode alterar. Nada é implementado no MVP.
