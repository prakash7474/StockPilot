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

## Current Status

- **Sprint 0 (complete):** project foundation, backend models, Docker and documentation.
- **Sprint 1 (complete):** frontend application shell, design system and interactive overview dashboard using local demo data.
- **Phase 1 (complete):** interactive My Store overview with a 2.5D isometric multi-floor store model, floor selection and demonstration store configurations (supermarket, clothing, electronics). See `docs/phase-reports/phase-1-store-overview.md`.
- **Phase 2 (complete):** interactive top-down floor exploration with floor navigation, 2D floor plans, aisle/rack/shelf/counter/storage locations, department and location selection, stock-status visuals and legend, breadcrumb navigation and responsive behaviour. See `docs/phase-reports/phase-2-floor-exploration.md`.
- **Phase 3 (complete):** product discovery with search by name, SKU, barcode and category, product details, exact physical location hierarchy, clothing variant selection with visual swatches, grocery batch and expiry information, and responsive accessible layouts. See `docs/phase-reports/phase-3-product-discovery.md`.
- **Phase 4 (complete):** vendor-facing Store Builder with a six-step setup wizard, visual layout editor, five store-format templates, product and variant location mapping, preview, and local browser persistence. See `docs/phase-reports/phase-4-store-builder.md`.
- **Phase 5 (complete):** franchise branch selector and overview, three distinct branch examples, polished supermarket and clothing layouts, mobile product discovery, floor selection and clothing variant patterns, and connected store visualization and builder journeys. See `docs/phase-reports/phase-5-franchise-experience.md`.
- Backend features, authentication and CRUD are not implemented yet. Dashboard pages for future sprints are clearly labelled placeholders.

See `docs/sprint-reports/sprint-1.md` for the Sprint 1 report and screenshots.

## Sprint 1 Routes

| Route | Page |
|---|---|
| `/` | Overview dashboard (demo data) |
| `/store` | Store Overview with 2.5D isometric floor model; query `store`, `floor` |
| `/store/floors/:floorId` | Floor Exploration with 2D floor plan; query `store`, `dept`, `zone` |
| `/inventory` (aliases `/products`, `/product-discovery`) | Product Discovery; query `product`, `search` |
| `/store-builder` (aliases `/builder`, `/configure-store`) | Store Builder wizard; query `step`, `template` |
| `/franchise` (aliases `/branches`, `/franchise/overview`) | Franchise overview; query `branch` |
| Other sidebar items | Clearly labelled future-sprint placeholders |

Sprint 1 uses local demo fixtures only. No backend, authentication or database persistence is connected. Store Builder configurations are saved only in the browser (`localStorage`, key `stockpilot.store-builder.v1`) and are not sent to a server.

## Technology Stack

**Frontend**: React, TypeScript, Vite, Tailwind CSS, Recharts, Vitest, Testing Library, ESLint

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

### Frontend without Docker

```bash
cd frontend
npm install
npm run dev       # http://localhost:5173
npm run lint
npm run type-check
npm test
npm run build
```

The Sprint 1 frontend runs fully on local demo data. No backend is required.

## Design

Figma design file: [StockPilot UI (Untitled)](https://www.figma.com/design/d6V6cFd97pNvaqx9s2zK5F/Untitled?node-id=0-1&m=dev)

## Documentation

See docs/ directory for detailed documentation including:
- Product Requirements
- Architecture decision records (ADRs)
- Database design
- API conventions
- Development guide
- Sprint roadmap
- Sprint reports (starting with `docs/sprint-reports/sprint-1.md`)
- Phase reports (`docs/phase-reports/phase-1-store-overview.md` to `phase-5-franchise-experience.md`)
