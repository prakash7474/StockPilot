# ADR-003: FastAPI Backend Framework

## Status: Accepted

## Context

We need to choose the Python web framework for StockPilot's backend API.

## Decision

Choose **FastAPI** as the backend framework.

## Rationale

- **Automatic documentation**: OpenAPI and Swagger UI generated automatically
- **Type safety**: Built on Python type hints, ensuring API contract consistency
- **Performance**: Among the fastest Python frameworks (comparable to Node.js/Go)
- **Built-in validation**: Pydantic for request/response validation
- **Asynchronous support**: Native async/await for I/O-bound operations
- **Active developer experience**: Fast auto-completion, debugging, and type checking
- **SQLAlchemy integration**: First-class support with type safety
- **Growing ecosystem**: Middleware, dependencies, community plugins

## Consequences

### Positive
- Faster API development with automatic documentation
- Type-safe endpoints reducing runtime errors
- Better developer experience with autocomplete and type checking
- Built-in authentication and security utilities
- Easy integration with SQLAlchemy 2 and Pydantic

### Negative
- Slightly smaller ecosystem compared to Django/Flask
- Some Django/Flask patterns not directly applicable
- Middleware system different from traditional WSGI frameworks

## Alternatives Considered

- **Django**: Batteries-included, but heavier, ORM less flexible than SQLAlchemy 2, slower development for API-focused project
- **Flask**: Simpler, but lacks built-in documentation, validation, and async support
- **Starlette**: Core of FastAPI, but lacks some batteries (auth, database) that FastAPI provides