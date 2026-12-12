import os
import sys
from pathlib import Path

from dotenv import load_dotenv

from database.seed import initialize
from scripts.setup import ROOT
from shared.database import connect


def inspect(engine):
    with engine.connect() as conn:
        conn.exec_driver_sql("PRAGMA query_only=ON")
        print("Units:", conn.exec_driver_sql("SELECT sum(stock) FROM PRODUCT_VARIANT").scalar())
        for name, size, count in conn.exec_driver_sql(
            "SELECT p.name,v.size_code,v.stock FROM PRODUCT p "
            "JOIN PRODUCT_VARIANT v ON p.id=v.product_id ORDER BY v.id"
        ):
            print(f"{name} [{size}] {count}")
        print("Orders:")
        for number, total, name, size, qty, price in conn.exec_driver_sql(
            "SELECT o.confirmation_number,o.total_cents,l.product_name,l.size_code,"
            "l.quantity,l.unit_price_cents FROM CUSTOMER_ORDER o "
            "JOIN CUSTOMER_ORDER_LINE_ITEM l ON o.id=l.order_id ORDER BY o.id,l.id"
        ):
            print(f"{number} total {total} cents | {name} [{size}] {qty} x {price} cents")


def run(action, path):
    if (
        action == "reset"
        and input(f"Delete all orders and reset stock in {path}? Type RESET: ") != "RESET"
    ):
        print("Cancelled.")
        return
    if action == "inspect" and not Path(path).is_file():
        raise SystemExit("Database missing. Run setup first.")
    engine = connect(Path(path))
    try:
        if action == "inspect":
            inspect(engine)
        elif action in ("initialize", "reset"):
            initialize(engine, reset=action == "reset")
            print(f"Database ready at {path}")
        else:
            raise ValueError(action)
    finally:
        engine.dispose()


if __name__ == "__main__":
    load_dotenv(ROOT / ".env")
    run(sys.argv[1], ROOT / os.getenv("DATABASE_PATH", "database/summit.sqlite3"))
