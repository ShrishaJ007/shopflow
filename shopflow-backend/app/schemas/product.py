from decimal import Decimal
from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class ProductCreate(BaseModel):
    name: str
    category_id: int
    cost_price: Decimal = Field(gt=0)
    selling_price: Decimal = Field(gt=0)
    stock: int = Field(ge=0, default=0)
    low_stock_limit: int = Field(ge=0, default=5)
    barcode: str | None = None

class ProductUpdate(BaseModel):
    name: str | None = None
    category_id: int | None = None
    cost_price: Decimal | None = Field(default=None, gt=0)
    selling_price: Decimal | None = Field(default=None, gt=0)
    stock: int | None = Field(default=None, ge=0)
    low_stock_limit: int | None = Field(default=None, ge=0)
    barcode: str | None = None

class ProductOut(BaseModel):
    id: int
    name: str
    category_id: int
    owner_id: int
    cost_price: Decimal
    selling_price: Decimal
    stock: int
    low_stock_limit: int
    barcode: str | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)