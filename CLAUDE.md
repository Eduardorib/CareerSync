# CLAUDE.md — CareerSync

Guia para sessões de desenvolvimento. Os detalhes estão em `docs/`: **leia sob demanda** o que a tarefa pedir, antes de escrever código.

## Visão geral

Aplicação web para acompanhar candidaturas de várias plataformas de emprego em um só lugar. Em português, para o Brasil, gratuita e de código aberto (MIT). Projeto de portfólio, inicialmente usado só pelo autor, mas modelado como multiusuário.

Status e próximo incremento: `docs/10-plano-implementacao.md`.

## Stack aprovada

- **Backend:** Python, FastAPI, SQLAlchemy (síncrono), Alembic, PostgreSQL; dependências com `uv`.
- **Frontend:** React, TypeScript, Vite (SPA), React Router, TanStack Query, dnd-kit, Tailwind CSS com shadcn/ui.
- **Produção:** Vercel Hobby (SPA e API, `gru1`), Neon, Vercel Blob privado, cron da Vercel, backup no Cloudflare R2.
- **Local e CI:** PostgreSQL em Docker (local) ou temporário (CI); arquivos em disco.
- **CI/CD:** GitHub Actions.

## Princípios e restrições de arquitetura

- Monólito modular (`auth`, `applications`, `resumes`, `core`). Um módulo usa outro pelos serviços, nunca pelas tabelas. Sem microsserviços.
- Interfaces só onde há mais de uma implementação (armazenamento de arquivos; provedor de IA no futuro).
- A API roda como função serverless: sem estado em memória ou disco entre requisições; conexão pelo _pooler_ do Neon; sem contêiner em produção.
- SPA e API na mesma origem, API em `/api`.
- O essencial funciona sem IA. IA está fora do MVP e usará a conta do próprio usuário.
- A solução mais simples que atenda ao requisito. Nada além do escopo do incremento.

## Documentos

| Caminho                            | Finalidade                                                                       |
| ---------------------------------- | -------------------------------------------------------------------------------- |
| `docs/00-registro.md`              | Decisões (D), questões abertas (Q)                                               |
| `docs/01-visao-produto.md`         | Problema, público, objetivos, fora do escopo                                     |
| `docs/02-requisitos.md`            | RF e RNF com critérios de aceite                                                 |
| `docs/03-mvp-roadmap.md`           | O que é MVP, depois ou talvez                                                    |
| `docs/04-dominio.md`               | Glossário, etapas, regras de negócio, fluxos                                     |
| `docs/05-seguranca-privacidade.md` | Dados, sessão, retenção, ameaças, LGPD                                           |
| `docs/06-arquitetura.md`           | Visão geral, módulos, índice dos ADRs                                            |
| `docs/07-modelo-dados.md`          | Tabelas, valores, integridade                                                    |
| `docs/08-api.md`                   | Convenções, erros, endpoints, contratos                                          |
| `docs/09-engenharia.md`            | Repositório, testes, CI/CD, ambientes, backup, custos, itens a verificar         |
| `docs/10-plano-implementacao.md`   | Backlog em incrementos (I1–I7) e critérios de conclusão                          |
| `docs/11-design.md` | Telas, navegação, comportamentos e estilo |
| `docs/adr/`                        | Justificativas; respeite o **Status** (0005 e 0007 foram substituídos pelo 0009) |

## Consulta de documentação e contexto

Antes de implementar qualquer tarefa:

1. Consulte o incremento atual em `docs/10-plano-implementacao.md`.
2. Leia os requisitos relacionados em `docs/02-requisitos.md`.
3. Identifique a natureza da tarefa e consulte os documentos
   correspondentes na tabela abaixo.
4. Analise os arquivos de código e testes afetados, caso existam.
5. Verifique se a implementação respeita as regras de negócio,
   os contratos e as decisões arquiteturais aprovadas.

Carregue somente a documentação relevante para a tarefa atual.
Não leia todos os documentos indiscriminadamente.

Os números abaixo correspondem aos prefixos dos arquivos
listados na seção "Documentos".

| Tarefa                           | Consultar                                             |
| -------------------------------- | ----------------------------------------------------- |
| Regra de negócio, etapas, Kanban | `04`, `07`, `08`                                      |
| Endpoint                         | `08`, `07`, `05`, ADR 0008                            |
| Banco ou migração                | `07`, `04`, `09` (CI/CD)                              |
| Login e sessão                   | `05`, `08`, ADR 0004                                  |
| Frontend                         | `11`, `02`, `08`, `04`, ADR 0003                            |
| Currículos                       | `02` (RF07), `05`, `07`, ADR 0009, `09` (a verificar) |
| Deploy, CI, backup, cron         | `09`, `05`, ADR 0009                                  |
| Escopo ou funcionalidade nova    | `03`, `01`, `00`                                      |
| IA (fase futura)                 | ADR 0006, `05`                                        |

Uma tarefa pode pertencer a mais de uma categoria.
Nesse caso, consulte os documentos relevantes de todas
as categorias aplicáveis.

Ao consultar um ADR, verifique seu status e se ele foi
substituído por uma decisão posterior.

Se o contexto necessário não estiver documentado,
não presuma novas regras de negócio ou decisões arquiteturais.
Solicite esclarecimento antes de prosseguir.

Não dependa exclusivamente do histórico de conversas
anteriores. Utilize a documentação versionada como
fonte de contexto persistente.

## Convenções

- Estrutura do repositório: seção "Repositório" de `09`.
- Interface em português. Tabelas, campos e valores armazenados em inglês, como em `07`.
- IDs UUID; datas e horas em UTC.
- Contratos, formato de erro e limites seguem `08`. Mudou o contrato ou o esquema, atualize `08` ou `07` no mesmo trabalho.
- Migrações via Alembic, compatíveis com a versão anterior.
- Estilo e tipos: Ruff, mypy, ESLint, `tsc`.
- Commits no padrão Conventional Commits, em inglês. Depois do commit inicial, um branch e um PR por incremento.
- Versões: Python 3.13, Node 24 (CI), TypeScript 6.0 (limite do `typescript-eslint`), PostgreSQL 17 local.

### Comandos

Atalhos no `Makefile` (`make help`); `make check` roda as verificações do CI, exceto o Gitleaks.

| Ação | Comando |
|---|---|
| Banco (requer `.env`) | `docker compose up -d --wait` |
| Backend: instalar e rodar | em `backend/`: `uv sync` e `uv run uvicorn app.main:app --reload` |
| Backend: verificar e testar | em `backend/`: `uv run ruff check . && uv run ruff format --check . && uv run mypy && uv run pytest` |
| Frontend: instalar e rodar | em `frontend/`: `npm install` e `npm run dev` |
| Frontend: verificar e testar | em `frontend/`: `npm run lint && npm test && npm run build` |

## Processo incremental

1. Trabalhe em um incremento de `10` por vez, dividindo-o
   em tarefas menores e verificáveis. Confirme o objetivo,
   as dependências e os critérios de conclusão antes
   de iniciar a implementação.
2. Se houver ambiguidade, pergunte. Para decisão nova, apresente alternativas, trade-offs e recomendação, e espere a aprovação. O autor participa das decisões arquiteturais.
3. Implemente com testes e valide.
4. Relate o que foi feito, o que foi verificado e o que ficou pendente.
5. **Espere a aprovação antes do próximo incremento.** Cada um termina testado e, a partir do I2, publicado.

Contas, apps OAuth e segredos são criados pelo autor (ver "Antes de começar" em `10`). Se houver atraso, siga a ordem de corte de `10`.

## Testes e validação

- Backend: pytest contra PostgreSQL real; prioridade para regras de etapa, lixeira e isolamento.
- **Toda rota com dados de usuário tem teste com dois usuários** (RNF01).
- Frontend: Vitest (formulários e Kanban). Teste de ponta a ponta fica para depois da primeira semana.
- Concluído = critérios de aceite de `02` atendidos e verificações passando. Não declare verificado o que não foi executado.

## Segurança

- **Toda consulta filtra pelo dono.** Recurso alheio ou na lixeira responde 404.
- Repositório público: nenhum segredo no código; só `.env.example` sem valores.
- Não registre em logs o conteúdo de candidaturas, anotações ou currículos.
- Texto do usuário é exibido como texto, nunca como HTML; links só `http`/`https`.
- Login, sessão, cabeçalho `Origin`, exclusão e upload: siga `05` e `08`.
- Publicações de prévia não recebem segredos nem o banco de produção.
- Antes de dados reais: a lista "Antes de inserir dados reais" de `10`.

## Custos

- Orçamento mensal **US$ 0**. Não assine plano pago nem adicione serviço sem decisão registrada.
- O desenvolvedor não paga tokens de IA de usuários.
- O plano Hobby é só para uso não comercial. Limites e riscos em `09`; cotas e preços podem ter mudado, confira na fonte.

## Conflitos entre código, documentação e novos requisitos

A documentação aprovada é a fonte de verdade para requisitos e arquitetura. `00` registra o que está decidido; uma decisão posterior que substitui outra prevalece.

| Situação                          | Ação                                                                                                                 |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Código diverge do documento       | Trate como defeito do código. Se o documento parecer errado ou inviável, pare e pergunte antes de mudar qualquer um. |
| Documentos divergem entre si      | Aponte os trechos, confira `00` e pergunte se ele não resolver.                                                      |
| Novo pedido contradiz uma decisão | Diga qual (ID ou ADR) e o impacto; após a confirmação, registre antes de implementar.                                |
| Lacuna na documentação            | Não invente: pergunte e registre a resposta.                                                                         |

Registro de mudanças: nova linha D em `00` (sem apagar a antiga); decisão de arquitetura também ganha um ADR, marcando o anterior como substituído; atualize os documentos afetados.

## Controle de contexto entre sessões

Ao iniciar uma nova sessão de desenvolvimento:

- Identifique o incremento atual em `docs/10-plano-implementacao.md`.
- Verifique o estado atual do código e do Git.
- Identifique tarefas concluídas e pendentes.
- Consulte os requisitos e documentos relevantes antes de implementar.

Ao finalizar um incremento:

- Atualize seu status em `docs/10-plano-implementacao.md`.
- Registre decisões novas em `docs/00-registro.md`.
- Atualize os documentos afetados.
- Registre pendências relevantes para a próxima sessão.
