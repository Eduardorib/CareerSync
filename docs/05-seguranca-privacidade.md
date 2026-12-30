# CareerSync — Segurança e privacidade

Decisões em [00-registro.md](00-registro.md).

## Dados

| Classe | Dados | Cuidado |
|---|---|---|
| Identificação | ID, nome de usuário e nome no GitHub | Coletar só o necessário; não guardar o token do GitHub |
| Pessoal sensível ao usuário | Candidaturas, histórico, anotações (podem citar salário, saúde ou terceiros) | Isolamento por usuário; fora dos logs |
| Alto risco | Currículos (RF07) | Acesso só pelo dono, por rota autenticada |
| Segredos | Credenciais do OAuth, do banco e dos backups; sessões | Fora do repositório |

"Sensível ao usuário" não é a categoria legal de dado sensível da LGPD.

## Autenticação e sessão

```mermaid
sequenceDiagram
    participant U as Navegador
    participant A as CareerSync
    participant G as GitHub
    U->>A: Entrar
    A->>G: Redirecionar (com state e PKCE)
    G->>U: Autorizar
    U->>A: Retorno com código
    A->>G: Trocar código e obter ID do usuário
    alt ID autorizado
        A->>U: Cookie de sessão
    else não autorizado
        A->>U: Volta à tela Entrar com aviso, sem criar conta
    end
```

- Somente GitHub na primeira versão.
- Lista de autorizados na configuração, pelo ID numérico do GitHub, que não muda como o nome de usuário.
- Sessão no PostgreSQL; cookie `HttpOnly`, `Secure` e `SameSite`, com proteção contra CSRF.
- Sair invalida a sessão no servidor. Expiração: 7 dias sem uso, 30 no máximo.

## Exclusão e retenção

- Candidatura excluída vai para a lixeira com histórico, anotações e anexo, e some das telas. Anexo removido também vai para a lixeira.
- Após 30 dias, é apagada definitivamente, por rotina automática.
- Na primeira semana não há tela de restauração: o autor restaura manualmente.
- Anotação excluída isoladamente é apagada na hora.
- Backups diários são guardados por 30 dias. Um dado excluído pode existir por até cerca de 60 dias.
- Após restaurar um backup, a rotina de limpeza deve rodar de novo.

## Ameaças principais

| Ameaça | Controle |
|---|---|
| Um usuário acessa dados de outro | Toda consulta filtra pelo dono; teste com dois usuários (RNF01) |
| Script malicioso em descrição de vaga ou anotação | Exibir como texto, sem HTML |
| Link malicioso na candidatura | Aceitar só `http` e `https` |
| Arquivo malicioso ou grande demais | Só PDF, conferido pelo conteúdo, até 4 MB; nome interno aleatório; entregue como download |
| Roubo de sessão ou CSRF | Cookie e proteção descritos acima; HTTPS |
| Vazamento de segredos no repositório público | Variáveis de ambiente, arquivo de exemplo sem valores e verificação no CI |
| Vazamento de backup | Cópia cifrada, em local separado do servidor |
| Abuso das rotas de login | Limite de requisições no firewall da Vercel: 10 por minuto por IP em `/api/auth/` |
| Dependência vulnerável | Alertas automáticos no repositório |

## LGPD

Com uso só pelo autor, para fins particulares e não econômicos, a LGPD em princípio não se aplica (art. 4º, I). Ao abrir a outras pessoas, passa a valer, e a fase 3 precisa de:

- política de privacidade, com finalidade, base legal e fornecedores que tratam os dados;
- acesso, correção, exportação e exclusão de conta (definitiva, sem lixeira);
- canal de contato e procedimento para incidentes;
- nova revisão de segurança.

Isto é orientação de engenharia, não parecer jurídico.

## IA (futuro)

Enviar currículo ou vaga a um provedor exigirá aviso e consentimento. Chaves do usuário serão cifradas e nunca exibidas por inteiro.
