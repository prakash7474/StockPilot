# StockPilot

Smart Retail Inventory & Loss Prevention Platform

## Problem Statement

Retail businesses need comprehensive inventory management, loss prevention, and product lifecycle risk analysis.

## Main Features

- Product & inventory management with batch tracking
- Expiry and spoilage risk analysis
- Slow-moving and dead-stock identification
- Intelligent discount recommendations
- Sales and inventory analytics
- Role-based access (admin, manager, cashier)
- Single store MVP with multi-store architecture

## Technology Stack

**Frontend**: React, TypeScript, Vite, Tailwind CSS, Recharts, Vitest, ESLint

**Backend**: FastAPI, SQLAlchemy 2, PostgreSQL, Alembic, Pydantic, Pytest, Ruff

**Infrastructure**: Docker, Docker Compose, GitHub Actions, Redis, Celery

## Architecture

Modular Monolith - single deployable unit with clear module boundaries, designed for future multi-store expansion.

## Quick Start

```bash
make docker-up
# Frontend: http://localhost:5173
# Backend API: http://localhost:8000
```

## Documentation

See docs/ directory for detailed documentation including:
- Product Requirements
- Architecture decision records (ADRs)
- Database design
- API conventions
- Development guide
- Sprint roadmap