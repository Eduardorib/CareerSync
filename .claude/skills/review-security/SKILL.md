---
name: review-security
description: Audita alterações no CareerSync para identificar
  vulnerabilidades, falhas de autorização, exposição de
  dados pessoais e conflitos com os requisitos de segurança.
---

# Revisão de segurança

Consulte:

- `docs/05-seguranca-privacidade.md`
- `docs/08-api.md`
- `docs/02-requisitos.md` (RNF01 e RNF02).
- `docs/adr/0004-sessao-no-servidor.md`,
  `docs/adr/0008-isolamento-na-aplicacao.md` e
  `docs/adr/0009-vercel-neon.md`, quando o tema aparecer.

## Escopo

Alvo: $ARGUMENTS

Sem alvo informado, revise as alterações atuais do Git. Se não houver
repositório Git ou alterações, pergunte quais arquivos revisar.

## Verificações

- Autenticação.
- Autorização.
- Isolamento entre usuários.
- Acesso indevido a recursos por ID.
- Exposição de segredos.
- SQL Injection.
- XSS.
- CSRF.
- Validação de entradas.
- Segurança de uploads.
- Exposição de informações em logs.
- Segredo da rota de limpeza e segredos em publicações de prévia.
- Lixeira: dados excluídos não aparecem em nenhuma rota.

Verifique se os testes cobrem acessos entre
dois usuários diferentes.

## Relatório

Classifique os problemas encontrados em:

- Crítico.
- Alto.
- Médio.
- Baixo.
- Informativo.

Para cada problema, apresente:

- Arquivo e linha.
- Descrição.
- Impacto.
- Evidência.
- Correção recomendada.

## A revisão está completa quando

- Cada item de "Verificações" está marcado como verificado, com achado
  ou não aplicável.
- Cada achado tem evidência; suspeitas não confirmadas são marcadas
  como tal.
- Os arquivos revisados estão listados.

Não altere o código nem os documentos. Proponha as correções e aguarde.
