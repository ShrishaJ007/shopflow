from fastapi import FastAPI
from app.auth.router import router as auth_router
from app.categories.router import router as categories_router
from app.products.router  import router as products_router
from app.customers.router import router as customers_router
from app.billing.router import router as bills_router
from app.dashboard.router import router as dashboard_router
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="ShopFlow API",
    description="Mobile-first POS & Inventory Management System",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(categories_router)
app.include_router(products_router)
app.include_router(customers_router)
app.include_router(bills_router)
app.include_router(dashboard_router)

@app.get("/")
def health_check():
    return {"status": "ok", "service": "ShopFlow API"}