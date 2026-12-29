# ADR 0001 — Backend em monólito modular

**Status:** Aceita (escolha do autor na 0.5)

## Contexto

MVP quase todo de cadastro e consulta, com prazo de uma semana e evolução para currículos e IA. Sem microsserviços.

## Decisão

Um serviço FastAPI dividido por assunto. Cada módulo tem rotas, regras e modelos; um módulo usa outro pelas funções de serviço, não pelas tabelas.

## Alternativas

| Alternativa | Vantagem | Por que não |
|---|---|---|
| Camadas globais | Mais rápida de começar | Espalha cada funcionalidade e aumenta o acoplamento |
| Hexagonal | Regras testáveis sem banco; troca fácil de adaptadores | Código demais para o MVP |

## Consequências

Os limites precisam de disciplina. Interfaces só onde há mais de uma implementação provável (armazenamento de arquivos, provedor de IA).
