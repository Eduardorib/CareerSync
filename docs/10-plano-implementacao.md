# CareerSync — Plano de implementação

**Status:** aprovado no bloco 3 (D41); I1 concluído e aprovado (D44); I2 em andamento: banco, login e telas prontos localmente; login com o GitHub real testado pelo autor; `vercel.json` criado, ainda não testado na Vercel; contas (Vercel, Neon), app OAuth de produção, variáveis, segredos do GitHub e regra de limite de login (D53) criados pelo autor, em `career-sync-ashy-three.vercel.app`; workflow de deploy criado; falta o primeiro deploy, com o merge na `main`, e conferir a versão publicada. Base: [requisitos](02-requisitos.md), [arquitetura](06-arquitetura.md) e [engenharia](09-engenharia.md).

As datas são metas, supondo que a semana começou em 2026-12-28 (D04, D17) e termina em 2027-01-03.

## Antes de começar (só o autor pode fazer)

- Criar o repositório público no GitHub.
- Criar as contas na Vercel, no Neon e no Cloudflare R2.
- Criar dois apps OAuth no GitHub (desenvolvimento e produção) e anotar o seu ID numérico.
- Ter um gerenciador de senhas para os segredos e a chave do backup.

## Incrementos

| # | Meta | Entrega | Concluído quando |
|---|---|---|---|
| I1 Fundação | 29/12 | Estrutura do repositório, licença MIT, Docker Compose, FastAPI com `/api/health`, SPA vazia, CI | Roda localmente e o pipeline passa |
| I2 Publicação e login | 30/12 | Deploy na Vercel com Neon, migrações, login com GitHub, sessão | Só o autor entra na versão publicada |
| I3 Candidaturas | 31/12 | Criar, ver, editar e excluir; isolamento; sugestões de origem | RF02 e RF03 aceitos; teste com dois usuários passa |
| I4 Kanban | 01/01 | Colunas, movimentação, motivo de encerramento, histórico | RF04 e RF05 aceitos |
| I5 Anotações e limpeza | 02/01 | Anotações; rota e cron de limpeza | RF06 aceito; limpeza testada |
| I6 Operação | 02/01 | Backup cifrado no R2, restauração, limite de login, README | Restauração feita em banco vazio; README seguido em clone limpo |
| I7 Currículo (condicional) | 03/01 | Upload, download e remoção de PDF, incluídos no backup | RF07 aceito e restauração repetida |

```mermaid
flowchart LR
    I1 --> I2 --> I3 --> I4 --> I5 --> I6 -.->|se houver tempo| I7
```

## Regras de trabalho

- Um incremento por vez, com sua aprovação antes do seguinte.
- Cada incremento termina testado e, a partir do I2, publicado.
- Decisões novas entram no [registro](00-registro.md) e, se forem de arquitetura, em um ADR.

## Antes de inserir dados reais

1. Restaurar um backup com sucesso.
2. Confirmar RNF01 e RNF02 na versão publicada.

## Se atrasar

Corta-se primeiro o I7; depois, a edição de anotações. Login, isolamento, HTTPS e backup não são cortados.
