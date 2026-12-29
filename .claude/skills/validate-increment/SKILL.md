---
name: validate-increment
description: Verifica se um incremento do plano do CareerSync (I1 a I7)
  atende aos critérios de conclusão, com evidências, antes de o autor
  aprovar o próximo.
disable-model-invocation: true
---

# Validação de incremento

Incremento: $ARGUMENTS (sem argumento, o incremento atual).

## Contexto

- `docs/10-plano-implementacao.md`: entrega e "Concluído quando".
- `docs/02-requisitos.md`: critérios de aceite citados e RNF aplicáveis.
- `docs/09-engenharia.md`: CI/CD, ambientes e itens a verificar.

## Procedimento

1. Monte a lista de critérios: entrega, "Concluído quando", RF e RNF.
2. Execute as verificações registradas em "Convenções" do CLAUDE.md
   (testes, estilo, tipos). Sem comando registrado, marque como não
   executado.
3. Para cada critério, registre a evidência: comando e resultado,
   arquivo e linha, ou passo manual que o autor precisa fazer.
4. Confira se `docs/07-modelo-dados.md` e `docs/08-api.md` refletem o
   que foi construído.
5. Se o incremento tocar dados de usuário, login ou upload, execute a
   skill `review-security`.

## Relatório

| Critério | Situação | Evidência |
|---|---|---|

Situações: **atendido**, **não atendido** ou **não verificado**.

Veredito: **concluído** somente se todos estiverem atendidos. Liste o
que falta e as divergências entre código e documentos.

## Restrições

- Não corrija código nem testes; relate e aguarde.
- Não publique nem faça deploy.
- Só atualize o status em `docs/10-plano-implementacao.md` depois que o
  autor aprovar o relatório.
