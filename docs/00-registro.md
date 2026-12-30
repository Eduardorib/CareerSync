# CareerSync — Registro de decisões, hipóteses e questões

Fonte única do que está decidido. Última atualização: 2026-12-29.

## Decisões aprovadas

| ID | Decisão | Origem |
|---|---|---|
| D01 | Nome do produto: **CareerSync** (substitui "ApplyFlow" do texto inicial) | Resposta 0.1 |
| D02 | Primeira versão para o Brasil, em português | Resposta 0.1 |
| D03 | Gratuito e de código aberto | Resposta 0.1 |
| D04 | Versão funcional em uma semana, com mais de 25 horas de dedicação | Resposta 0.1 |
| D05 | "Funcional" = publicada na internet, com uso apenas pelo autor | Resposta 0.1 |
| D06 | Etapa 0 enxuta: documentos curtos, 3 aprovações, cerca de 1 dia | Resposta 0.1 |
| D07 | Portfólio deve demonstrar backend, full stack, DevOps/qualidade e integração com IA | Resposta 0.1 |
| D08 | MVP: candidaturas com descrição da vaga, Kanban, histórico de etapas e anotações | Resposta 0.2 |
| D09 | Anexo de currículo é o item extra, se couber na semana | Resposta 0.2 |
| D10 | Etapas do Kanban fixas na primeira versão | Resposta 0.2 |
| D11 | Login com GitHub ou Google (provedor a escolher no bloco 2) | Resposta 0.2 |
| D12 | Sete etapas: Interesse, Inscrito, Triagem, Entrevista, Teste técnico, Proposta, Encerrada | Resposta 0.3 |
| D13 | Coluna única "Encerrada", com motivo obrigatório (contratado, reprovado, desistência, sem resposta) | Resposta 0.3 |
| D14 | Movimentos livres entre etapas, inclusive reabrir | Resposta 0.3 |
| D15 | Entrevistas registradas como anotações no MVP | Resposta 0.3 |
| D16 | Bloco 1 aprovado, incluindo as propostas dos documentos 01 a 04 | Aprovação do bloco 1 |
| D17 | A semana de D04 inclui o planejamento | Aprovação do bloco 1 |
| D18 | Integração com IA fica para depois da primeira semana | Aprovação do bloco 1 |
| D19 | A primeira versão é modelada como multiusuário | Aprovação do bloco 1 |
| D20 | Login só com GitHub na primeira versão (refina D11) | Resposta 0.4 |
| D21 | Sessão no servidor (PostgreSQL), com cookie protegido | Resposta 0.4 |
| D22 | Lixeira por 30 dias; tela de restauração depois (altera RF03 e a regra 8 do domínio) | Resposta 0.4 |
| D23 | Backups diários guardados por 30 dias | Resposta 0.4 |
| D24 | Backend em monólito modular | Resposta 0.5 |
| D25 | Frontend SPA com React, TypeScript e Vite | Resposta 0.5 |
| D26 | ~~Currículos no disco do servidor~~ (substituída por D40) | Resposta 0.5 |
| D27 | IA futura pelo OAuth do OpenRouter | Resposta 0.5 |
| D28 | Isolamento por filtro de dono na aplicação, sem RLS | Resposta 0.6 |
| D29 | Identificadores UUID | Resposta 0.6 |
| D30 | Kanban ordenado pela mudança de etapa mais recente | Resposta 0.6 |
| D31 | Origem em texto livre com sugestões | Resposta 0.6 |
| D32 | Bloco 2 aprovado, incluindo as propostas dos documentos 05 a 08 e dos ADRs | Pedido da 0.7 |
| D33 | Stack confirmada (ADR 0002) | Pedido da 0.7 |
| D34 | LGPD como principal referência legal | Pedido da 0.7 |
| D35 | Licença MIT | Resposta 0.7 |
| D36 | Custo mensal zero | Resposta 0.7 |
| D37 | Domínio gratuito por ora | Resposta 0.7 |
| D38 | Testar a Oracle Free em 2026-12-28; se conta e VM não funcionarem no dia, usar Vercel + Neon | Pedido após a 0.7 |
| D39 | Teste da Oracle encerrado sem VM (sem capacidade para `A1.Flex` em São Paulo) | 2026-12-28 |
| D40 | Hospedagem na Vercel Hobby com Neon Free, incluindo as mudanças listadas em 09 (substitui ADRs 0005 e 0007 e o contêiner em produção) | Escolha após o teste |
| D41 | Bloco 3 aprovado (documentos 09 e 10); Etapa 0 encerrada, sem iniciar a implementação | Aprovação do bloco 3 |
| D42 | Python 3.13, Node 24 no CI e npm; health sem consultar o banco; licença em nome de `Eduardorib` | Plano do I1 |
| D43 | Commit inicial na `main`, depois um branch e um PR por incremento; Conventional Commits em inglês | Plano do I1 |
| D44 | I1 aprovado; PR 1 mesclado na `main` | Aprovação do autor |
| D45 | Definir telas e estilo antes do frontend do I2 | Pedido do autor |
| D46 | Direção visual "Grafite", com temas claro e escuro e opção para alternar (antes: tema escuro fora do MVP) | Escolha do autor entre cinco propostas |
| D47 | No quadro, a etapa muda arrastando o cartão, sem seletor nele; o seletor fica na tela da candidatura | Pedido do autor; mantém um caminho sem arrastar |
| D48 | Métricas e gráficos do design Grafite ficam para depois do MVP; o I3 sai só com o quadro | Decisão do autor; mantém o roadmap |
| D49 | Estilo com Tailwind CSS e shadcn/ui (ADR 0010) | Decisão do autor |
| D50 | Na Vercel, um projeto com *Services* (`backend/` e `frontend/`) e prévias desligadas (ADR 0011) | Decisão do autor; a confirmar no primeiro deploy |
| D51 | PostgreSQL 18, no Neon, no Docker local e no CI (antes: 17 local) | Decisão do autor |
| D52 | Login com `state` e PKCE; conta não autorizada volta à tela Entrar com aviso (antes: status 403) | Decisão do autor |
| D53 | Limite de login pelo firewall da Vercel: por IP, 10 requisições por minuto em `/api/auth/`, sem código na aplicação | Decisão do autor; o Hobby permite uma regra de limite; a criar quando o projeto existir |
| D54 | Uso do conteúdo para treinar IA desativado nas configurações do time na Vercel (resolve a Q07) | Os termos ligam o uso por padrão no Hobby e permitem desligar; feito pelo autor |
| D55 | I2 aprovado: publicação e login com GitHub em produção | Login em produção testado pelo autor |
| D56 | No I3, o quadro mostra os cartões nas sete raias, sem arrastar; mudar de etapa entra no I4 | Decisão do autor; é a tela aprovada no design |
| D57 | A candidatura abre em um modal sobre o quadro, ao clicar em qualquer parte do cartão (antes: página própria); o endereço `/candidaturas/:id` continua valendo | Decisão do autor |

## Restrições (definidas no texto inicial)

- Multiusuário, com evolução incremental.
- Simplicidade e manutenção fácil; sem microsserviços inicialmente.
- O desenvolvedor não paga o consumo de IA dos usuários.
- Funções essenciais funcionam sem IA.
- A análise ATS não inventa experiências nem promete aprovação.
- Privacidade e segurança dos dados são requisitos.

## Stack

Python, FastAPI, React, TypeScript, PostgreSQL, SQLAlchemy, Alembic e Docker (confirmadas em D33).

## Hipóteses (ainda não confirmadas)

Nenhuma no momento.

## Questões abertas

Nenhuma no momento.

## Agrupamento das aprovações (D06)

| Bloco | Subetapas | Conteúdo |
|---|---|---|
| 1 | 0.1 – 0.3 | Visão, requisitos e domínio |
| 2 | 0.4 – 0.6 | Segurança, arquitetura, dados e API |
| 3 | 0.7 – 0.8 | Engenharia, operação e plano de implementação |
