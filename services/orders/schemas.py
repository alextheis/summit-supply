import re
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

STATES = [
    "AL",
    "AK",
    "AZ",
    "AR",
    "CA",
    "CO",
    "CT",
    "DE",
    "DC",
    "FL",
    "GA",
    "HI",
    "ID",
    "IL",
    "IN",
    "IA",
    "KS",
    "KY",
    "LA",
    "ME",
    "MD",
    "MA",
    "MI",
    "MN",
    "MS",
    "MO",
    "MT",
    "NE",
    "NV",
    "NH",
    "NJ",
    "NM",
    "NY",
    "NC",
    "ND",
    "OH",
    "OK",
    "OR",
    "PA",
    "RI",
    "SC",
    "SD",
    "TN",
    "TX",
    "UT",
    "VT",
    "VA",
    "WA",
    "WV",
    "WI",
    "WY",
]


class Input(BaseModel):
    model_config = ConfigDict(
        extra="forbid", str_strip_whitespace=True, str_max_length=254, strict=True
    )


class Customer(Input):
    full_name: str = Field(min_length=1, max_length=100)
    email: str = Field(pattern=r"^[^@\s]+@[^@\s.]+(\.[^@\s.]+)+$")
    phone: str

    @field_validator("phone")
    @classmethod
    def phone_digits(cls, v):
        if not re.fullmatch(
            r"(?:\+?1[ .-]?)?(?:\([0-9]{3}\)|[0-9]{3})[ .-]?[0-9]{3}[ .-]?[0-9]{4}", v
        ):
            raise ValueError("US phone required")
        return re.sub(r"\D", "", v)[-10:]


class Address(Input):
    street: str = Field(min_length=1, max_length=120)
    apartment: str | None = Field(default=None, max_length=60)
    city: str = Field(min_length=1, max_length=80)
    state: str = Field(pattern="^(" + "|".join(STATES) + ")$")
    zip: str = Field(pattern=r"^[0-9]{5}(-[0-9]{4})?$")


class Item(Input):
    variant_id: int = Field(gt=0, le=2147483647)
    quantity: int = Field(gt=0, le=2147483647)


class Reviewed(Item):
    reviewed_unit_price_cents: int = Field(ge=0)


class Preview(Input):
    items: list[Item] = Field(min_length=1, max_length=100)
    shipping_method: Literal["standard", "express"]

    @model_validator(mode="after")
    def combine_lines(self):
        grouped = {}
        for item in self.items:
            previous = grouped.get(item.variant_id)
            if previous is None:
                grouped[item.variant_id] = item
            else:
                if (
                    isinstance(item, Reviewed)
                    and item.reviewed_unit_price_cents != previous.reviewed_unit_price_cents
                ):
                    raise ValueError("Inconsistent prices for the same size")
                previous.quantity += item.quantity
        self.items = list(grouped.values())
        return self


class Purchase(Preview):
    items: list[Reviewed] = Field(min_length=1, max_length=100)
    customer: Customer
    shipping_address: Address
    demo_method: Literal["visa_4242", "mastercard_5555", "visa_0002", "mastercard_9999"]
