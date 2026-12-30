# CareerSync — API

Contratos do MVP sobre o [modelo de dados](07-modelo-dados.md).

## Convenções

- JSON, prefixo `/api`, sem versão: o único cliente é a própria SPA.
- Autenticação pelo cookie de sessão.
- Pedidos que alteram dados exigem o cabeçalho `Origin` do próprio site.
- Datas em ISO 8601.
- Sem paginação no MVP; a lista do Kanban não traz a descrição da vaga.
- Em edições simultâneas, vale a última gravação.
- Erros: `{"error": {"code": "...", "message": "..."}}`.

| Status | Quando |
|---|---|
| 401 | Sem sessão válida |
| 403 | Origem inválida |
| 404 | Não existe, está na lixeira ou é de outro usuário |
| 413 / 415 | Arquivo grande demais ou que não é PDF |
| 422 | Dados inválidos |
| 429 | Excesso de tentativas de login; respondido pelo firewall da Vercel, fora do formato de erro da API |

## Endpoints

| Método e caminho | Função | Requisito |
|---|---|---|
| `GET /api/auth/login` | Redireciona ao GitHub | RF01 |
| `GET /api/auth/callback` | Conclui o login | RF01 |
| `POST /api/auth/logout` | Encerra a sessão | RF01 |
| `GET /api/me` | Usuário atual | RF01 |
| `GET /api/applications` | Lista para o Kanban | RF04 |
| `POST /api/applications` | Cria | RF02 |
| `GET /api/applications/{id}` | Detalhe | RF03 |
| `PATCH /api/applications/{id}` | Edita campos, exceto etapa | RF03 |
| `DELETE /api/applications/{id}` | Envia à lixeira | RF03 |
| `PUT /api/applications/{id}/stage` | Muda a etapa | RF04, RF05 |
| `GET /api/applications/{id}/history` | Histórico | RF05 |
| `GET`, `POST /api/applications/{id}/notes` | Lista e cria anotações | RF06 |
| `PATCH`, `DELETE /api/applications/{id}/notes/{note_id}` | Edita e apaga | RF06 |
| `GET /api/internal/cleanup` | Limpeza diária; exige o segredo do cron, não a sessão | Retenção |
| `GET /api/health` | Verificação de funcionamento | Operação |
| `GET /api/sources` | Origens já usadas pelo usuário | RF02 |
| `PUT`, `GET`, `DELETE /api/applications/{id}/resume` | Envia, baixa e remove o PDF | RF07 |

`GET /api/health` responde 200 com `{"status": "ok"}`, sem sessão e sem consultar o banco.

## Login

`GET /api/auth/login` guarda `state` e o verificador PKCE em um cookie `HttpOnly` de 10 minutos e redireciona ao GitHub com `prompt=select_account`, para sempre permitir a escolha da conta. `GET /api/auth/callback` sempre responde com redirecionamento: para `/` ao entrar; para `/entrar?erro=nao_autorizado` se a conta não está na lista, sem criar conta; para `/entrar?erro=falha` nos demais casos.

`GET /api/me` responde 200 com `{"id", "github_login", "name"}`; `POST /api/auth/logout` responde 204.

## Contratos principais

Criar:

```json
POST /api/applications
{
  "company": "Empresa X",
  "role": "Desenvolvedor backend",
  "source": "LinkedIn",
  "url": "https://exemplo.com/vaga",
  "applied_on": "2026-12-28",
  "job_description": "...",
  "stage": "applied"
}
```

`company` e `role` são obrigatórios. `stage` é `applied` se omitido; `closed` exige `closing_reason`. Limites: 200 caracteres nos campos curtos, 2.000 no link, 50.000 na descrição e 10.000 por anotação.

Mudar etapa:

```json
PUT /api/applications/{id}/stage
{ "stage": "closed", "closing_reason": "no_response" }
```

A etapa e o evento de histórico são gravados na mesma transação. Repetir a etapa atual não cria evento; para corrigir o motivo, reabra e encerre de novo.

## Respostas de candidaturas

Uma candidatura tem `id`, `company`, `role`, `source`, `url`, `applied_on`, `stage`, `closing_reason`, `stage_changed_at`, `created_at`, `updated_at` e `job_description`; a lista de `GET /api/applications` vem sem a descrição, da mudança de etapa mais recente para a mais antiga. `POST` responde 201 e `DELETE`, 204.

`PATCH` altera só os campos enviados; texto vazio ou `null` limpa um campo opcional. Campo desconhecido, inclusive `stage` na edição, responde 422. Um `id` que não é UUID também responde 422.

`GET /api/sources` responde com uma lista de textos, sem repetição, em ordem alfabética.

## Fluxo de uma mudança de etapa

```mermaid
sequenceDiagram
    participant S as SPA
    participant A as API
    participant D as PostgreSQL
    S->>A: PUT stage
    A->>D: Buscar por id e dono
    alt não encontrada
        A-->>S: 404
    else encontrada
        A->>D: Atualizar etapa e inserir evento
        A-->>S: 200 com a candidatura
    end
```
