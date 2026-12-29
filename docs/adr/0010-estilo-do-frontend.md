# ADR 0010 — Estilo e componentes do frontend

**Status:** Aceita

## Contexto

A documentação não definia como estilizar a SPA. Há uma semana de prazo, diálogos e seletores precisam ser acessíveis, e o projeto é de portfólio.

## Decisão

Tailwind CSS com componentes do shadcn/ui, copiados para o repositório apenas quando usados.

## Alternativas

| Alternativa | Vantagem | Por que não |
|---|---|---|
| CSS Modules e elementos nativos | Nenhuma dependência; mostra domínio de CSS | Mais trabalho em diálogos, seletores e estados |
| Biblioteca pronta (por exemplo, Mantine) | Muitos componentes de imediato | Visual e API presos à biblioteca |

## Consequências

Classes utilitárias no JSX e componentes mantidos no próprio código. A compatibilidade com as versões atuais do Vite e do TypeScript ainda precisa ser verificada ao instalar.
