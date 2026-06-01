from __future__ import annotations

from decimal import Decimal

from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.product import Product


class ProductRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def get(self, product_id: int) -> Product | None:
        stmt = select(Product).where(Product.id == product_id, Product.is_deleted.is_(False))
        return await self.session.scalar(stmt)

    async def get_for_update(self, product_id: int) -> Product | None:
       
        stmt = (
            select(Product)
            .where(Product.id == product_id, Product.is_deleted.is_(False))
            .with_for_update()
        )
        return await self.session.scalar(stmt)

    async def get_by_sku(self, sku: str) -> Product | None:
        stmt = select(Product).where(Product.sku == sku, Product.is_deleted.is_(False))
        return await self.session.scalar(stmt)

    async def list(
        self,
        *,
        search: str | None,
        page: int,
        size: int,
        sort_desc: bool,
        category: str | None = None,
        sort_by: str = "created",
        low_stock_only: bool = False,
    ) -> tuple[list[Product], int]:
        filters = [Product.is_deleted.is_(False)]
        if search:
            term = f"%{search.strip()}%"
            filters.append(or_(Product.name.ilike(term), Product.sku.ilike(term)))
        if category:
            filters.append(Product.category == category)
        if low_stock_only:
            filters.append(Product.quantity <= Product.low_stock_threshold)

        total = await self.session.scalar(
            select(func.count()).select_from(Product).where(*filters)
        )

        
        sort_column = {
            "created": Product.created_at,
            "name": Product.name,
            "price": Product.price,
            "stock": Product.quantity,
        }.get(sort_by, Product.created_at)
        order = sort_column.desc() if sort_desc else sort_column.asc()

        stmt = (
            select(Product)
            .where(*filters)
            .order_by(order, Product.id.desc())  # stable tiebreaker for equal sort keys
            .offset((page - 1) * size)
            .limit(size)
        )
        rows = list(await self.session.scalars(stmt))
        return rows, total or 0

    async def categories(self) -> list[str]:
        """Distinct, non-null categories sorted alphabetically — for the filter chip row."""
        rows = await self.session.scalars(
            select(Product.category)
            .where(Product.is_deleted.is_(False), Product.category.is_not(None))
            .distinct()
            .order_by(Product.category.asc())
        )
        return list(rows)

    async def count(self) -> int:
        return await self.session.scalar(
            select(func.count()).select_from(Product).where(Product.is_deleted.is_(False))
        ) or 0

    async def low_stock(self, limit: int | None = None) -> list[Product]:
        stmt = (
            select(Product)
            .where(
                Product.is_deleted.is_(False),
                Product.quantity <= Product.low_stock_threshold,
            )
            .order_by(Product.quantity.asc())
        )
        if limit is not None:
            stmt = stmt.limit(limit)
        return list(await self.session.scalars(stmt))

    async def inventory_value(self) -> Decimal:
        value = await self.session.scalar(
            select(func.coalesce(func.sum(Product.price * Product.quantity), 0)).where(
                Product.is_deleted.is_(False)
            )
        )
        return Decimal(value)

    def add(self, product: Product) -> None:
        self.session.add(product)
