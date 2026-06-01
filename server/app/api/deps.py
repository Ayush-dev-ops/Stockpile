from dataclasses import dataclass

from fastapi import Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.services.customer import CustomerService
from app.services.dashboard import DashboardService
from app.services.order import OrderService
from app.services.product import ProductService



def get_product_service(session: AsyncSession = Depends(get_db)) -> ProductService:
    return ProductService(session)


def get_customer_service(session: AsyncSession = Depends(get_db)) -> CustomerService:
    return CustomerService(session)


def get_order_service(session: AsyncSession = Depends(get_db)) -> OrderService:
    return OrderService(session)


def get_dashboard_service(session: AsyncSession = Depends(get_db)) -> DashboardService:
    return DashboardService(session)



@dataclass
class ListParams:
    search: str | None
    page: int
    size: int
    sort_desc: bool


def list_params(
    search: str | None = Query(default=None, description="Match against name / sku / email"),
    page: int = Query(default=1, ge=1),
    
    size: int = Query(default=20, ge=1, le=200),
    sort: str = Query(default="desc", pattern="^(asc|desc)$", description="Sort by created date"),
) -> ListParams:
    return ListParams(search=search, page=page, size=size, sort_desc=sort == "desc")
