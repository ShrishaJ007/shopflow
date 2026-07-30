from decimal import Decimal
from pydantic import BaseModel, ConfigDict


class BestSellingProductOut(BaseModel):
    product_id: int
    name: str
    total_quantity_sold: int

    model_config = ConfigDict(from_attributes=True)


class LowStockProductOut(BaseModel):
    id: int
    name: str
    stock: int
    low_stock_limit: int

    model_config = ConfigDict(from_attributes=True)


class DashboardOut(BaseModel):
    today_revenue: Decimal
    today_bills_count: int
    total_products: int
    total_customers: int
    best_selling_products: list[BestSellingProductOut]
    low_stock_products: list[LowStockProductOut]