from datetime import timedelta

from sqlalchemy import select

from shared.models import products as p
from shared.models import variants as v


class Conflict(Exception):
    def __init__(self, code, message, details=None, status=409):
        self.body = {"code": code, "message": message, "details": details}
        self.status = status


def fee(subtotal, method):
    return 1500 if method == "express" else (700 if subtotal < 10000 else 0)


def delivery(day, method):
    left = 2 if method == "express" else 5
    while left:
        day += timedelta(days=1)
        if day.weekday() < 5:
            left -= 1
    return day.isoformat()


def payment(method):
    if method == "visa_0002":
        raise Conflict(
            "DECLINED", "Payment declined. Go back and choose another demo card.", status=422
        )
    if method == "mastercard_9999":
        raise Conflict(
            "PROCESSING_ERROR",
            "Payment processing failed. Go back and select another demo card.",
            status=503,
        )


def quote(conn, data, submit=False):
    items = []
    changed = False
    for item in data.items:
        row = conn.execute(
            select(v.c.stock, v.c.size_code, p.c.name, p.c.image_path, p.c.price_cents)
            .select_from(v.join(p))
            .where(v.c.id == item.variant_id)
        ).first()
        if not row:
            raise Conflict(
                "UNKNOWN_VARIANT",
                "Remove the unavailable item from your cart.",
                {"variant_id": item.variant_id},
                422,
            )
        label = row.name + (" · " + row.size_code if row.size_code != "DEFAULT" else "")
        if submit and row.stock < item.quantity:
            raise Conflict(
                "STOCK_CHANGED",
                f"{label} has only {row.stock} available. Update your cart.",
                {"variant_id": item.variant_id, "available": row.stock},
            )
        line = dict(
            **item.model_dump(),
            product_name=row.name,
            image_path=row.image_path,
            size_code=row.size_code,
            available=row.stock,
            unit_price_cents=row.price_cents,
            line_total_cents=item.quantity * row.price_cents,
        )
        if submit and row.price_cents != item.reviewed_unit_price_cents:
            changed = True
        items.append(line)
    subtotal = sum(i["line_total_cents"] for i in items)
    cost = fee(subtotal, data.shipping_method)
    result = {
        "items": items,
        "subtotal_cents": subtotal,
        "shipping_cents": cost,
        "total_cents": subtotal + cost,
    }
    if changed:
        raise Conflict(
            "PRICE_CHANGED", "Prices changed. Check the revised total and confirm again.", result
        )
    return result
