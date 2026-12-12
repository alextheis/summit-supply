"""Shared SQLAlchemy Core metadata. Prices and quantities use integral storage."""

from sqlalchemy import (
    CheckConstraint,
    Column,
    ForeignKey,
    Integer,
    MetaData,
    Table,
    Text,
    UniqueConstraint,
)

metadata = MetaData()


def identity():
    return Column("id", Integer, primary_key=True)


def string(name, *, unique=False):
    return Column(name, Text, nullable=False, unique=unique)


def number(name, minimum=0):
    return Column(
        name,
        Integer,
        CheckConstraint(f"typeof({name})='integer' AND {name}>={minimum}"),
        nullable=False,
    )


def reference(name, table, *, unique=False):
    return Column(name, Integer, ForeignKey(f"{table}.id"), nullable=False, unique=unique)


categories = Table("CATEGORY", metadata, identity(), string("name", unique=True))
products = Table(
    "PRODUCT",
    metadata,
    identity(),
    reference("category_id", "CATEGORY"),
    string("name"),
    string("description"),
    number("price_cents"),
    string("image_path"),
    string("specifications_json"),
    Column("featured_rank", Integer),
)
variants = Table(
    "PRODUCT_VARIANT",
    metadata,
    identity(),
    reference("product_id", "PRODUCT"),
    string("size_code"),
    number("stock"),
    UniqueConstraint("product_id", "size_code"),
)
customers = Table(
    "CUSTOMER", metadata, identity(), string("full_name"), string("email"), string("phone")
)
shipping = Table(
    "SHIPPING_INFO",
    metadata,
    identity(),
    string("street"),
    Column("apartment", Text),
    string("city"),
    string("state"),
    string("zip"),
    string("method"),
    string("estimated_delivery_date"),
    CheckConstraint("method IN ('standard','express')"),
)
payments = Table(
    "PAYMENT_INFO",
    metadata,
    identity(),
    string("mock_reference", unique=True),
    string("demo_method"),
    CheckConstraint("demo_method IN ('visa_4242','mastercard_5555')"),
)
orders = Table(
    "CUSTOMER_ORDER",
    metadata,
    identity(),
    reference("customer_id", "CUSTOMER"),
    reference("shipping_info_id", "SHIPPING_INFO", unique=True),
    reference("payment_info_id", "PAYMENT_INFO", unique=True),
    string("confirmation_number", unique=True),
    string("submission_key", unique=True),
    string("created_at"),
    Column("status", Text, nullable=False, server_default="New"),
    number("subtotal_cents"),
    number("shipping_cents"),
    number("total_cents"),
    CheckConstraint("total_cents=subtotal_cents+shipping_cents"),
)
lines = Table(
    "CUSTOMER_ORDER_LINE_ITEM",
    metadata,
    identity(),
    reference("order_id", "CUSTOMER_ORDER"),
    reference("variant_id", "PRODUCT_VARIANT"),
    string("product_name"),
    string("size_code"),
    number("unit_price_cents"),
    number("quantity", 1),
    UniqueConstraint("order_id", "variant_id"),
)
