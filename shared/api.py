"""Common transport defaults for the two independent API processes."""

import os
from contextlib import asynccontextmanager
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from shared.database import connect

ROOT = Path(__file__).resolve().parents[1]


@asynccontextmanager
async def lifespan(app):
    app.state.engine = connect(ROOT / os.getenv("DATABASE_PATH", "database/summit.sqlite3"))
    try:
        yield
    finally:
        app.state.engine.dispose()


def create_app(name):
    load_dotenv(ROOT / ".env")
    app = FastAPI(title=f"Summit Supply | {name}", lifespan=lifespan)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[os.getenv("STOREFRONT_ORIGIN", "http://localhost:5173")],
        allow_methods=["GET", "POST"],
        allow_headers=["Content-Type", "Idempotency-Key"],
    )

    @app.middleware("http")
    async def secure_response(request, call_next):
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Cache-Control"] = "no-store"
        return response

    @app.exception_handler(RequestValidationError)
    async def validation_error(request, exc):
        details = [
            {"field": ".".join(map(str, e["loc"])), "reason": e["type"]} for e in exc.errors()
        ]
        return JSONResponse(
            {
                "code": "INVALID_INPUT",
                "message": "Check the highlighted fields.",
                "details": details,
            },
            status_code=422,
        )

    return app
