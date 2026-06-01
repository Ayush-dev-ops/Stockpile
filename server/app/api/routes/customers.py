from fastapi import APIRouter, Depends, status

from app.api.deps import ListParams, get_customer_service, list_params
from app.schemas.common import Page
from app.schemas.customer import CustomerCreate, CustomerRead
from app.services.customer import CustomerService

router = APIRouter(prefix="/customers", tags=["customers"])


@router.post("", response_model=CustomerRead, status_code=status.HTTP_201_CREATED)
async def create_customer(
    payload: CustomerCreate,
    service: CustomerService = Depends(get_customer_service),
) -> CustomerRead:
    customer = await service.create(payload)
    return CustomerRead.model_validate(customer)


@router.get("", response_model=Page[CustomerRead])
async def list_customers(
    params: ListParams = Depends(list_params),
    service: CustomerService = Depends(get_customer_service),
) -> Page[CustomerRead]:
    rows, total = await service.list(
        search=params.search, page=params.page, size=params.size, sort_desc=params.sort_desc
    )
    items = [CustomerRead.model_validate(row) for row in rows]
    return Page.build(items=items, total=total, page=params.page, size=params.size)


@router.get("/{customer_id}", response_model=CustomerRead)
async def get_customer(
    customer_id: int,
    service: CustomerService = Depends(get_customer_service),
) -> CustomerRead:
    customer = await service.get(customer_id)
    return CustomerRead.model_validate(customer)


@router.delete("/{customer_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_customer(
    customer_id: int,
    service: CustomerService = Depends(get_customer_service),
) -> None:
    await service.delete(customer_id)
