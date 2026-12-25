# ADR-005: Single-Store MVP

## Status: Accepted

## Context

We need to decide whether to start with a single-store or multi-store architecture for StockPilot's initial MVP.

## Decision

Begin with **single-store MVP** and design for future multi-store expansion.

## Rationale

- **Faster time-to-market**: Core business value delivered quickly without multi-tenant complexity
- **Simpler debugging**: Isolated environment, easier to identify issues
- **Lower initial complexity**: Fewer data isolation concerns, simpler UI
- **Validated learning**: Validate the core problem/solution fit before expanding
- **Lower initial costs**: Less infrastructure, simpler deployment
- **Easier onboarding**: New developers can understand the full system quickly

## Multi-Store Design for Future

Even though starting single-store, design with multi-tenancy in mind:

### Store ID Pattern
- All inventory entities include `store_id` foreign key
- Queries naturally filter by store unless explicitly querying across stores
- Reports can aggregate across all stores or filter by specific store

### Configuration Branching
- Store-specific settings (pricing, discounts, alerts) stored per-store
- Central corporate configuration with store overrides
- Future: separate databases or schema-per-store when needed

### API Design
- `/api/v1/store/{store_id}/...` pattern for store-specific resources
- Global endpoints `/api/v1/...` for corporate-wide data
- Permission model: store-level and role-level access

### Database Design
- All tables have `store_id` column (except core reference data like users, categories when store-independent)
- Indexes include `store_id` for query performance
- Row-level security considerations for future implementation

## Consequences

### Positive
- Quick MVP delivery
- Lower initial risk and cost
- Clear path to multi-store expansion
- Easier initial onboarding
- Foundation for future growth

### Negative
- Early users may need migration path later
- Some features may need redesign for multi-store (e.g., reporting)
- Initial market may be limited to single-store type

## Decision Timeline

- **Sprint 0-2**: Validate single-store MVP
- **Sprint 3-4**: Core inventory features proven
- **Sprint 5**: Begin multi-store planning and architecture enhancements
- **Sprint 6+**: Multi-store expansion if market demand warrants

## Related ADRs

- ADR-001 (Modular Monolith): Supports single-store start with multi-store extension path
- ADR-002 (PostgreSQL): Store_id pattern implemented via column on all relevant tables
- ADR-004 (Docker Compose): Single-store setup simpler, multi-store adds configuration complexity