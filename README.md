# CareerSync

Acompanhamento de candidaturas de emprego em um só lugar. Em desenvolvimento.

Documentação: [docs/](docs/README.md). Licença: [MIT](LICENSE).

## Rodar localmente

Com o GNU Make: `make install` e depois `make dev`. `make help` lista os demais comandos. Sem Make, siga os passos abaixo.

Requisitos: Docker com Compose, [uv](https://docs.astral.sh/uv/) e Node 24 ou mais novo.

```bash
cp .env.example .env   # preencha POSTGRES_PASSWORD; o resto pode ficar vazio
docker compose up -d --wait
```

Backend, em um terminal:

```bash
cd backend
uv sync
uv run uvicorn app.main:app --reload
```

Frontend, em outro:

```bash
cd frontend
npm install
npm run dev
```

A aplicação abre em http://localhost:5173, e `/api` é encaminhado ao backend.

## Verificações

```bash
cd backend && uv run ruff check . && uv run ruff format --check . && uv run mypy && uv run pytest
```

```bash
cd frontend && npm run lint && npm test && npm run build
```
