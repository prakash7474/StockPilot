.PHONY: help frontend-install frontend-lint frontend-test frontend-build backend-install backend-lint backend-test docker-up docker-down docker-logs

help:
	@echo "StockPilot - Available commands:"
	@echo "  make frontend-install   - Install frontend dependencies"
	@echo "  make frontend-lint      - Run frontend linting"
	@echo "  make frontend-test      - Run frontend tests"
	@echo "  make frontend-build     - Build frontend for production"
	@echo "  make backend-install    - Install backend dependencies"
	@echo "  make backend-lint       - Run backend linting"
	@echo "  make backend-test       - Run backend tests"
	@echo "  make docker-up          - Start development environment with Docker Compose"
	@echo "  make docker-down        - Stop development environment"
	@echo "  make docker-logs        - View Docker Compose logs"

frontend-install:
	cd frontend && npm ci

frontend-lint:
	cd frontend && npm run lint

frontend-test:
	cd frontend && npm test

frontend-build:
	cd frontend && npm run build

backend-install:
	cd backend && pip install -r pyproject.toml

backend-lint:
	cd backend && ruff check .

backend-test:
	cd backend && python -m pytest

docker-up:
	docker compose up --build

docker-down:
	docker compose down

docker-logs:
	docker compose logs -f