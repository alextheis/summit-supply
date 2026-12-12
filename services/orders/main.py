from fastapi import Header, Request
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError

from shared.api import create_app

from .checkout import checkout
from .pricing import Conflict, quote
from .schemas import Preview, Purchase

app = create_app("orders")


@app.exception_handler(Conflict)
async def conflict(request, exc):
    return JSONResponse(exc.body, status_code=exc.status)


@app.exception_handler(SQLAlchemyError)
async def database_error(request, exc):
    return JSONResponse(
        {"code": "DATABASE_BUSY", "message": "Order service unavailable. Retry the same purchase."},
        status_code=503,
    )


@app.post("/api/v1/orders/preview")
def preview(data: Preview, request: Request):
    with request.app.state.engine.connect() as conn:
        return quote(conn, data)


@app.post("/api/v1/orders", status_code=201)
def submit(
    data: Purchase,
    request: Request,
    idempotency_key: str = Header(min_length=1, max_length=128, pattern=r"^[a-zA-Z0-9_-]+$"),
):
    body, status = checkout(request.app.state.engine, data, idempotency_key)
    return JSONResponse(body, status_code=status)
