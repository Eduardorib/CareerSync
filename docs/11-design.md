# CareerSync — Design do frontend

**Status:** direção visual aprovada (D46, D47). Referência das telas: [canvas "CareerSync — design"](https://claude.ai/artifact/LmLkxmGnPw46CYQt2ji59E). Base: [requisitos](02-requisitos.md), [domínio](04-dominio.md) e [API](08-api.md).

Objetivo: poucas telas, identidade "Grafite" em dois temas. Uso em computador (RNF08), em português (RNF04).

## Telas

| Tela | Rota | Conteúdo | Incremento |
|---|---|---|---|
| Entrar | `/entrar` | Nome, frase e botão "Entrar com GitHub"; aviso de acesso negado | I2 |
| Estrutura | todas as autenticadas | Barra lateral com nome, "Candidaturas", troca de tema, usuário e "Sair" | I2 |
| Quadro | `/` | Kanban e "Nova candidatura" | I3 (raias, D56), I4 (arrastar) |
| Nova candidatura | diálogo sobre o quadro | Formulário | I3 |
| Candidatura | modal sobre o quadro, em `/candidaturas/:id` (D57) | Dados, etapa, histórico, anotações | I3, I4, I5 |
| Currículo | seção em Candidatura | Enviar, baixar, remover | I7 |

```mermaid
flowchart LR
    E[Entrar] -->|GitHub| Q[Quadro]
    E -->|não autorizado| E
    Q --> N[Nova candidatura] --> Q
    Q --> C[Candidatura] --> Q
    Q -->|Sair| E
    C -->|Sair| E
```

Sem sessão, ou com sessão expirada, qualquer rota leva a Entrar.

## Wireframes

Entrar:

```text
                    CareerSync
       Acompanhe suas candidaturas em um só lugar.
              [  Entrar com GitHub  ]
       (aviso: esta conta não tem acesso)
```

Quadro, com as sete raias (rolagem horizontal quando não couberem):

```text
+--------------+  +-------------------------------------------------+
| CareerSync   |  | Candidaturas               [+ Nova candidatura] |
| Candidaturas |  |                                                 |
|              |  | Interesse 2   Inscrito 3   Triagem 1  ...       |
|              |  | +---------+   +---------+  +---------+          |
| Tema claro   |  | | Cargo ::|   | Cargo ::|  | Cargo ::|          |
| usuario      |  | | Empresa |   | Empresa |  | Empresa |          |
| Sair         |  | | (origem)|   | (origem)|  | (origem)|          |
+--------------+  | | há 2d   |   | há 3d   |  | há 2d   |          |
                  | +---------+   +---------+  +---------+          |
                  +-------------------------------------------------+
```

O canvas mostra também métricas e gráficos. Eles **não entram no MVP** (D48; ver [roadmap](03-mvp-roadmap.md)): o quadro do I3 sai sem eles.

Candidatura (modal; o canvas ainda a mostra como página):

```text
Cargo — Empresa                                                      [x]
Etapa [Entrevista v]                                  [Editar] [Excluir]
-----------------------------------------+--------------------------------
Origem, link, data da candidatura        | Anotações
                                         | [ nova anotação      ] [Salvar]
Descrição da vaga                        | 29/12/2026  texto  [editar] [x]
(texto puro, com quebras de linha)       |
                                         | Histórico
                                         | 20/12 14:00  Inscrito
                                         | 28/12 09:30  Entrevista
```

## Comportamentos

| Situação | Comportamento |
|---|---|
| Carregando | Texto "Carregando..." no lugar do conteúdo |
| Quadro vazio | As raias, com a mensagem e o botão "Nova candidatura" no centro |
| Erro | Mensagem em português e "Tentar de novo"; o formulário mantém o digitado |
| Erro de validação | Mensagem junto ao campo |
| Mover para Encerrada | Diálogo pede o motivo; cancelar devolve o cartão |
| Excluir | Confirmação que informa o prazo de 30 dias na lixeira |
| Link da vaga | Abre em nova aba, com `rel="noopener noreferrer"` |
| Datas | `dd/mm/aaaa hh:mm`, no horário local |

## Acessibilidade

- No quadro, a etapa muda arrastando o cartão. Sem arrastar, um clique em qualquer parte do cartão abre a candidatura, onde fica o seletor "Etapa".
- Navegação por teclado, foco visível e rótulos em todos os campos.
- Etapa e erro nunca indicados só por cor.

## Estilo

Ferramenta de estilo: Tailwind CSS com shadcn/ui ([ADR 0010](adr/0010-estilo-do-frontend.md)).

| Item | Valor |
|---|---|
| Fonte | Geist, com a do sistema como reserva |
| Ícones | Traço simples, estilo Lucide |
| Cantos | Painéis 16 px, cartões e campos 10 px |
| Cartões | Sem borda; separados por tom e sombra leve |
| Foco em campos e botões | Uma só linha roxa de 3 px, que cobre a borda do elemento; sem contorno afastado. No código, `focusRing` |
| Espaçamento | Múltiplos de 2 px, com 12 px entre painéis |

| Cor | Claro | Escuro |
|---|---|---|
| Fundo da tela | `#e6e6ec` | `#0c0c0d` |
| Painel | `#ffffff` | `#1a1a1c` |
| Bloco | `#f4f4f7` | `#232327` |
| Fundo do quadro | `#ececf1` | `#131314` |
| Cartão | `#ffffff` | `#333338` |
| Texto | `#1c1c22` | `#f4f4f5` |
| Texto secundário | `#55555f` | `#c3c3ca` |
| Linha | `#e2e2e8` | `#3a3a40` |
| Borda de campo | `#74747d` | `#74747d` |
| Destaque / texto sobre ele | `#6d28d9 / #ffffff` | `#a78bfa / #170d33` |
| Perigo | `#b0342a` | `#ff9f94` |
| Interesse | `#4b5563` | `#c4c9d4` |
| Inscrito | `#1d5fa8` | `#8ec5ff` |
| Triagem | `#6d3fc4` | `#c9b3ff` |
| Entrevista | `#8a5300` | `#ffcf70` |
| Teste técnico | `#0f6e62` | `#6fe0cf` |
| Proposta | `#2f6b1f` | `#9be68a` |
| Encerrada | `#b0342a` | `#ff9f94` |

As cores de etapa aparecem no título da raia e no histórico, sempre junto do nome.

### Troca de tema (proposta)

- Botão na barra lateral e na tela Entrar.
- Na primeira visita, segue a preferência do sistema.
- A escolha fica no navegador (`localStorage`); não vai para o banco nem para a API.

## Conta não autorizada

O retorno do GitHub é uma navegação do navegador, então a API redireciona para `/entrar?erro=nao_autorizado`, sem criar conta nem sessão (D52).
