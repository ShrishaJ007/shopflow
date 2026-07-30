from datetime import datetime, timezone
from decimal import Decimal
from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.bill import Bill, BillItem
from app.models.product import Product
from app.models.customer import Customer
from app.models.user import User
from app.schemas.dashboard import DashboardOut, BestSellingProductOut, LowStockProductOut
from app.auth.dependencies import get_current_user

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("", response_model=DashboardOut)
def get_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    today = datetime.now(timezone.utc).date()

    # Today's revenue and bill count
    today_stats = (
        db.query(
            func.coalesce(func.sum(Bill.total), 0).label("revenue"),
            func.count(Bill.id).label("bill_count"),
        )
        .filter(Bill.owner_id == current_user.id)
        .filter(func.date(Bill.created_at) == today)
        .first()
    )

    # Simple totals
    total_products = (
        db.query(func.count(Product.id))
        .filter(Product.owner_id == current_user.id)
        .scalar()
    )
    total_customers = (
        db.query(func.count(Customer.id))
        .filter(Customer.owner_id == current_user.id)
        .scalar()
    )

    # Best-selling products: sum quantity sold per product, across this owner's bills
    best_sellers_rows = (
        db.query(
            Product.id.label("product_id"),
            Product.name.label("name"),
            func.sum(BillItem.quantity).label("total_quantity_sold"),
        )
        .join(BillItem, BillItem.product_id == Product.id)
        .filter(Product.owner_id == current_user.id)
        .group_by(Product.id, Product.name)
        .order_by(func.sum(BillItem.quantity).desc())
        .limit(5)
        .all()
    )

    # Low stock products
    low_stock_rows = (
        db.query(Product)
        .filter(Product.owner_id == current_user.id)
        .filter(Product.stock <= Product.low_stock_limit)
        .all()
    )

    return DashboardOut(
        today_revenue=Decimal(today_stats.revenue),
        today_bills_count=today_stats.bill_count,
        total_products=total_products,
        total_customers=total_customers,
        best_selling_products=[
            BestSellingProductOut.model_validate(row) for row in best_sellers_rows
        ],
        low_stock_products=[
            LowStockProductOut.model_validate(row) for row in low_stock_rows
        ],
    )