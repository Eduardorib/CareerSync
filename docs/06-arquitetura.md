# CareerSync — Arquitetura

Atende a [02-requisitos.md](02-requisitos.md) e [05-seguranca-privacidade.md](05-seguranca-privacidade.md). Hospedagem: Vercel e Neon; backup e CI/CD em [09-engenharia.md](09-engenharia.md).

## Visão geral

```mermaid
flowchart LR
    U[Navegador] -->|HTTPS| A["Vercel: SPA e API FastAPI"]
    A --> D[(Neon PostgreSQL)]
    A --> F[(Vercel Blob privado)]
    C[Cron diário] -->|rota de limpeza| A
    A <-->|login| G[GitHub]
    A -.->|fase futura| O[OpenRouter]
```

A API roda como função, sem estado em memória nem disco entre requisições.

## Módulos

```mermaid
flowchart TD
    AU[auth: login, sessão, usuário] --> CO[core: configuração, banco, segurança]
    AP[applications: candidaturas, etapas, anotações] --> CO
    AP --> AU
    CV[resumes: currículos, RF07] --> CO
    CV --> AP
    AI["ai: fase futura"] -.-> CO
```

As setas indicam dependência.

## Caminho de uma requisição

1. A rota valida a entrada.
2. `auth` identifica o usuário pela sessão.
3. O serviço aplica as regras de [04-dominio.md](04-dominio.md).
4. A consulta filtra pelo dono.

Mudança de etapa e registro no histórico acontecem na mesma transação.

## Decisões

| ADR | Tema | Status |
|---|---|---|
| [0001](adr/0001-monolito-modular.md) | Monólito modular | Aceita |
| [0002](adr/0002-stack.md) | Stack | Aceita |
| [0003](adr/0003-spa-mesma-origem.md) | SPA na mesma origem | Aceita |
| [0004](adr/0004-sessao-no-servidor.md) | Sessão no servidor | Aceita |
| [0005](adr/0005-curriculos-em-disco.md) | Currículos em disco | Substituída por 0009 |
| [0006](adr/0006-ia-openrouter-oauth.md) | IA com OpenRouter | Aceita, futura |
| [0007](adr/0007-tarefas-agendadas.md) | Tarefas periódicas | Substituída por 0009 |
| [0008](adr/0008-isolamento-na-aplicacao.md) | Isolamento | Aceita |
| [0009](adr/0009-vercel-neon.md) | Hospedagem Vercel e Neon | Aceita |
| [0010](adr/0010-estilo-do-frontend.md) | Estilo do frontend | Aceita |
| [0011](adr/0011-vercel-services.md) | Layout na Vercel com Services | Aceita |
