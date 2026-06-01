from fastapi import APIRouter, Depends, status

from app.api.deps import ListParams, get_order_service, list_params
from app.schemas.common import Page
from app.schemas.order import OrderCreate, OrderRead, OrderStatusUpdate, OrderSummary
from app.services.order import OrderService

router = APIRouter(prefix="/orders", tags=["orders"])


@router.post("", response_model=OrderRead, status_code=status.HTTP_201_CREATED)
async def create_order(
    payload: OrderCreate,
    service: OrderService = Depends(get_order_service),
) -> OrderRead:
    order = await service.create(payload)
    return OrderRead.model_validate(order)


@router.get("", response_model=Page[OrderSummary])
async def list_orders(
    params: ListParams = Depends(list_params),
    service: OrderService = Depends(get_order_service),
) -> Page[OrderSummary]:
    rows, total = await service.list(page=params.page, size=params.size, sort_desc=params.sort_desc)
    items = [OrderSummary.model_validate(row) for row in rows]
    return Page.build(items=items, total=total, page=params.page, size=params.size)


@router.get("/{order_id}", response_model=OrderRead)
async def get_order(
    order_id: int,
    service: OrderService = Depends(get_order_service),
) -> OrderRead:
    order = await service.get(order_id)
    return OrderRead.model_validate(order)


@router.patch("/{order_id}/status", response_model=OrderRead)
async def update_order_status(
    order_id: int,
    payload: OrderStatusUpdate,
    service: OrderService = Depends(get_order_service),
) -> OrderRead:
    order = await service.update_status(order_id, payload.status)
    return OrderRead.model_validate(order)


@router.delete("/{order_id}", status_code=status.HTTP_204_NO_CONTENT)
async def cancel_order(
    order_id: int,
    service: OrderService = Depends(get_order_service),
) -> None:
    await service.cancel(order_id)
