---
name: make-tests
description: Escreve ou completa testes do CareerSync (pytest e Vitest) a
  partir dos critérios de aceite e das regras de negócio. Use ao criar ou
  alterar comportamento, ou quando pedirem testes.
---

# Criação de testes

Alvo: $ARGUMENTS

## Contexto

- `docs/02-requisitos.md`: critérios de aceite.
- `docs/04-dominio.md`: regras de etapa, histórico e exclusão.
- `docs/08-api.md`: contratos, status e limites.
- `docs/07-modelo-dados.md`: integridade.
- `docs/09-engenharia.md`: seção "Testes e qualidade".

## Procedimento

1. Derive os cenários dos documentos, não do comportamento atual do
   código.
2. Leia os testes existentes e reaproveite a estrutura deles.
3. Liste os cenários com a origem (RF, RNF ou regra): sucesso, erro,
   limites e, em dados de usuário, acesso por um segundo usuário.
4. Escreva os testes. Backend: PostgreSQL real, sem SQLite; login do
   GitHub simulado. Frontend: Vitest.
5. Execute e relate o resultado.

## Restrições

- Altere apenas arquivos de teste e apoio aos testes (fixtures).
- Se um teste falhar por defeito no código, mantenha o teste, relate a
  falha e não corrija sem pedido.
- Não enfraqueça nem pule testes para passar.
- Ferramenta nova (por exemplo, teste de ponta a ponta) exige aprovação.

## Critérios de conclusão

- Cada cenário listado tem um teste, ou o motivo de não ter.
- Os testes foram executados; falhas estão relatadas com a causa.
- Nenhum arquivo da aplicação foi alterado.
