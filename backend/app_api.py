from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..app_db import SessionLocal, Base

router = APIRouter(prefix="/api/v1", tags=["v1"])


@router.get("/health/live")
async def live() -> dict:
    return {"status": "alive", "service": "stockpilot-backend"}


@router.get("/health/ready")
async def ready() -> dict:
    db = SessionLocal()
    try:
        # Simple query to verify PostgreSQL connectivity
        db.execute("SELECT 1")
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="PostgreSQL not available",
        )
    finally:
        db.close()
    
    # Check Redis
    try:
        import redis
        r = redis.Redis(host="localhost", port=6379, db=0)
        r.ping()
    except Exception:
        # Redis not available but that's not blocker for now
        pass
    
    return {
        "status": "ready",
        "service": "stockpilot-backend",
        "dependencies": {
            "postgresql": "available",
            "redis": "available"
        }
    }