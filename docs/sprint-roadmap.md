# StockPilot Sprint Roadmap

## Sprint 0: Project Foundation
- Repository structure setup
- Frontend (React + TypeScript + Vite + Tailwind)
- Backend (FastAPI + SQLAlchemy + PostgreSQL)
- Docker development environment
- CI/CD pipeline (.github/workflows/ci.yml)
- Documentation foundation (README, api-conventions, ER diagram)
- Environment configuration (.env.example)
- Testing foundation
- Acceptance: All foundation pieces in place, CI passing

## Sprint 1: UI Foundation & Store Visualization (complete)
- Application shell with sidebar, top bar and responsive mobile drawer
- Design tokens and reusable UI primitives
- Interactive overview dashboard with demo data
- Phase 1: Store Overview with 2.5D isometric multi-floor model and URL state
- Phase 2: Floor Exploration with 2D floor plan and zone inspection
- Phase 3: Product Discovery with search, location hierarchy, clothing variants and grocery batches
- Phase 4: Store Builder with validation, preview and local browser persistence
- Phase 5: Franchise overview with branch switching and branch-specific data
- Frontend testing, linting, type checking and production build
- Acceptance: all five phases implemented and verified (11 test files, 87 tests). Demo-data frontend only; backend, authentication and product CRUD remain in Sprint 2. See docs/sprint-reports/sprint-1.md

## Sprint 2: Authentication and Product Management
- JWT authentication (Sprint 2 goal)
- Login/Register pages
- Role-based access control
- Product CRUD operations
- Category management
- Supplier management
- Replace Inventory and Suppliers placeholders with real pages
- Acceptance: Users can authenticate, authorized access to product management

## Sprint 3: Inventory and Batch Management
- Inventory dashboard
- Product batch tracking
- Expiry date management
- Stock level alerts
- Stock movement logging
- Acceptance: Batch tracking works, expiry alerts shown

## Sprint 4: Billing and POS
- Point of Sale interface
- Sales transaction recording
- Payment processing
- Sale item selection
- Receipt generation
- Acceptance: Sales can be recorded and payments processed

## Sprint 5: Risk Analysis and Intelligent Discounts
- Risk assessment engine
- Expiry risk scoring
- Slow-moving stock identification
- Automatic discount recommendations
- Risk dashboard
- Acceptance: Risk scores calculated, discount recommendations displayed

## Sprint 6: Analytics and Business Intelligence
- Sales analytics dashboard
- Inventory turnover metrics
- Product performance reports
- Export functionality (CSV, Excel)
- Trend analysis
- Acceptance: Analytics reports generated, data export works

## Sprint 7: DevOps and Cloud Deployment
- Kubernetes deployment manifests
- Cloud provider setup (AWS/GCP/Azure)
- Domain and SSL configuration
- Monitoring and alerting setup
- Backup and recovery procedures
- Acceptation: Application deployed to cloud, monitoring active

## Sprint 8: Monitoring and Production Readiness
- Prometheus metrics integration
- Grafana dashboards
- Log aggregation (ELK or similar)
- Alerting rules
- Performance optimization
- Disaster recovery testing
- Acceptance: Production-grade monitoring, all critical issues resolved