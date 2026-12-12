import pytest
from fastapi.testclient import TestClient

from services.inventory.main import app as inventory
from services.orders.main import app as orders


@pytest.mark.parametrize("app", [inventory, orders])
def test_service(app):
    with TestClient(app) as client:
        assert client.get("/docs").status_code == 200
        response = client.get("/not-a-route")
        assert response.status_code == 404
        assert response.headers["x-content-type-options"] == "nosniff"
        for origin, code in [("http://localhost:5173", 200), ("https://other.example", 400)]:
            res = client.options(
                "/api/v1/products",
                headers={"Origin": origin, "Access-Control-Request-Method": "GET"},
            )
            assert res.status_code == code


def test_apps_are_separate():
    assert orders is not inventory
    assert orders.title != inventory.title
