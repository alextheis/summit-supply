from concurrent.futures import ThreadPoolExecutor

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import text

from services.orders.main import app

URL = "/api/v1/orders"


@pytest.fixture
def api(db, monkeypatch):
    monkeypatch.setenv("DATABASE_PATH", str(db.url.database))
    with TestClient(app) as client:
        yield client


def purchase():
    return {
        "items": [{"variant_id": 1, "quantity": 1, "reviewed_unit_price_cents": 8999}],
        "shipping_method": "standard",
        "customer": {
            "full_name": "Alex Morgan",
            "email": "alex@example.com",
            "phone": "(614) 555-0123",
        },
        "shipping_address": {
            "street": "123 Trail Lane",
            "city": "Columbus",
            "state": "OH",
            "zip": "43215-1234",
        },
        "demo_method": "visa_4242",
    }


def send(api, data, key="test-order-123"):
    return api.post(URL, json=data, headers={"Idempotency-Key": key})


def counts(db):
    with db.connect() as c:
        return [
            c.scalar(text("select count(*) from " + t))
            for t in [
                "customer",
                "shipping_info",
                "payment_info",
                "customer_order",
                "customer_order_line_item",
            ]
        ] + [c.scalar(text("select sum(stock) from product_variant"))]


def test_preview_price_and_replay(api, db):
    before = counts(db)
    result = api.post(
        URL + "/preview",
        json={"items": [{"variant_id": 1, "quantity": 1}], "shipping_method": "standard"},
    )
    assert result.json()["total_cents"] == 9699
    with db.begin() as c:
        c.execute(text("update product set price_cents=10000 where id=1"))
    data = purchase()
    conflict = send(api, data)
    assert conflict.status_code == 409
    assert conflict.json()["details"]["total_cents"] == 10000
    assert counts(db) == before
    data["items"][0]["reviewed_unit_price_cents"] = 10000
    first = send(api, data, "revised-order")
    assert first.status_code == 201
    assert first.json()["confirmation_number"].startswith("SS-")
    retry = send(api, data, "revised-order")
    assert retry.status_code == 200 and first.json() == retry.json()
    data["customer"]["full_name"] = "Other Person"
    assert send(api, data, "revised-order").status_code == 409
    assert counts(db) == [1, 1, 1, 1, 1, 284]


@pytest.mark.parametrize(
    "method,status", [("visa_0002", 422), ("mastercard_9999", 503), ("invalid", 422)]
)
def test_failure(api, db, method, status):
    before = counts(db)
    assert send(api, dict(purchase(), demo_method=method)).status_code == status
    assert counts(db) == before


@pytest.mark.parametrize("qty", [0, -1, 1.5, True, "1"])
def test_quantity(api, db, qty):
    data = purchase()
    data["items"][0]["quantity"] = qty
    assert send(api, data).status_code == 422
    assert counts(db) == [0, 0, 0, 0, 0, 285]


def test_validation(api, db):
    data = purchase()
    data["shipping_address"].update(zip="oops", state="XX", country="CA")
    data["customer"].update(email="x", phone="123")
    result = send(api, data)
    assert result.status_code == 422 and len(result.json()["details"]) >= 5
    assert counts(db) == [0, 0, 0, 0, 0, 285]


@pytest.mark.parametrize("same", [False, True])
def test_race(api, db, same):
    with db.begin() as c:
        c.execute(text("update product_variant set stock=1 where id=1"))
    with ThreadPoolExecutor(2) as pool:
        results = list(
            pool.map(lambda i: send(api, purchase(), f"concurrent-{i}"), [1, 1 if same else 2])
        )
    assert sorted(r.status_code for r in results) == ([200, 201] if same else [201, 409])
    assert counts(db)[:5] == [1] * 5


def test_duplicate_lines_share_stock(api, db):
    data = purchase()
    data["items"] *= 2
    with db.begin() as conn:
        conn.execute(text("update product_variant set stock=1 where id=1"))
    before = counts(db)
    assert send(api, data).status_code == 409
    assert counts(db) == before


def test_partial_write_rollback(api, db):
    before = counts(db)
    with db.begin() as conn:
        conn.exec_driver_sql(
            "CREATE TRIGGER test_abort BEFORE INSERT ON customer_order_line_item BEGIN SELECT RAISE(ABORT,'simulated failure'); END"
        )
    assert send(api, purchase()).status_code == 503
    assert counts(db) == before
