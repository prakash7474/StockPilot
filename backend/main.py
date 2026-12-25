from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import uvicorn
import os

app = FastAPI(
    title="StockPilot API",
    description="Smart Retail Inventory & Loss Prevention Platform",
    version="0.1.0",
)

# CORS configuration
allowed_origins = os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API v1 routes
from .app_api import router as api_router
app.include_router(api_router)


@app.get("/")
async def root() -> dict:
    return {"message": "StockPilot API", "version": "0.1.0"}


@app.get("/health/live")
async def live() -> dict:
    """Liveness endpoint - confirms the application process is running."""
    return {"status": "alive", "service": "stockpilot-backend"}


@app.get("/health/ready")
async def ready() -> dict:
    """Readiness endpoint - verifies that required dependencies are available."""
    from .app_db import engine, SessionLocal, Base
    
    # Try to connect to PostgreSQL
    db = SessionLocal()
    try:
        db.execute("SELECT 1")
        pg_status = "available"
    except Exception:
        pg_status = "unavailable"
    finally:
        db.close()
    
    # Check Redis
    redis_status = "unavailable"
    try:
        import redis
        r = redis.Redis(host=settings.REDIS_HOST, port=settings.REDIS_PORT, db=settings.REDIS_DB)
        r.ping()
        redis_status = "available"
    except Exception:
        pass
    
    return {
        "status": "ready" if pg_status == "available" else "degraded",
        "service": "stockpilot-backend",
        "dependencies": {
            "postgresql": pg_status,
            "redis": redis_status
        }
    }


@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    """Centralized error handling."""
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error", "error": str(exc)},
    )


if __name__ == "__main__":
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
    )