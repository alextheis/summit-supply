import pytest
from fastapi.testclient import TestClient
from sqlalchemy import update

from services.inventory.main import app
from shared.models import variants

URL = "/api/v1/products"


@pytest.fixture
def api(db, monkeypatch):
    monkeypatch.setenv("DATABASE_PATH", str(db.url.database))
    with TestClient(app) as client:
        yield client


def test_list_and_search(api):
    result = api.get(URL)
    assert result.status_code == 200
    items = result.json()
    assert len(items) == 20
    assert sum(p["stock"] for p in items) == 285
    assert sum(len(p["variants"]) for p in items) == 48
    assert api.get(URL, params={"name": "fLeEcE"}).json() == [items[12]]
    assert api.get(URL, params={"name": "%"}).json() == []
    assert api.get(URL + "/999").status_code == 404
    assert api.get(URL + "/abc").status_code == 422


def test_live_stock(api, db):
    item = api.get(URL + "/13").json()
    assert item["stock"] == 11 and item["price_cents"] == 8999
    medium = next(v for v in item["variants"] if v["size_code"] == "M")
    assert medium["stock"] == 1
    with db.begin() as connection:
        connection.execute(update(variants).where(variants.c.id == medium["id"]).values(stock=0))
    updated = api.get(URL + "/13").json()
    assert updated["stock"] == 10
    assert api.get(URL, params={"name": "Fleece"}).json() == [updated]


def test_missing_schema_is_not_empty_inventory(tmp_path, monkeypatch):
    monkeypatch.setenv("DATABASE_PATH", str(tmp_path / "uninitialized.sqlite3"))
    with TestClient(app) as client:
        response = client.get(URL)
        assert response.status_code == 503
        assert response.json()["code"] == "UNAVAILABLE"
