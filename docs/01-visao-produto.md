# CareerSync — Visão do produto

Decisões, hipóteses e questões (IDs D e Q) estão em [00-registro.md](00-registro.md).

## Problema

Candidaturas ficam espalhadas em diferentes plataformas de emprego, o que dificulta acompanhar os processos seletivos.

## Proposta

Um lugar único para registrar candidaturas e acompanhar cada processo seletivo, qualquer que seja a plataforma de origem.

```mermaid
flowchart LR
    A[Plataforma de emprego A] --> C[CareerSync]
    B[Plataforma de emprego B] --> C
    D[Outras origens] --> C
    C --> E[Acompanhamento em um só lugar]
```

O diagrama mostra a origem das informações, não integrações automáticas.

## Público

- Inicialmente, o próprio autor (D05).
- Depois, outras pessoas em recolocação profissional no Brasil (D02).

## Objetivos

1. Publicar em uma semana uma versão que o autor use de fato (D04, D05).
2. Evoluir por incrementos até poder receber outras pessoas.
3. Servir de portfólio de engenharia de software, em código aberto (D03, D07).

## Critérios de sucesso

- O autor registra e acompanha suas candidaturas reais no CareerSync publicado.
- Uma pessoa que visite o repositório consegue entender as decisões e rodar o projeto.

## Princípios

- O essencial funciona sem IA.
- O usuário usa a própria conta ou chave de IA, quando houver IA.
- Currículos adaptados não inventam experiências, e nada promete aprovação.
- Privacidade e segurança desde o início.
- A solução mais simples que atenda ao requisito.

## Visão de longo prazo

A classificação entre MVP, depois e talvez está em [03-mvp-roadmap.md](03-mvp-roadmap.md).

- **Acompanhamento:** Kanban, descrições de vagas, histórico de etapas, dashboard, calendário, anotações e lembretes, recrutadores.
- **Currículos:** versionamento, compatibilidade com a vaga, adaptação para ATS, lacunas de competências.
- **Apoio e descoberta:** provedores de IA opcionais, busca e recomendação de vagas, preparação para entrevistas, extensão de navegador.

## Fora do escopo

- Microsserviços, neste momento.
- IA paga pelo desenvolvedor.
- Promessa de aprovação em processos seletivos.

## Riscos

| Risco | Mitigação |
|---|---|
| Uma semana é curta para publicar com login, HTTPS e backup | Primeira versão com poucas funcionalidades e deploy preparado cedo |
| Demonstrar tudo de D07 de uma vez amplia o escopo | IA fica para um incremento posterior (D18) |
