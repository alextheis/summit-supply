"""Transactional evidence using isolated, freshly seeded SQLite files."""

from concurrent.futures import ThreadPoolExecutor
from threading import Barrier

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import text

from services.orders.main import app
from shared.models import metadata


@pytest.fixture
def clients(db, monkeypatch):
    monkeypatch.setenv("DATABASE_PATH", str(db.url.database))
    # Both requests are served in separate worker threads, each with a connection.
    with TestClient(app) as client:
        yield client


def line(db, product, size="DEFAULT"):
    with db.connect() as conn:
        row = conn.execute(
            text("""SELECT v.id, p.price_cents FROM PRODUCT_VARIANT v
        JOIN PRODUCT p ON p.id=v.product_id WHERE p.name=:name AND v.size_code=:size"""),
            {"name": product, "size": size},
        ).one()
        return {"variant_id": row.id, "quantity": 1, "reviewed_unit_price_cents": row.price_cents}


def snapshot(db):
    with db.connect() as c:
        return {
            table.name: c.execute(table.select().order_by(table.c.id)).all()
            for table in metadata.sorted_tables
        }


def send(api, items, key="race"):
    return api.post(
        "/api/v1/orders",
        headers={"Idempotency-Key": key},
        json={
            "items": items,
            "shipping_method": "standard",
            "demo_method": "visa_4242",
            "customer": {
                "full_name": "Casey Demo",
                "email": "casey@example.com",
                "phone": "6145550199",
            },
            "shipping_address": {
                "street": "10 Example St",
                "city": "Columbus",
                "state": "OH",
                "zip": "43215",
            },
        },
    )


@pytest.mark.parametrize(
    ("product", "size"), [("Rechargeable Headlamp", "DEFAULT"), ("Alpine Fleece Jacket", "M")]
)
def test_competing_last_unit(db, clients, product, size):
    item = line(db, product, size)
    before = snapshot(db)
    gate = Barrier(2, timeout=6)

    def buy(i):
        gate.wait()
        return send(clients, [item], f"buyer-{i}")

    with ThreadPoolExecutor(2) as pool:
        results = list(pool.map(buy, [0, 1]))
    assert sorted(r.status_code for r in results) == [201, 409]
    rejected = next(r for r in results if r.status_code == 409)
    assert rejected.json()["details"] == {"variant_id": item["variant_id"], "available": 0}
    after = snapshot(db)
    for table in (
        "CUSTOMER",
        "SHIPPING_INFO",
        "PAYMENT_INFO",
        "CUSTOMER_ORDER",
        "CUSTOMER_ORDER_LINE_ITEM",
    ):
        assert len(after[table]) == len(before[table]) + 1
    for old, new in zip(before["PRODUCT_VARIANT"], after["PRODUCT_VARIANT"], strict=True):
        assert new.stock == old.stock - int(old.id == item["variant_id"])
    if size == "M":
        large = line(db, product, "L")["variant_id"]
        assert next(v.stock for v in after["PRODUCT_VARIANT"] if v.id == large) == 6


def test_stale_multiline_and_lost_response(db, clients):
    lamp = line(db, "Rechargeable Headlamp")
    pack = line(db, "Ridgeline 28L Daypack")
    before = snapshot(db)
    preview = clients.post(
        "/api/v1/orders/preview",
        json={
            "shipping_method": "standard",
            "items": [{"quantity": 1, "variant_id": i["variant_id"]} for i in [pack, lamp]],
        },
    )
    assert preview.status_code == 200 and before == snapshot(db)
    first = send(clients, [lamp])
    assert first.status_code == 201
    completed = snapshot(db)
    failed = send(clients, [pack, lamp], "independent")
    assert failed.status_code == 409 and failed.json()["code"] == "STOCK_CHANGED"
    assert completed == snapshot(db)
    replay = send(clients, [lamp])
    assert replay.status_code == 200 and replay.json() == first.json()
    assert send(clients, [pack]).json()["code"] == "KEY_REUSED"
    assert snapshot(db) == completed


def test_busy_is_retryable(db, clients):
    item = line(db, "Rechargeable Headlamp")
    before = snapshot(db)
    with db.connect() as lock:
        lock.exec_driver_sql("BEGIN IMMEDIATE")
        response = send(clients, [item])
        assert response.status_code == 503 and response.json()["code"] == "DATABASE_BUSY"
    assert before == snapshot(db)
    assert send(clients, [item]).status_code == 201


def test_late_stock_conflict_rolls_back_every_table(db, clients):
    items = [line(db, "Ridgeline 28L Daypack"), line(db, "Rechargeable Headlamp")]
    # In this disposable file, simulate a conditional update affecting zero rows.
    with db.begin() as c:
        c.exec_driver_sql("""CREATE TRIGGER simulate_conflict BEFORE UPDATE ON PRODUCT_VARIANT
        WHEN (SELECT COUNT(*) FROM CUSTOMER_ORDER_LINE_ITEM)=1 BEGIN SELECT RAISE(IGNORE); END""")
    before = snapshot(db)
    result = send(clients, items)
    assert result.status_code == 409
    assert result.json()["details"]["variant_id"] == items[1]["variant_id"]
    assert before == snapshot(db)


def test_invalid_items_are_atomic(db, clients):
    item = line(db, "Rechargeable Headlamp")
    before = snapshot(db)
    for items in [
        [],
        [dict(item, variant_id=99999)],
        [item, dict(item, reviewed_unit_price_cents=0)],
    ]:
        assert send(clients, items).status_code == 422
        assert snapshot(db) == before
