from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import ConflictError, NotFoundError
from app.models.customer import Customer
from app.repositories.customer import CustomerRepository
from app.schemas.customer import CustomerCreate


class CustomerService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = CustomerRepository(session)

    async def create(self, data: CustomerCreate) -> Customer:
        if await self.repo.get_by_email(data.email):
            raise ConflictError(f"A customer with email '{data.email}' already exists.")

        customer = Customer(**data.model_dump())
        self.repo.add(customer)
        try:
            await self.session.commit()
        except IntegrityError:
            await self.session.rollback()
            raise ConflictError(f"A customer with email '{data.email}' already exists.")

        await self.session.refresh(customer)
        return customer

    async def get(self, customer_id: int) -> Customer:
        customer = await self.repo.get(customer_id)
        if customer is None:
            raise NotFoundError(f"Customer {customer_id} not found.")
        return customer

    async def list(self, *, search: str | None, page: int, size: int, sort_desc: bool):
        return await self.repo.list(search=search, page=page, size=size, sort_desc=sort_desc)

    async def delete(self, customer_id: int) -> None:
        customer = await self.get(customer_id)
        customer.is_deleted = True
        await self.session.commit()
