from __future__ import annotations

from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.customer import Customer


class CustomerRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def get(self, customer_id: int) -> Customer | None:
        stmt = select(Customer).where(
            Customer.id == customer_id, Customer.is_deleted.is_(False)
        )
        return await self.session.scalar(stmt)

    async def get_by_email(self, email: str) -> Customer | None:
        stmt = select(Customer).where(
            Customer.email == email, Customer.is_deleted.is_(False)
        )
        return await self.session.scalar(stmt)

    async def list(
        self, *, search: str | None, page: int, size: int, sort_desc: bool
    ) -> tuple[list[Customer], int]:
        filters = [Customer.is_deleted.is_(False)]
        if search:
            term = f"%{search.strip()}%"
            filters.append(or_(Customer.name.ilike(term), Customer.email.ilike(term)))

        total = await self.session.scalar(
            select(func.count()).select_from(Customer).where(*filters)
        )

        order = Customer.created_at.desc() if sort_desc else Customer.created_at.asc()
        stmt = (
            select(Customer)
            .where(*filters)
            .order_by(order)
            .offset((page - 1) * size)
            .limit(size)
        )
        rows = list(await self.session.scalars(stmt))
        return rows, total or 0

    async def count(self) -> int:
        return await self.session.scalar(
            select(func.count()).select_from(Customer).where(Customer.is_deleted.is_(False))
        ) or 0

    def add(self, customer: Customer) -> None:
        self.session.add(customer)
