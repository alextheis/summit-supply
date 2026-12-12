from fastapi.testclient import TestClient
from sqlalchemy import text

from services.inventory.main import app as inventory
from services.orders.main import app as orders


def test_two_lines_survive_restart(db, monkeypatch):
    monkeypatch.setenv("DATABASE_PATH", str(db.url.database))
    with TestClient(inventory) as catalog, TestClient(orders) as api:
        products = catalog.get("/api/v1/products").json()
        pack = products[0]
        fleece = next(p for p in products if p["name"] == "Alpine Fleece Jacket")
        medium = next(v for v in fleece["variants"] if v["size_code"] == "M")
        data = {
            "items": [
                {
                    "variant_id": pack["variants"][0]["id"],
                    "quantity": 2,
                    "reviewed_unit_price_cents": pack["price_cents"],
                },
                {
                    "variant_id": medium["id"],
                    "quantity": 1,
                    "reviewed_unit_price_cents": fleece["price_cents"],
                },
            ],
            "shipping_method": "express",
            "demo_method": "mastercard_5555",
            "customer": {
                "full_name": "Alex Morgan",
                "email": "alex@example.com",
                "phone": "6145550123",
            },
            "shipping_address": {
                "street": "123 Trail Lane",
                "city": "Columbus",
                "state": "OH",
                "zip": "43215",
            },
        }
        headers = {"Idempotency-Key": "persist-order"}
        result = api.post("/api/v1/orders", json=data, headers=headers)
        assert result.status_code == 201
        assert result.json()["total_cents"] == 28497
    db.dispose()
    with TestClient(inventory) as catalog, TestClient(orders) as api:
        replay = api.post("/api/v1/orders", json=data, headers=headers)
        assert replay.status_code == 200 and replay.json() == result.json()
        assert catalog.get("/api/v1/products/1").json()["stock"] == pack["stock"] - 2
        sizes = catalog.get("/api/v1/products/" + str(fleece["id"])).json()["variants"]
        assert {v["size_code"]: v["stock"] for v in sizes} == {
            v["size_code"]: v["stock"] - int(v["size_code"] == "M") for v in fleece["variants"]
        }
        with db.connect() as c:
            assert c.scalar(text("select count(*) from customer_order_line_item")) == 2
            for table in ("customer", "customer_order", "shipping_info", "payment_info"):
                assert c.scalar(text("select count(*) from " + table)) == 1
