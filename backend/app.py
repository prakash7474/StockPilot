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

allowed_origins = os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root() -> dict:
    return {"message": "StockPilot API", "version": "0.1.0"}


@app.get("/health/live")
async def live() -> dict:
    return {"status": "alive", "service": "stockpilot-backend"}


@app.get("/health/ready")
async def ready() -> dict:
    return {
        "status": "ready",
        "service": "stockpilot-backend",
        "dependencies": {
            "postgresql": "checking",
            "redis": "checking"
        }
    }


@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error", "error": str(exc)},
    )


if __name__ == "__main__":
    uvicorn.run(
        "app.py:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
    )