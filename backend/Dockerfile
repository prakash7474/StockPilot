FROM python:3.12-alpine AS builder

WORKDIR /app

COPY pyproject.toml ./
RUN pip install --no-cache-dir --upgrade pip

COPY . .
RUN pip install --no-cache-dir -e .

FROM python:3.12-alpine AS runtime

WORKDIR /app

COPY --from=builder /app /app

EXPOSE 8000

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    VITE_API_URL=http://localhost:8000/api/v1

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]