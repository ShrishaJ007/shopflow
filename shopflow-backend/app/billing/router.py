from decimal import Decimal
from datetime import date, datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.bill import Bill, BillItem
from app.models.product import Product
from app.models.customer import Customer
from app.models.user import User
from app.schemas.bill import BillCreate, BillOut
from app.auth.dependencies import get_current_user

router = APIRouter(prefix="/bills", tags=["Billing"])

GST_RATE = Decimal("0.05")  


@router.post("", response_model=BillOut, status_code=status.HTTP_201_CREATED)
def create_bill(
    bill_in: BillCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # 1. Validate customer, if one was provided
    if bill_in.customer_id is not None:
        customer = (
            db.query(Customer)
            .filter(Customer.id == bill_in.customer_id, Customer.owner_id == current_user.id)
            .first()
        )
        if customer is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid customer_id: customer does not exist or is not yours",
            )

    # 2. Validate every product and check stock BEFORE saving anything
    products_by_id: dict[int, Product] = {}
    subtotal = Decimal("0")

    for item in bill_in.items:
        product = (
            db.query(Product)
            .filter(Product.id == item.product_id, Product.owner_id == current_user.id)
            .first()
        )
        if product is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid product_id {item.product_id}: does not exist or is not yours",
            )
        if product.stock < item.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Insufficient stock for '{product.name}': only {product.stock} left, "
                       f"requested {item.quantity}",
            )
        products_by_id[item.product_id] = product
        subtotal += product.selling_price * item.quantity

    # 3. Calculate totals
    discount = bill_in.discount
    tax = (subtotal - discount) * GST_RATE
    total = subtotal - discount + tax

    # 4. Create the Bill
    new_bill = Bill(
        customer_id=bill_in.customer_id,
        owner_id=current_user.id,
        subtotal=subtotal,
        discount=discount,
        tax=tax,
        total=total,
    )
    db.add(new_bill)

    # 5. Create each BillItem and reduce stock
    for item in bill_in.items:
        product = products_by_id[item.product_id]
        bill_item = BillItem(
            bill=new_bill,
            product_id=product.id,
            quantity=item.quantity,
            price=product.selling_price,
        )
        db.add(bill_item)
        product.stock -= item.quantity

    # 6. Commit everything together
    db.commit()
    db.refresh(new_bill)
    return new_bill


@router.get("", response_model=list[BillOut])
def list_bills(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    period: str | None = Query(
        None, description="Quick filter: 'today', 'yesterday', 'week', or 'month'"
    ),
    date_from: date | None = Query(None, description="Filter bills on/after this date"),
    date_to: date | None = Query(None, description="Filter bills on/before this date"),
    customer_name: str | None = Query(None, description="Search by customer name (partial match)"),
    invoice_id: int | None = Query(None, description="Look up a specific bill by its id"),
):
    query = db.query(Bill).filter(Bill.owner_id == current_user.id)

    if invoice_id is not None:
        query = query.filter(Bill.id == invoice_id)

    if period is not None:
        date_from, date_to = _resolve_period(period)

    if date_from is not None:
        query = query.filter(Bill.created_at >= date_from)

    if date_to is not None:
        query = query.filter(Bill.created_at < date_to + timedelta(days=1))

    if customer_name is not None:
        query = query.join(Customer).filter(Customer.name.ilike(f"%{customer_name}%"))

    return query.order_by(Bill.created_at.desc()).all()


def _resolve_period(period: str) -> tuple[date, date]:
    today = datetime.now(timezone.utc).date()

    if period == "today":
        return today, today
    if period == "yesterday":
        yesterday = today - timedelta(days=1)
        return yesterday, yesterday
    if period == "week":
        return today - timedelta(days=7), today
    if period == "month":
        return today - timedelta(days=30), today

    raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail="Invalid period: must be 'today', 'yesterday', 'week', or 'month'",
    )


@router.get("/{bill_id}", response_model=BillOut)
def get_bill(
    bill_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    bill = (
        db.query(Bill)
        .filter(Bill.id == bill_id, Bill.owner_id == current_user.id)
        .first()
    )
    if bill is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Bill not found",
        )
    return bill