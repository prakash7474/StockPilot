# API Conventions

## REST API Naming

- Use plural nouns for resource endpoints: `/api/v1/products`, `/api/v1/sales`
- Use singular nouns for specific resource actions where appropriate
- Resource names should be lowercase and use kebab-case or snake_case

## HTTP Methods

| Method | Purpose | Example |
|--------|---------|---------|
| `GET` | Retrieve resources | `GET /api/v1/products` |
| `POST` | Create new resource | `POST /api/v1/products` |
| `GET` | Retrieve single resource | `GET /api/v1/products/{id}` |
| `PUT` | Full update of resource | `PUT /api/v1/products/{id}` |
| `PATCH` | Partial update of resource | `PATCH /api/v1/products/{id}` |
| `DELETE` | Remove resource | `DELETE /api/v1/products/{id}` |

## Status Codes

| Code | Meaning | Usage |
|------|---------|-------|
| `200` | OK | Successful GET request |
| `201` | Created | Successful POST request |
| `204` | No Content | Successful DELETE request |
| `400` | Bad Request | Invalid input validation |
| `401` | Unauthorized | Missing or invalid authentication |
| `403` | Forbidden | authenticated but not authorized |
| `404` | Not Found | Resource does not exist |
| `422` | Unprocessable Entity | Validation error |
| `500` | Internal Server Error | Unexpected server error |

## Pagination

- Use `page` and `per_page` query parameters
- Default: `page=1`, `per_page=50`
- Maximum `per_page`: 100

Example: `GET /api/v1/products?page=2&per_page=25`

Response includes:
- `data`: array of resources
- `page`: current page number
- `per_page`: items per page
- `total`: total number of items
- `total_pages`: total number of pages
- `links`: `{prev, next}` URLs (when applicable)

## Validation Errors

Response format for validation errors:
```json
{
  "detail": "Validation error",
  "errors": [
    {
      "loc": ["body", "field_name"],
      "msg": "Field required",
      "type": "value_error.missing"
    }
  ]
}
```

## Authentication (Planned for Sprint 2)

- JWT-based authentication
- Tokens issued via `/api/v1/auth/token`
- Bearer token in `Authorization: Bearer <token>` header
- Scope-based access control
- Passwords hashed with bcrypt

## API Versioning

- URL-based versioning: `/api/v1/...`, `/api/v2/...`
- Major version increments for breaking changes
- Minor version increments for non-breaking additions

## Health Endpoints

- `GET /health/live` - Confirms application process is running
- `GET /health/ready` - Verifies dependencies (PostgreSQL, Redis) are available

## Request/Response Conventions

- All timestamps in ISO 8601 format
- Use JSON for all request/response bodies
- Error responses always include `detail` field
- Success responses use consistent field naming