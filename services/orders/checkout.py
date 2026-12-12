from datetime import datetime
from uuid import uuid4
from zoneinfo import ZoneInfo

from sqlalchemy import select, update

from shared.models import customers, lines, orders, payments, products, shipping, variants

from .pricing import Conflict, delivery, payment, quote


def save(c, table, **values):
    return c.execute(table.insert().values(**values)).inserted_primary_key[0]


def receipt(c, order, data):
    def read(table, pk):
        return c.execute(select(table).where(table.c.id == pk)).mappings().one()

    customer = read(customers, order.customer_id)
    address = read(shipping, order.shipping_info_id)
    method = read(payments, order.payment_info_id).demo_method
    rows = c.execute(
        select(lines, products.c.image_path)
        .select_from(lines.join(variants).join(products))
        .where(lines.c.order_id == order.id)
        .order_by(lines.c.id)
    ).all()
    reviewed = {i.variant_id: (i.quantity, i.reviewed_unit_price_cents) for i in data.items}
    if (
        reviewed != {r.variant_id: (r.quantity, r.unit_price_cents) for r in rows}
        or method != data.demo_method
        or address.method != data.shipping_method
        or any(customer[k] != v for k, v in data.customer.model_dump().items())
        or any(address[k] != v for k, v in data.shipping_address.model_dump().items())
    ):
        raise Conflict(
            "KEY_REUSED",
            "This purchase already completed with different details. Check your original order before starting another.",
        )
    return {
        "confirmation_number": order.confirmation_number,
        "created_at": order.created_at,
        "shipping_address": data.shipping_address.model_dump(),
        "full_name": customer.full_name,
        "estimated_delivery_date": address.estimated_delivery_date,
        "shipping_method": address.method,
        "masked_payment_method": "Visa •••• 4242"
        if method == "visa_4242"
        else "Mastercard •••• 5555",
        "subtotal_cents": order.subtotal_cents,
        "shipping_cents": order.shipping_cents,
        "total_cents": order.total_cents,
        "items": [
            {
                "variant_id": r.variant_id,
                "product_name": r.product_name,
                "size_code": r.size_code,
                "image_path": r.image_path,
                "quantity": r.quantity,
                "unit_price_cents": r.unit_price_cents,
                "line_total_cents": r.quantity * r.unit_price_cents,
            }
            for r in rows
        ],
    }


def checkout(engine, data, key):
    with engine.begin() as c:
        # Serialize SQLite writers before reading the key, prices or stock.
        c.exec_driver_sql("BEGIN IMMEDIATE")
        lookup = select(orders).where(orders.c.submission_key == key)
        previous = c.execute(lookup).first()
        if previous:
            return receipt(c, previous, data), 200
        totals = quote(c, data, submit=True)
        payment(data.demo_method)
        now = datetime.now(ZoneInfo("America/New_York"))
        customer = save(c, customers, **data.customer.model_dump())
        address = save(
            c,
            shipping,
            **data.shipping_address.model_dump(),
            method=data.shipping_method,
            estimated_delivery_date=delivery(now.date(), data.shipping_method),
        )
        reference = save(
            c, payments, demo_method=data.demo_method, mock_reference="MOCK-" + uuid4().hex
        )
        items = totals.pop("items")
        oid = save(
            c,
            orders,
            customer_id=customer,
            shipping_info_id=address,
            payment_info_id=reference,
            confirmation_number=f"SS-{now.year}-{uuid4().hex[:6].upper()}",
            submission_key=key,
            created_at=now.isoformat(),
            **totals,
        )
        for item in items:
            qty = item["quantity"]
            result = c.execute(
                update(variants)
                .where(variants.c.id == item["variant_id"], variants.c.stock >= qty)
                .values(stock=variants.c.stock - qty)
            )
            if result.rowcount != 1:
                raise Conflict("STOCK_CHANGED", "Availability changed. Check your cart.", item)
            save(
                c,
                lines,
                order_id=oid,
                **{
                    k: item[k]
                    for k in (
                        "variant_id",
                        "product_name",
                        "size_code",
                        "quantity",
                        "unit_price_cents",
                    )
                },
            )
        return receipt(c, c.execute(lookup).one(), data), 201
