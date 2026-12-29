# CareerSync — Domínio e fluxos do MVP

Cobre os requisitos de [02-requisitos.md](02-requisitos.md). É o modelo conceitual; tabelas e tipos estão em [07-modelo-dados.md](07-modelo-dados.md).

## Glossário

| Termo | Significado |
|---|---|
| Usuário | Pessoa autenticada, dona dos próprios dados |
| Candidatura | Acompanhamento de uma vaga em uma empresa, desde o interesse até o encerramento |
| Etapa | Posição atual da candidatura; corresponde a uma coluna do Kanban |
| Motivo de encerramento | Resultado de uma candidatura encerrada |
| Registro de etapa | Entrada do histórico: etapa e data/hora |
| Anotação | Texto livre ligado a uma candidatura |
| Currículo anexado | Arquivo enviado em uma candidatura (RF07, condicional) |

## Entidades

```mermaid
erDiagram
    USUARIO ||--o{ CANDIDATURA : possui
    CANDIDATURA ||--|{ REGISTRO_ETAPA : registra
    CANDIDATURA ||--o{ ANOTACAO : tem
    CANDIDATURA ||--o| CURRICULO_ANEXADO : "pode ter"
```

Empresa e cargo são campos de texto da candidatura, não entidades próprias. A descrição da vaga também pertence à candidatura.

## Etapas

| Ordem | Etapa | Uso |
|---|---|---|
| 1 | Interesse | Vaga salva, ainda sem inscrição |
| 2 | Inscrito | Candidatura enviada |
| 3 | Triagem | Análise inicial ou contato de recrutamento |
| 4 | Entrevista | Uma ou mais entrevistas; detalhes em anotações |
| 5 | Teste técnico | Desafio ou avaliação |
| 6 | Proposta | Oferta recebida |
| 7 | Encerrada | Processo terminado |

Motivos de encerramento: **Contratado**, **Reprovado**, **Desistência**, **Sem resposta**.

## Regras

1. Toda candidatura pertence a um usuário e está em exatamente uma etapa.
2. Os movimentos são livres, inclusive voltar, pular e reabrir.
3. Encerrar exige um motivo; só candidaturas encerradas têm motivo atual.
4. Criar a candidatura gera o primeiro registro de etapa; cada mudança gera outro. Mover para a mesma etapa não gera nada.
5. O histórico não é editado: um engano é corrigido com novo movimento, e os dois ficam registrados.
6. O registro de um encerramento guarda o motivo, que permanece no histórico após a reabertura.
7. A candidatura pode ser criada em qualquer etapa; o padrão é Inscrito.
8. Excluir envia a candidatura à lixeira, com histórico, anotações e anexo; após 30 dias, tudo é apagado.

```mermaid
stateDiagram-v2
    state "Em andamento (movimento livre)" as Andamento {
        Interesse
        Inscrito
        Triagem
        Entrevista
        TesteTecnico
        Proposta
    }
    [*] --> Andamento : criar
    [*] --> Encerrada : criar já encerrada, com motivo
    Andamento --> Encerrada : encerrar com motivo
    Encerrada --> Andamento : reabrir
```

## Fluxos

### Cadastrar

```mermaid
flowchart TD
    A[Usuário informa empresa e cargo] --> B{Campos válidos?}
    B -- não --> A
    B -- sim --> C[Salvar na etapa escolhida]
    C --> D[Criar primeiro registro de etapa]
    D --> E[Exibir no Kanban]
```

### Mover no Kanban

```mermaid
flowchart TD
    A[Mover cartão] --> B{Destino é Encerrada?}
    B -- sim --> C{Motivo informado?}
    C -- não --> X[Cancelar: cartão volta]
    C -- sim --> D[Atualizar etapa e registrar histórico]
    B -- não --> D
```

## Cobertura dos requisitos

| Requisito | Onde |
|---|---|
| RF01 | Usuário, regra 1 |
| RF02, RF03 | Candidatura, fluxo "Cadastrar", regra 8 |
| RF04 | Etapas, regras 1–3, fluxo "Mover no Kanban" |
| RF05 | Registro de etapa, regras 4–6 |
| RF06 | Anotação |
| RF07 | Currículo anexado |

O login (RF01) usa o GitHub; ver [05-seguranca-privacidade.md](05-seguranca-privacidade.md).
