.DEFAULT_GOAL := help
.PHONY: help check-ports env install db-up db-down db-logs db-shell migrate api web dev format lint typecheck test build check

help: ## Lista os comandos
	@awk -F':.*## ' '/^[a-zA-Z_-]+:.*## / {printf "  make %-10s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

env: ## Cria o .env com uma senha aleatória, se não existir
	@if [ -f .env ]; then echo ".env já existe"; else \
		password=$$(openssl rand -hex 16) && \
		(umask 077; sed "s/^POSTGRES_PASSWORD=.*/POSTGRES_PASSWORD=$$password/" .env.example > .env) && \
		echo ".env criado"; \
	fi

install: ## Instala as dependências do backend e do frontend
	cd backend && uv sync
	cd frontend && npm ci

db-up: env ## Sobe o PostgreSQL e espera ficar saudável
	docker compose up -d --wait

db-down: ## Para o PostgreSQL, mantendo os dados
	docker compose down

db-logs: ## Acompanha os logs do banco
	docker compose logs -f db

db-shell: ## Abre o psql no banco local
	docker compose exec db sh -c 'psql -U "$$POSTGRES_USER" -d "$$POSTGRES_DB"'

migrate: db-up ## Aplica as migrações no banco local
	cd backend && uv run alembic upgrade head

api: ## Roda o backend em http://localhost:8000
	cd backend && uv run uvicorn app.main:app --reload

web: ## Roda o frontend em http://localhost:5173
	cd frontend && npm run dev

check-ports:
	@busy=0; for port in 8000 5173; do \
		if python3 -c "import socket; socket.create_connection(('localhost', $$port), 1)" 2>/dev/null; then \
			echo "Erro: a porta $$port já está em uso. Encerre o processo que a usa (veja com: ss -ltnp) e tente de novo." >&2; busy=1; \
		fi; \
	done; exit $$busy

dev: check-ports migrate ## Sobe o banco, o backend e o frontend
	@$(MAKE) --no-print-directory -j2 api web

format: ## Formata e corrige o código Python
	cd backend && uv run ruff format .
	cd backend && uv run ruff check --fix .

lint: ## Verifica estilo, sem alterar arquivos
	cd backend && uv run ruff check .
	cd backend && uv run ruff format --check .
	cd frontend && npm run lint

typecheck: ## Verifica os tipos
	cd backend && uv run mypy
	cd frontend && npm run typecheck

test: ## Roda os testes
	cd backend && uv run pytest
	cd frontend && npm test

build: ## Gera a versão de produção do frontend
	cd frontend && npm run build

check: lint typecheck test build ## Roda as verificações do CI, exceto o Gitleaks
