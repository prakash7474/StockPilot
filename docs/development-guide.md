# StockPilot Development Guide

## Getting Started

### Prerequisites

- Docker and Docker Compose (recommended)
- Node.js 20 and npm (for frontend development)
- Python 3.12 and pip (for backend development)
- PostgreSQL 15 and Redis 7 (if running backend directly)

### Using Docker Development Environment

```bash
# Start all services
make docker-up

# Wait for services to be ready
# - Frontend: http://localhost:5173
# - Backend API: http://localhost:8000
# - API Docs: http://localhost:8000/docs
# - PostgreSQL: localhost:5432
# - Redis: localhost:6379
```

### Without Docker

#### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r pyproject.toml

# Set up environment
cp .env.example .env
# Edit .env with appropriate values

# Run migrations
alembic upgrade head

# Start the server
uvicorn app.main:app --reload
```

#### Frontend

```bash
cd frontend
npm install
cp .env.example .env
# Edit .env with appropriate values

# Start development server
npm run dev
```

## Design Reference

Figma design file: [StockPilot UI (Untitled)](https://www.figma.com/design/d6V6cFd97pNvaqx9s2zK5F/Untitled?node-id=0-1&m=dev)

## Available Scripts

### Frontend

| Script | Description |
|--------|-------------|
| `npm run dev` | Start Vite development server |
| `npm run build` | Build production bundle |
| `npm run lint` | Run ESLint |
| `npm run type-check` | Run TypeScript type checker |
| `npm test` | Run Vitest test suite |

### Backend

| Command | Description |
|---------|-------------|
| `python -m pytest` | Run pytest test suite |
| `ruff check .` | Run Ruff linting |
| `alembic upgrade head` | Run database migrations |
| `alembic downgrade base` | Rollback all migrations |

## Database Migrations

### Creating a new migration

```bash
cd backend
alembic revision --autogenerate -m "Description of changes"
```

### Running migrations

```bash
# Apply pending migrations
alembic upgrade head

# Rollback one migration
alembic downgrade -1

# List all migrations
alembic list
```

## Environment Configuration

### .env.example Location

Root `.env.example` file contains all configuration variables.

### Required Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `ENVIRONMENT` | `development` | Application environment |
| `DEBUG` | `False` | Debug mode |
| `POSTGRES_SERVER` | `localhost` | PostgreSQL host |
| `POSTGRES_PORT` | `5432` | PostgreSQL port |
| `POSTGRES_USER` | `stockpilot` | Database user |
| `POSTGRES_PASSWORD` | `stockpilot_secret` | Database password |
| `POSTGRES_DB` | `stockpilot` | Database name |
| `REDIS_HOST` | `localhost` | Redis host |
| `REDIS_PORT` | `6379` | Redis port |
| `CORS_ORIGINS` | `http://localhost:5173` | Allowed CORS origins |
| `SECRET_KEY` | `change-this-in-production` | Application secret |
| `VITE_API_URL` | `http://localhost:8000/api/v1` | Frontend API endpoint |

### Production Considerations

- Never commit `.env` files
- Supply secrets through deployment configuration (Docker secrets, Kubernetes secrets, etc.)
- Use a proper secret manager for production
- Set `ENVIRONMENT=production`
- Disable `DEBUG`
- Use valid SSL/TLS certificates
- Configure firewall rules

## Testing

### Frontend Testing

```bash
cd frontend
npm test              # Run all Vitest tests once
npm run test:watch    # Run Vitest in watch mode
npx vitest run --reporter=verbose  # Verbose output
```

### Backend Testing

```bash
cd backend
python -m pytest      # Run all pytest tests
python -m pytest --coverage  # With coverage report
python -m pytest -v       # Verbose output
python -m pytest -x       # Stop on first failure
```

### Test Guidelines

- Write meaningful tests, not meaningless ones
- Test business logic, not trivial getters/setters
- Use fixtures for test data
- Mock external dependencies (database, Redis, etc.)
- Follow the Arrange-Act-Assert pattern

## Code Conventions

### Frontend (React + TypeScript + Tailwind)

- Use functional components with hooks
- Type all props and state
- Use Tailwind utilities for styling
- Keep components focused and reusable
- ESLint and Prettier enforced

### Backend (FastAPI + Python)

- Use type hints for all function signatures
- Follow PEP 8 style guidelines
- Use Pydantic models for request/response validation
- Keep business logic in services, not in route handlers
- Ruff for linting (configured with 88-char line length)
- Docstrings for all public functions

### Git Workflow

1. Create feature branch from `main`: `git checkout -b feature/foo`
2. Make changes and commit: `git commit -m "feat: add foo"`
3. Push branch: `git push origin feature/foo`
4. Create Pull Request targeting `main`
5. Code review required before merge
6. All CI checks must pass

## Docker Commands

```bash
# Start development environment
make docker-up

# Stop development environment
make docker-down

# View logs
make docker-logs

# Rebuild images
make docker-up --build  # or: docker compose up --build

# Run specific service
docker compose up backend   # Start only backend
docker compose up frontend  # Start only frontend
```

## CI/CD Pipeline

The GitHub Actions workflow (`.github/workflows/ci.yml`) runs on:
- Pull requests targeting `main`
- Pushes to `main`

Jobs:
- **frontend**: Install deps, lint, type-check, test, build
- **backend**: Install deps, lint, test
- **docker**: Validate compose config, build images

Secrets are not required for the initial CI setup.