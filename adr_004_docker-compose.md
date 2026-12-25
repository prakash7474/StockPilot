# ADR-004: Docker Compose for Development

## Status: Accepted

## Context

We need to choose the container orchestration approach for local development of StockPilot.

## Decision

Choose **Docker Compose** for local development environment orchestration.

## Rationale

- **Single command**: `docker compose up` starts all services (frontend, backend, PostgreSQL, Redis)
- **Development parity**: Environment matches production Docker deployment
- **Volume persistence**: Database data persists across container restarts
- **Service dependencies**: Automatic waiting for dependent services to be ready
- **No Kubernetes complexity**: Avoids over-engineering for local development
- **Cost-effective**: No need for additional orchestration infrastructure
- **Easy onboarding**: New developers can start with one command

## Consequences

### Positive
- One-command setup for entire development environment
- Consistent environment across team members
- Easy to stop/start/restart services
- Mirrors production deployment (Docker → Kubernetes)
- Built-in health checks for services

### Negative
- Not suitable for production orchestration (Kubernetes needed for that)
- Limited scaling options compared to orchestrators
- Single-host focused (multi-host with docker-compose -x experimental)

## Alternatives Considered

- **Kubernetes**: Overkill for local development, complex setup, high overhead
- **Docker Compose v2**: Same as chosen, but we specified v3.9 format
- **Docker alone**: Would need manual network setup, dependency management, and volume configuration
- **Dev containers**: Good alternative, but Docker Compose more flexible for this use case

## Migration Path

When scaling beyond single-host, Docker Compose configurations can be converted to Kubernetes manifests (Helm charts, Kustomize). The service definitions and environment variable patterns will translate directly.