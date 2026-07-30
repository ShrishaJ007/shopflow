from decimal import Decimal
from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class BillItemCreate(BaseModel):
    product_id: int
    quantity: int = Field(gt=0)


class BillCreate(BaseModel):
    customer_id: int | None = None
    discount: Decimal = Field(ge=0, default=0)
    items: list[BillItemCreate] = Field(min_length=1)


class BillItemOut(BaseModel):
    id: int
    product_id: int
    quantity: int
    price: Decimal

    model_config = ConfigDict(from_attributes=True)


class BillOut(BaseModel):
    id: int
    customer_id: int | None
    owner_id: int
    subtotal: Decimal
    discount: Decimal
    tax: Decimal
    total: Decimal
    created_at: datetime
    items: list[BillItemOut]

    model_config = ConfigDict(from_attributes=True)