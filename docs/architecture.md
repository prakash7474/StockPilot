# StockPilot Architecture Documentation

## Overview

StockPilot is architected as a **Modular Monolith** - a single deployable application with clear internal module boundaries. This approach balances simplicity with scalability, avoiding the operational overhead of microservices while providing a clear path to multi-store expansion.

## High-Level Architecture

```
+----------------------+         +----------------------+
|  Frontend (React)    | <-----> |  Backend (FastAPI)   |
+----------------------+         +----------------------+
         |                            |
         | HTTP/HTTPS                 | PostgreSQL
         |                          +----------------------+
         |                            |  SQLAlchemy ORM        |
         |                            +----------------------+
         |                              | Redis                  |
         |                              |  Cache / Broker        |
         +----------------------------+----------------------+
                                  |
                                Docker Compose
                                  +----------------------+
                                  |  frontend            |
                                  |  backend             |
                                  |  postgres            |
                                  |  redis               |
                                  |  worker (Celery)     |
                                  +----------------------+
```

## Module Structure

The backend is organized into functional modules:

```
backend/app/
├── main.py          # Application entry point
├── core/           # Configuration, settings
├── models/         # SQLAlchemy models
├── api/            # FastAPI route endpoints
│   └── v1/         # Versioned API routes
├── services/       # Business logic services
├── schemas/        # Pydantic schemas
└── utils/          # Utility functions
```

## Key Design Decisions

### 1. Modular Monolith vs Microservices

**Why Modular Monolith?**
- Simpler to develop, test, and deploy
- Single database, single deployment
- Avoids distributed system complexity
- Future multi-store expansion supported through module boundaries
- When scaling becomes necessary, can evolve to microservices

**When to transition to microservices?**
- When store isolation becomes a business requirement
- When different stores need different technology stacks
- When team size grows beyond can comfortably manage a monolith

### 2. PostgreSQL

**Why PostgreSQL?**
- Robust and reliable with excellent ACID compliance
- Rich feature set: JSONB, full-text search, geometric types
- Strong ecosystem and community support
- Excellent performance for retail inventory workloads
- Native support for geographical data (future POS mapping)

### 3. FastAPI

**Why FastAPI?**
- Automatic API documentation (OpenAPI/Swagger)
- Built-in request validation with Pydantic
- Asynchronous support for I/O-bound operations
- High performance (comparable to Node.js, Go)
- Type safety with Python type hints

### 4. Docker Compose

**Why Docker Compose?**
- Local development environment that mirrors production
- All services (frontend, backend, database, Redis) in one command
- Easy to start, stop, and reproduce environments
- Volume persistence for databases
- No need for complex Kubernetes setup at this stage

### 5. Single-Store MVP

**Why begin with single store?**
- Validates core business value quickly
- Avoids premature complexity of multi-tenant architecture
- Easier to debug and iterate
- Can expand to multi-store with minimal refactoring

**Multi-store architecture design:**
- Store ID on all relevant tables (soft multi-tenancy)
- Centralized configuration with store-specific overrides
- Future: separate databases per store or schema-per-store

## Technology Stack Details

### Frontend

| Technology | Purpose |
|------------|---------|
| React 18 | UI library |
| TypeScript | Type safety |
| Vite | Dev server and build |
| Tailwind CSS | Utility-first styling |
| Recharts | Charts and graphs |
| Vitest | Testing |
| ESLint | Linting |

### Backend

| Technology | Purpose |
|------------|---------|
| FastAPI | Web framework |
| SQLAlchemy 2 | ORM |
| PostgreSQL | Database |
| Alembic | Migrations |
| Pydantic | Validation |
| Redis | Cache/broker |
| Pytest | Testing |
| Ruff | Linting |

### Infrastructure

| Technology | Purpose |
|------------|---------|
| Docker | Containerization |
| Docker Compose | Development orchestration |
| GitHub Actions | CI/CD |
| Terraform | Future infrastructure provisioning |
| Prometheus | Future monitoring |
| Grafana | Future dashboards |

## Data Flow

1. User interacts with Frontend (React)
2. Frontend calls Backend API (REST/JSON)
3. Backend validates input with Pydantic
4. Backend performs database operations with SQLAlchemy
5. Responses returned through API to Frontend
6. Health checks and background tasks use Redis

## Security Considerations

- CORS configuration via environment variables
- Passwords never stored in plain text (hashed with bcrypt in Sprint 2)
- No credentials exposed in health endpoint responses
- Environment-based configuration (no hardcoded secrets)
- Centralized error handling to avoid information leakage

## Future Roadmap Considerations

- Multi-tenant architecture for multi-store support
- Celery for background task processing (inventory updates, risk assessments)
- Redis caching for frequent queries
- GraphQL API as alternative to REST
- OAuth2 authentication (Sprint 2)
- WebSocket real-time updates
- Kubernetes deployment (Sprint 7+)