from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from decimal import Decimal
from app.database.database import get_db
from app.models.product import Product
from app.models.category import Category
from app.models.user import User
from app.schemas.product import ProductCreate, ProductOut, ProductUpdate
from app.auth.dependencies import get_current_user

router = APIRouter(prefix="/products", tags=["Products"])


def _validate_category_ownership(category_id: int, db: Session, current_user: User) -> None:
    category = (
        db.query(Category)
        .filter(Category.id == category_id, Category.owner_id == current_user.id)
        .first()
    )
    if category is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid category_id: category does not exist or is not yours",
        )


def _get_owned_product_or_404(product_id: int, db: Session, current_user: User) -> Product:
    product = (
        db.query(Product)
        .filter(Product.id == product_id, Product.owner_id == current_user.id)
        .first()
    )
    if product is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found",
        )
    return product


@router.post("", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
def create_product(
    product_in: ProductCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    _validate_category_ownership(product_in.category_id, db, current_user)

    new_product = Product(
        name=product_in.name,
        category_id=product_in.category_id,
        owner_id=current_user.id,
        cost_price=product_in.cost_price,
        selling_price=product_in.selling_price,
        stock=product_in.stock,
        low_stock_limit=product_in.low_stock_limit,
        barcode=product_in.barcode,
    )
    db.add(new_product)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A product with this barcode already exists",
        )
    db.refresh(new_product)
    return new_product


@router.get("", response_model=list[ProductOut])
def list_products(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    search: str | None = Query(None, description="Search by product name (partial match)"),
    category_id: int | None = Query(None, description="Filter by category"),
    min_price: Decimal | None = Query(None, description="Minimum selling price"),
    max_price: Decimal | None = Query(None, description="Maximum selling price"),
    low_stock_only: bool = Query(False, description="Only show products at/below their low stock limit"),
    limit: int = Query(20, ge=1, le=100, description="Number of results per page"),
    offset: int = Query(0, ge=0, description="Number of results to skip"),
):
    query = db.query(Product).filter(Product.owner_id == current_user.id)

    if search is not None:
        query = query.filter(Product.name.ilike(f"%{search}%"))

    if category_id is not None:
        query = query.filter(Product.category_id == category_id)

    if min_price is not None:
        query = query.filter(Product.selling_price >= min_price)

    if max_price is not None:
        query = query.filter(Product.selling_price <= max_price)

    if low_stock_only:
        query = query.filter(Product.stock <= Product.low_stock_limit)

    return (
        query.order_by(Product.name)
        .limit(limit)
        .offset(offset)
        .all()
    )


@router.get("/{product_id}", response_model=ProductOut)
def get_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return _get_owned_product_or_404(product_id, db, current_user)


@router.patch("/{product_id}", response_model=ProductOut)
def update_product(
    product_id: int,
    product_in: ProductUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    product = _get_owned_product_or_404(product_id, db, current_user)

    update_data = product_in.model_dump(exclude_unset=True)

    if "category_id" in update_data:
        _validate_category_ownership(update_data["category_id"], db, current_user)

    for field, value in update_data.items():
        setattr(product, field, value)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A product with this barcode already exists",
        )
    db.refresh(product)
    return product


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    product = _get_owned_product_or_404(product_id, db, current_user)
    db.delete(product)
    db.commit()
    return None