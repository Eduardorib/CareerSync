---
name: plan-task
description: Analisa e planeja uma tarefa de desenvolvimento
  do CareerSync antes de qualquer implementação.
disable-model-invocation: true
---

# Planejamento de tarefa

Tarefa solicitada: $ARGUMENTS

## Procedimento

Se nenhuma tarefa for informada, proponha a próxima do incremento
atual e peça confirmação.

1. Em `docs/10-plano-implementacao.md`, localize o incremento, suas
   dependências e o critério de conclusão.
2. Em `docs/02-requisitos.md`, identifique os RF e RNF afetados.
3. Consulte os demais documentos conforme a tabela por tarefa do
   CLAUDE.md, e `docs/00-registro.md` para questões abertas.
4. Analise o código e os testes existentes. Se ainda não houver, diga.
5. Identifique dependências, ambiguidades e riscos.
6. Divida a tarefa em passos pequenos, cada um com sua verificação.
7. Apresente alternativas quando existirem
   decisões arquiteturais relevantes.

## Formato da resposta

### Objetivo

### Requisitos relacionados

### Estado atual e contexto

### Estratégia de implementação

### Arquivos que serão modificados

### Decisões técnicas e trade-offs

### Cenários de teste

### Critérios de conclusão

## O plano está pronto quando

- Cada RF ou RNF afetado aparece com o critério de aceite e um cenário
  de teste.
- Cada passo lista os arquivos e como será verificado.
- Toda ambiguidade virou pergunta, sem suposição implícita.

## Restrições

- Não implemente código.
- Não altere arquivos do projeto.
- Não instale dependências.
- Não avance para outra tarefa.
- Aguarde a aprovação do usuário.
