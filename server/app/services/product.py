from __future__ import annotations

from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import ConflictError, NotFoundError
from app.models.product import Product
from app.repositories.product import ProductRepository
from app.schemas.product import ProductCreate, ProductUpdate


class ProductService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = ProductRepository(session)

    async def create(self, data: ProductCreate) -> Product:
        # The pre-check gives a friendly error; the IntegrityError guard covers
        # the race where a concurrent insert grabs the same SKU first. Both the
        # read and the insert run in the session's transaction and commit as one.
        if await self.repo.get_by_sku(data.sku):
            raise ConflictError(f"A product with SKU '{data.sku}' already exists.")

        product = Product(**data.model_dump())
        self.repo.add(product)
        try:
            await self.session.commit()
        except IntegrityError:
            await self.session.rollback()
            raise ConflictError(f"A product with SKU '{data.sku}' already exists.")

        await self.session.refresh(product)
        return product

    async def get(self, product_id: int) -> Product:
        product = await self.repo.get(product_id)
        if product is None:
            raise NotFoundError(f"Product {product_id} not found.")
        return product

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
    ):
        return await self.repo.list(
            search=search,
            page=page,
            size=size,
            sort_desc=sort_desc,
            category=category,
            sort_by=sort_by,
            low_stock_only=low_stock_only,
        )

    async def categories(self) -> list[str]:
        return await self.repo.categories()

    async def update(self, product_id: int, data: ProductUpdate) -> Product:
        product = await self.get(product_id)
        changes = data.model_dump(exclude_unset=True)

        new_sku = changes.get("sku")
        if new_sku and new_sku != product.sku and await self.repo.get_by_sku(new_sku):
            raise ConflictError(f"A product with SKU '{new_sku}' already exists.")

        for field, value in changes.items():
            setattr(product, field, value)
        try:
            await self.session.commit()
        except IntegrityError:
            await self.session.rollback()
            raise ConflictError(f"A product with SKU '{new_sku}' already exists.")

        await self.session.refresh(product)
        return product

    async def delete(self, product_id: int) -> None:
        product = await self.get(product_id)
        product.is_deleted = True
        await self.session.commit()
