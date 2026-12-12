from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError

from services.inventory.products import router
from shared.api import create_app

app = create_app("inventory")
app.include_router(router)


@app.exception_handler(SQLAlchemyError)
async def unavailable(request, exc):
    return JSONResponse(
        {"code": "UNAVAILABLE", "message": "Inventory is temporarily unavailable."}, status_code=503
    )
