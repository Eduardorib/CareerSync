---
name: implement-endpoint
description: Implementa ou modifica endpoints FastAPI do CareerSync,
  respeitando os contratos da API, regras de negócio,
  autorização e testes de isolamento entre usuários.
---

# Implementação de endpoint

Endpoint solicitado: $ARGUMENTS

## Contexto obrigatório

Antes de implementar, consulte:

- `docs/02-requisitos.md`
- `docs/04-dominio.md`
- `docs/05-seguranca-privacidade.md`
- `docs/07-modelo-dados.md`
- `docs/08-api.md`
- `docs/10-plano-implementacao.md`
- `docs/adr/0001-monolito-modular.md`
- `docs/adr/0008-isolamento-na-aplicacao.md`

Leia apenas as seções relacionadas à tarefa.
Se o endpoint não estiver em `docs/08-api.md`, pare e pergunte.

## Procedimento

1. Identifique o requisito funcional relacionado.
2. Consulte o contrato do endpoint.
3. Identifique o módulo responsável.
4. Analise a implementação existente.
5. Apresente um plano de implementação.
6. Aguarde a aprovação do usuário.
7. Implemente os schemas, serviços e rotas necessários.
8. Aplique as validações e regras de negócio.
9. Implemente os testes.
10. Execute as verificações disponíveis.

## Pontos específicos de endpoint

Além da seção "Segurança" do CLAUDE.md:

- Métodos que alteram dados conferem o cabeçalho `Origin`.
- Recurso na lixeira responde como inexistente.
- Recurso filho é acessado pela candidatura já filtrada pelo dono.
- `GET /api/internal/cleanup` exige o segredo do cron, não a sessão.
- Mudança de etapa e registro no histórico vão na mesma transação.

Para escrever os testes, siga a skill `make-tests`.

## Critérios de conclusão

- Método, caminho, corpo, status e formato de erro iguais aos de
  `docs/08-api.md`.
- Cada critério de aceite do RF tem um teste que passa.
- Testes de erro (401, 404, 422 e outros do contrato) passam.
- Em rota com dados de usuário, o teste com dois usuários passa.
- Ruff e mypy executados sem erros. O que não pôde ser executado é
  informado, e o endpoint não é dado como concluído.

## Resposta final

Apresente:

- Arquivos modificados.
- Decisões tomadas.
- Testes executados.
- Riscos identificados.
- Pendências.
