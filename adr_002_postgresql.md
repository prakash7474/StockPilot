# ADR-002: PostgreSQL Database

## Status: Accepted

## Context

We need to choose the relational database for StockPilot's inventory and retail management data.

## Decision

Choose **PostgreSQL** as the primary database.

## Rationale

- **ACID compliance**: Essential for inventory accuracy and financial transactions
- **JSONB support**: Flexible schema for varying product attributes, future-proofing
- **Rich feature set**: Full-text search, geometric types, window functions for analytics
- **Performance**: Excellent performance for retail workloads, connection pooling
- **Ecosystem**: Mature tooling (pgAdmin, Alembic, etc.), large community
- **Cost**: Open source, no licensing fees
- **Integration**: SQLAlchemy 2 has first-class PostgreSQL support

## Consequences

### Positive
- Data integrity for inventory and financial data
- Flexible schema via JSONB for varying product attributes
- Strong community and ecosystem support
- Cost-effective (no licensing)
- Mature migration tooling (Alembic)

### Negative
- Requires database administration knowledge
- Some NoSQL features (flexible schema) not natively available
- Horizontal scaling requires additional architecture (Citus, etc.)

## Alternatives Considered

- **MySQL/MariaDB**: Good alternative, but PostgreSQL's JSONB and advanced features tipped the balance
- **SQLite**: Good for development/testing, but not suitable for multi-user production retail environment
- **MongoDB**: Flexible schema, but lacks ACID compliance for full transactions and doesn't fit the relational inventory model as well