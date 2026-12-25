# ADR-001: Modular Monolith Architecture

## Status: Accepted

## Context

We need to choose the architecture for StockPilot. Options include:
1. Microservices (Kubernetes, Docker Swarm, etc.)
2. Modular Monolith (single deployable unit with internal modules)
3. Monolith (single codebase, no clear module boundaries)

## Decision

Choose **Modular Monolith** architecture.

## Rationale

- **Simpler than microservices**: Single deployment, single database, no distributed system complexity
- **More structured than monolith**: Clear module boundaries, separated concerns, easier to maintain
- **Future-proof**: Designed for multi-store expansion without refactoring to distributed systems
- **Faster development**: No need for inter-service communication infrastructure
- **Easier debugging**: End-to-end request flow within single process
- **Cost-effective**: Lower operational overhead, fewer resources needed

## Consequences

### Positive
- Faster time-to-market
- Lower infrastructure costs
- Simpler debugging and monitoring
- Easier team coordination
- Can evolve to microservices later if needed

### Negative
- Single point of failure (database, application)
- Scaling limits (horizontal scaling more complex than microservices)
- Larger codebase over time

## Migration Path

If the application outgrows the modular monolith, it can be refactored into microservices module by module, starting with store isolation.