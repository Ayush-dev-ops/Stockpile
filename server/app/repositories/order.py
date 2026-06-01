from __future__ import annotations

from decimal import Decimal

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.order import Order, OrderItem, OrderStatus


class OrderRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

   
    @staticmethod
    def _with_relations(stmt):
        return stmt.options(
            selectinload(Order.items).selectinload(OrderItem.product),
            selectinload(Order.customer),
        )

    async def get_with_items(self, order_id: int) -> Order | None:
        stmt = self._with_relations(select(Order).where(Order.id == order_id))
        return await self.session.scalar(stmt)

    async def list(
        self, *, page: int, size: int, sort_desc: bool
    ) -> tuple[list[Order], int]:
        total = await self.session.scalar(select(func.count()).select_from(Order))

        order = Order.created_at.desc() if sort_desc else Order.created_at.asc()
        stmt = self._with_relations(
            select(Order).order_by(order).offset((page - 1) * size).limit(size)
        )
        rows = list(await self.session.scalars(stmt))
        return rows, total or 0

    async def recent(self, limit: int) -> list[Order]:
        stmt = self._with_relations(
            select(Order).order_by(Order.created_at.desc()).limit(limit)
        )
        return list(await self.session.scalars(stmt))

    async def count(self) -> int:
        return await self.session.scalar(select(func.count()).select_from(Order)) or 0

    async def total_revenue(self) -> Decimal:
       
        value = await self.session.scalar(
            select(func.coalesce(func.sum(Order.total_amount), 0)).where(
                Order.status != OrderStatus.CANCELLED
            )
        )
        return Decimal(value)

    def add(self, order: Order) -> None:
        self.session.add(order)
