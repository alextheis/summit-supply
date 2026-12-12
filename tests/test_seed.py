import pytest
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError

from database.seed import initialize


def test_catalog(db):
    with db.connect() as conn:
        assert conn.execute(text("SELECT count(*),sum(stock) FROM PRODUCT_VARIANT")).one() == (
            48,
            285,
        )
        totals = (
            conn.execute(text("SELECT sum(stock) FROM PRODUCT_VARIANT GROUP BY product_id"))
            .scalars()
            .all()
        )
        assert len(totals) == 20
        assert [sum(x == 0 for x in totals), sum(1 <= x <= 3 for x in totals)] == [2, 3]
        assert conn.scalar(text("SELECT count(*) FROM CATEGORY")) == 5
        assert (
            conn.scalar(
                text(
                    "SELECT stock FROM PRODUCT_VARIANT v JOIN PRODUCT p ON p.id=v.product_id WHERE p.name='Alpine Fleece Jacket' AND size_code='M'"
                )
            )
            == 1
        )


def test_restart_and_reset(db):
    with db.begin() as conn:
        conn.execute(text("UPDATE PRODUCT_VARIANT SET stock=0"))
    db.dispose()
    initialize(db)
    with db.connect() as conn:
        assert conn.scalar(text("SELECT sum(stock) FROM PRODUCT_VARIANT")) == 0
    initialize(db, reset=True)
    with db.connect() as conn:
        assert conn.scalar(text("SELECT sum(stock) FROM PRODUCT_VARIANT")) == 285


@pytest.mark.parametrize(
    "statement",
    [
        "UPDATE PRODUCT_VARIANT SET stock=-1",
        "UPDATE PRODUCT_VARIANT SET stock=1.5",
        "UPDATE PRODUCT_VARIANT SET product_id=999999",
        "UPDATE PRODUCT SET price_cents=-10",
        "DELETE FROM CATEGORY",
    ],
)
def test_constraints(db, statement):
    with pytest.raises(IntegrityError), db.begin() as conn:
        conn.execute(text(statement))


def test_reset_requires_confirmation(db, monkeypatch, capsys):
    from scripts.database import run

    path = db.url.database
    with db.begin() as conn:
        conn.execute(text("UPDATE PRODUCT_VARIANT SET stock=0"))
    monkeypatch.setattr("builtins.input", lambda prompt: "no")
    run("reset", path)
    run("inspect", path)
    assert "Units: 0" in capsys.readouterr().out
    monkeypatch.setattr("builtins.input", lambda prompt: "RESET")
    run("reset", path)
    run("inspect", path)
    assert "Units: 285" in capsys.readouterr().out


def test_schema_matches_orm():
    from pathlib import Path

    from sqlalchemy.dialects.sqlite import dialect
    from sqlalchemy.schema import CreateTable

    from shared.models import metadata

    schema = (Path(__file__).resolve().parents[1] / "database/schema.sql").read_text()
    assert len(metadata.tables) == 8
    for table in metadata.sorted_tables:
        assert str(CreateTable(table).compile(dialect=dialect())).strip() in schema
