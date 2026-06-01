from sqlalchemy.ext.asyncio import AsyncSession

from app.repositories.customer import CustomerRepository
from app.repositories.order import OrderRepository
from app.repositories.product import ProductRepository
from app.schemas.dashboard import DashboardStats
from app.schemas.order import OrderSummary
from app.schemas.product import ProductRead

LOW_STOCK_DISPLAY_LIMIT = 10
RECENT_ORDERS_LIMIT = 5


class DashboardService:
    def __init__(self, session: AsyncSession):
        self.products = ProductRepository(session)
        self.customers = CustomerRepository(session)
        self.orders = OrderRepository(session)

    async def stats(self) -> DashboardStats:
        low_stock = await self.products.low_stock()
        recent = await self.orders.recent(RECENT_ORDERS_LIMIT)

        return DashboardStats(
            total_products=await self.products.count(),
            total_customers=await self.customers.count(),
            total_orders=await self.orders.count(),
            low_stock_count=len(low_stock),
            inventory_value=await self.products.inventory_value(),
            total_revenue=await self.orders.total_revenue(),
            low_stock_products=[ProductRead.model_validate(p) for p in low_stock[:LOW_STOCK_DISPLAY_LIMIT]],
            recent_orders=[OrderSummary.model_validate(o) for o in recent],
        )
