"""Initialize missing seed data. Only an explicit reset clears an existing store."""

import json
from pathlib import Path

from sqlalchemy import select

from shared.models import categories, metadata, products, variants

CATALOG = Path(__file__).with_name("catalog.json")


def initialize(engine, *, reset=False):
    with engine.begin() as conn:
        conn.exec_driver_sql("BEGIN IMMEDIATE")
        metadata.create_all(conn)
        if reset:
            for table in reversed(metadata.sorted_tables):
                conn.execute(table.delete())
        elif conn.scalar(select(products.c.id).limit(1)) is not None:
            return
        category_ids = {}
        for item in json.loads(CATALOG.read_text()):
            name = item.pop("category")
            if name not in category_ids:
                result = conn.execute(categories.insert().values(name=name))
                category_ids[name] = result.inserted_primary_key[0]
            stock = item.pop("stock")
            item["category_id"] = category_ids[name]
            item["specifications_json"] = json.dumps(item.pop("specifications"))
            conn.execute(products.insert().values(**item))
            conn.execute(
                variants.insert(),
                [
                    {"product_id": item["id"], "size_code": size, "stock": count}
                    for size, count in stock.items()
                ],
            )
