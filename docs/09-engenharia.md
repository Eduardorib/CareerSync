# CareerSync — Engenharia e operação

**Status:** hospedagem aprovada ([ADR 0009](adr/0009-vercel-neon.md)), assim como licença MIT, custo zero e domínio gratuito. O restante foi aprovado no bloco 3 (D41).

Contexto informado: projeto de portfólio, com poucos usuários.

## Hospedagem: Vercel Hobby + Neon Free

```mermaid
flowchart LR
    U[Navegador] -->|HTTPS| V["Vercel (gru1): SPA e API"]
    V --> N[(Neon, São Paulo)]
    V --> B[(Vercel Blob privado)]
    C[Cron diário da Vercel] --> V
    G[GitHub Actions] -->|testa, migra e publica| V
    G -->|backup cifrado| R[(Cloudflare R2)]
    N -.->|cópia| G
    B -.->|cópia| G
```

## Mudanças em relação ao aprovado

Aprovadas e já refletidas nos documentos 02, 05, 06 e nos ADRs.

| Antes | Passa a ser | Motivo |
|---|---|---|
| Contêiner Docker em produção | Funções da Vercel; Docker apenas no desenvolvimento local | A Vercel publica a partir do código |
| Currículos no disco (ADR 0005) | Vercel Blob privado | Não há disco persistente a usar |
| PDF até 5 MB | Até 4 MB | Limite de 4,5 MB por requisição |
| Comando agendado (ADR 0007) | Rota de limpeza protegida por segredo, chamada pelo cron | Não há servidor para executar comandos |
| Limite de login em memória ou no proxy | Regra de limite no firewall da Vercel, criada no painel (D53) | Funções não compartilham memória |

## Repositório

Um só repositório público, licença MIT: `backend/`, `frontend/`, `docs/`, `.github/`, `docker-compose.yml`, `.env.example`, `README.md`.

## Testes e qualidade

| Camada | Ferramentas | Foco |
|---|---|---|
| Backend | pytest com PostgreSQL real | Regras de etapa, isolamento com dois usuários, lixeira |
| Frontend | Vitest | Formulários e movimentação no Kanban |
| Estático | Ruff, mypy, ESLint, `tsc` | Estilo e tipos |
| Segurança | Gitleaks, Dependabot | Segredos e dependências |

Dependências do Python com `uv`. Teste de ponta a ponta fica para depois da primeira semana.

## CI/CD

Em cada pull request: verificações e testes. Na `main`, após passarem: migração com Alembic e publicação pela Vercel CLI. A publicação automática da Vercel pelo Git fica desligada, para os testes serem obrigatórios. Migrações devem ser compatíveis com a versão anterior.

## Ambientes

| Ambiente | Banco | Login |
|---|---|---|
| Local | PostgreSQL 18 no Docker | App OAuth de desenvolvimento |
| CI | PostgreSQL temporário | Simulado nos testes |
| Produção | Neon | App OAuth de produção |

Localmente e no CI, os currículos usam armazenamento em disco; em produção, o Vercel Blob. Os dois ficam atrás da mesma interface.

Sem ambiente de homologação no início. Publicações de prévia não recebem segredos nem o banco de produção.

## Backup e restauração

- Diário, por GitHub Actions: `pg_dump` e cópia dos PDFs, cifrados antes do envio ao R2; retenção de 30 dias.
- A chave de decifração fica fora do GitHub e do R2, em um gerenciador de senhas.
- Os arquivos não são guardados como artefatos do repositório público.
- Antes dos dados reais, restaurar uma cópia em um banco vazio; depois, rodar a limpeza.

## Observabilidade

Rota `/api/health` e logs da Vercel, sem dados pessoais. No Hobby os logs duram 1 hora, o que limita a investigação de erros.

## Custos

Orçamento mensal: **US$ 0**, com endereço `vercel.app`. Ao atingir um limite, o serviço para em vez de cobrar; não assinar plano pago sem nova decisão.

## Riscos

| Risco | O que fazer |
|---|---|
| Os termos do Hobby lidos permitem usar o conteúdo para treinar IA | Uso desativado nas configurações do time (D54); rever antes de abrir a outros |
| Hobby é só para uso pessoal ou não comercial | Rever a hospedagem se houver cobrança |
| Projeto pode ser pausado ou o Blob bloqueado por 30 dias ao passar do limite | Backup fora da Vercel; aplicação sem dependência forte do provedor |
| Cron roda em algum momento dentro da hora marcada | Limpeza idempotente |

## Conferido no primeiro deploy (2026-12-30)

- `regions` vale para os *Services*: a função do backend está em `gru1`, no plano Hobby.
- `/entrar` abre direto pelo endereço.
- `vercel build` e `vercel deploy --prebuilt` funcionam com *Services* e `app.main:app`. O Python do `.python-version` precisa estar instalado antes do build; sem isso, a função sobe com outra versão e responde 500.
- O frontend é construído no GitHub Actions com o Node 24 (`.nvmrc`); o *Framework Preset* do projeto é *Services*.
- O limite de login do firewall (D53) responde 429.

## A verificar

- Como o cron da Vercel se autentica na rota de limpeza.
- Acesso ao Vercel Blob a partir do Python, antes de começar o RF07.
- Se o GitHub desativa o agendamento do backup em repositório sem atividade.
- Se o R2 e o Neon pedem cartão no cadastro (a página do Neon diz que não).
- Cotas do Neon no momento do cadastro: 1 GB por projeto e 100 CU-horas por mês na consulta.

## Fontes, consultadas em 2026-12-28

- [Vercel Hobby](https://vercel.com/docs/plans/hobby), [limites das funções](https://vercel.com/docs/functions/limitations), [cron](https://vercel.com/docs/cron-jobs/usage-and-pricing), [regiões](https://vercel.com/docs/regions), [termos](https://vercel.com/legal/terms)
- [Neon: preços](https://neon.com/pricing) e [regiões](https://neon.com/docs/introduction/regions)
- [Cloudflare R2: preços](https://developers.cloudflare.com/r2/pricing/)
