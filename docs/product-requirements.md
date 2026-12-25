# Product Requirements Document - StockPilot Sprint 0

## Product Vision

StockPilot is a smart retail inventory and loss prevention platform designed for supermarkets, grocery stores, and apparel retailers. The platform will eventually provide complete inventory management, expiry tracking, and intelligent restocking recommendations.

## Sprint 0 Goals

Foundational engineering setup including:
- Repository structure
- Frontend (React + TypeScript + Vite + Tailwind)
- Backend (FastAPI + SQLAlchemy + PostgreSQL)
- Docker development environment
- CI/CD pipeline
- Documentation foundation

## Success Criteria for Sprint 0

- Frontend application starts successfully in development mode
- Backend API with health endpoints works (`/health/live`, `/health/ready`)
- Docker Compose brings up all services (frontend, backend, PostgreSQL, Redis)
- CI pipeline runs successfully on pull requests
- Database models are defined and can be migrated
- Environment configuration is properly documented

## Out of Scope for Sprint 0

- Full dashboard UI
- Inventory features (CRUD operations)
- Authentication and authorization
- Billing/POS functionality
- ML/business logic
- Multi-store support