"""Read a consistent snapshot of the catalog, including zero-stock sizes."""

import json
from typing import Annotated

from fastapi import APIRouter, Depends, Query
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from shared.database import session
from shared.models import categories, products, variants

router = APIRouter(prefix="/api/v1/products", tags=["Inventory"])
Database = Annotated[Session, Depends(session)]


class Variant(BaseModel):
    id: int
    size_code: str
    stock: int


class Product(BaseModel):
    id: int
    name: str
    category: str
    price_cents: int
    description: str
    specifications: dict[str, str]
    featured_rank: int | None
    image_path: str
    stock: int = 0
    variants: list[Variant] = []


def catalog(db: Session, *, name: str = "", product_id: int | None = None):
    query = (
        select(
            products,
            categories.c.name.label("category"),
            variants.c.id.label("variant_id"),
            variants.c.size_code,
            variants.c.stock,
        )
        .select_from(products.join(categories).join(variants))
        .order_by(products.c.id, variants.c.id)
    )
    if product_id is not None:
        query = query.where(products.c.id == product_id)
    if name.strip():
        query = query.where(products.c.name.icontains(name.strip(), autoescape=True))
    result: dict[int, Product] = {}
    for row in db.execute(query).mappings():
        key = row["id"]
        if key not in result:
            result[key] = Product(
                id=key,
                name=row["name"],
                category=row["category"],
                price_cents=row["price_cents"],
                description=row["description"],
                specifications=json.loads(row["specifications_json"]),
                featured_rank=row["featured_rank"],
                image_path=row["image_path"],
            )
        result[key].variants.append(
            Variant(id=row["variant_id"], size_code=row["size_code"], stock=row["stock"])
        )
        result[key].stock += row["stock"]
    return list(result.values())


@router.get("", response_model=list[Product])
def list_products(db: Database, name: Annotated[str, Query(max_length=150)] = ""):
    return catalog(db, name=name)


@router.get("/{product_id}", response_model=Product)
def product_details(product_id: int, db: Database):
    items = catalog(db, product_id=product_id)
    if not items:
        return JSONResponse({"code": "NOT_FOUND", "message": "Product not found."}, status_code=404)
    return items[0]
