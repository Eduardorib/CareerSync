# CareerSync — Requisitos do MVP

Base: [01-visao-produto.md](01-visao-produto.md) e [00-registro.md](00-registro.md).

## Requisitos funcionais

| ID | História | Critérios de aceite |
|---|---|---|
| RF01 Acesso | Como usuário, quero entrar com GitHub para acessar meus dados sem criar senha | Sem login, nenhum dado é exibido nem retornado pela API. Só contas previamente autorizadas entram. É possível sair. |
| RF02 Cadastro | Como usuário, quero registrar uma candidatura para centralizá-la | Empresa e cargo são obrigatórios; origem, link, data e descrição da vaga são opcionais. A descrição é guardada como texto, mesmo que a vaga saia do ar. A origem aceita texto livre e sugere valores já usados. |
| RF03 Manutenção | Como usuário, quero ver, editar e excluir uma candidatura para mantê-la correta | Alterações persistem após recarregar. A exclusão pede confirmação e envia para a lixeira, com histórico, anotações e anexos; após 30 dias é apagada (ver [05](05-seguranca-privacidade.md)). |
| RF04 Kanban | Como usuário, quero ver as candidaturas por etapa e movê-las para acompanhar o andamento | Colunas fixas, definidas em [04-dominio.md](04-dominio.md). Cada candidatura está em uma única etapa. A mudança persiste. Em cada coluna, a mudança de etapa mais recente fica no topo. |
| RF05 Histórico | Como usuário, quero ver por quais etapas a candidatura passou para saber o que aconteceu | A criação e cada mudança de etapa geram registro automático com etapa e data/hora, exibido em ordem cronológica. |
| RF06 Anotações | Como usuário, quero anotar informações em uma candidatura para consultá-las depois | É possível criar, editar e excluir anotações, cada uma com data. |

### Item condicional: só entra se o núcleo (RF01–RF06) estiver publicado

| ID | História | Critérios de aceite |
|---|---|---|
| RF07 Currículo anexado | Como usuário, quero anexar o currículo enviado em cada candidatura para saber qual versão usei | Anexar, baixar e remover um arquivo por candidatura. Só o dono acessa. Aceita apenas PDF, com até 4 MB. |

RF07 é só anexo: versionamento e análise de currículos ficam para depois.

## Requisitos não funcionais

| ID | Requisito | Como verificar |
|---|---|---|
| RNF01 Isolamento | Cada registro pertence a um usuário, e ninguém acessa o de outro | Teste automatizado com dois usuários |
| RNF02 Transporte e segredos | HTTPS na versão publicada; nenhum segredo no repositório | Inspeção do deploy e do repositório |
| RNF03 Backup | Cópia automática do banco e dos anexos, com restauração testada (diária, retida por 30 dias) | Restaurar uma cópia antes de usar dados reais |
| RNF04 Idioma | Interface em português | Revisão das telas |
| RNF05 Sem IA | Nenhuma função do MVP depende de IA | Não há integração de IA |
| RNF06 Reprodução | Um visitante roda o projeto localmente seguindo o README | Seguir o README em um clone limpo |
| RNF07 Testes e CI | Regras principais e isolamento testados a cada envio | Pipeline passando |
| RNF08 Telas | Uso em computador; celular sem garantia na primeira semana | Teste manual no navegador |

## Antes de abrir a outras pessoas (fora da primeira semana)

Cadastro aberto, exclusão de conta, exportação de dados, política de privacidade e revisão de segurança; ver [05-seguranca-privacidade.md](05-seguranca-privacidade.md).
