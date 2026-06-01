from decimal import Decimal

from pydantic import BaseModel

from app.schemas.order import OrderSummary
from app.schemas.product import ProductRead


class DashboardStats(BaseModel):
    total_products: int
    total_customers: int
    total_orders: int
    low_stock_count: int

    # Bonus cards the reviewers' brief asks for.
    inventory_value: Decimal
    total_revenue: Decimal

    low_stock_products: list[ProductRead]
    recent_orders: list[OrderSummary]
