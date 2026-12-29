# CareerSync — Modelo de dados

Modelo lógico do MVP, a partir de [04-dominio.md](04-dominio.md).

```mermaid
erDiagram
    users ||--o{ sessions : abre
    users ||--o{ applications : possui
    applications ||--|{ stage_events : registra
    applications ||--o{ notes : tem
    applications ||--o{ resumes : anexa
    users {
        uuid id PK
        bigint github_id UK
        text github_login
        text name "opcional"
        timestamptz created_at
    }
    sessions {
        uuid id PK
        uuid user_id FK
        text token_hash UK
        timestamptz created_at
        timestamptz last_used_at
        timestamptz expires_at
    }
    applications {
        uuid id PK
        uuid user_id FK
        text company
        text role
        text source "opcional"
        text url "opcional"
        date applied_on "opcional"
        text job_description "opcional"
        text stage
        text closing_reason "opcional"
        timestamptz stage_changed_at
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at "opcional"
    }
    stage_events {
        uuid id PK
        uuid application_id FK
        text stage
        text closing_reason "opcional"
        timestamptz occurred_at
    }
    notes {
        uuid id PK
        uuid application_id FK
        text content
        timestamptz created_at
        timestamptz updated_at
    }
    resumes {
        uuid id PK
        uuid application_id FK
        text file_name
        text storage_key UK
        int size_bytes
        timestamptz created_at
        timestamptz deleted_at "opcional"
    }
```

`resumes` só é criada se o RF07 entrar. Uma candidatura tem no máximo um currículo ativo; os removidos ficam na lixeira.

## Valores

| Campo | Valores |
|---|---|
| `stage` | `interest`, `applied`, `screening`, `interview`, `technical_test`, `offer`, `closed` |
| `closing_reason` | `hired`, `rejected`, `withdrawn`, `no_response` |

Na interface, aparecem os nomes em português. No banco, são texto com restrição `CHECK`.

## Regras de integridade

- `closing_reason` preenchido se, e somente se, `stage` é `closed`.
- Índice único parcial: um `resumes` sem `deleted_at` por candidatura.
- Índice em `applications (user_id, stage, stage_changed_at)`.
- Datas e horas em UTC; a interface converte para o horário local.
- Da sessão, guarda-se o hash do token, nunca o token.
- Apagar uma candidatura definitivamente apaga eventos, anotações e currículos, inclusive os arquivos.

## Isolamento e lixeira

- Só `applications` tem `user_id` entre os dados da candidatura. Tabelas filhas são acessadas sempre por uma candidatura já filtrada pelo dono.
- Consultas normais ignoram `deleted_at` preenchido.
- A limpeza diária apaga o que está na lixeira há mais de 30 dias e as sessões expiradas.

## Ordem no Kanban

Por `stage_changed_at`, do mais recente para o mais antigo. Editar outros campos não altera a posição.
