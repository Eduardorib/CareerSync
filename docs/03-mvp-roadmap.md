# CareerSync — MVP e roadmap

Requisitos em [02-requisitos.md](02-requisitos.md).

## Classificação da visão

| Funcionalidade | Classificação |
|---|---|
| Candidaturas em Kanban | **MVP** |
| Descrições de vagas | **MVP** |
| Histórico de etapas | **MVP** |
| Anotações | **MVP** |
| Anexo de currículo | **MVP condicional** (RF07) |
| Lembretes | Depois |
| Dashboard | Depois |
| Calendário | Depois |
| Versionamento de currículos | Depois |
| Compatibilidade currículo–vaga | Depois |
| Adaptação para ATS | Depois |
| IA (BYOK / OpenRouter) | Depois |
| Extensão de navegador | Talvez |
| Busca e recomendação de vagas | Talvez |
| Lacunas de competências | Talvez |
| Preparação para entrevistas | Talvez |
| Gerenciamento de recrutadores | Talvez |

Login entra no MVP como requisito de acesso (RF01).

## Roadmap

```mermaid
flowchart TD
    F1["1. MVP publicado, só para o autor"] --> F2["2. Organização: lembretes, dashboard, calendário"]
    F2 --> F3["3. Abertura a outras pessoas"]
    F3 --> F4["4. Currículos: versões"]
    F4 --> F5["5. IA opcional: compatibilidade e ATS"]
    F5 --> F6["6. Itens 'Talvez', reavaliados"]
```

Só a fase 1 tem prazo (uma semana).

## Ordem de entrega da primeira semana

1. Planejamento (blocos 1 a 3).
2. Esqueleto publicado com login: valida cedo o deploy e o HTTPS.
3. Cadastro e manutenção de candidaturas.
4. Kanban e histórico.
5. Anotações.
6. Backup com restauração testada.
7. RF07, somente se sobrar tempo.

**Corte em caso de atraso:** RF07 sai primeiro; depois, a edição de anotações. Login, isolamento, HTTPS e backup não são cortados.

## MVP concluído quando

RF01–RF06 e os requisitos não funcionais atendem a seus critérios na versão publicada.
