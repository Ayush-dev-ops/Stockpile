from fastapi import APIRouter, Depends, Query, status

from app.api.deps import ListParams, get_product_service, list_params
from app.schemas.common import Page
from app.schemas.product import ProductCreate, ProductRead, ProductUpdate
from app.services.product import ProductService

router = APIRouter(prefix="/products", tags=["products"])


@router.post("", response_model=ProductRead, status_code=status.HTTP_201_CREATED)
async def create_product(
    payload: ProductCreate,
    service: ProductService = Depends(get_product_service),
) -> ProductRead:
    product = await service.create(payload)
    return ProductRead.model_validate(product)


@router.get("", response_model=Page[ProductRead])
async def list_products(
    params: ListParams = Depends(list_params),
    category: str | None = Query(default=None, description="Exact-match category filter"),
    sort_by: str = Query(default="created", pattern="^(created|name|price|stock)$"),
    low_stock_only: bool = Query(default=False, description="Only items at/below their low-stock threshold"),
    service: ProductService = Depends(get_product_service),
) -> Page[ProductRead]:
    rows, total = await service.list(
        search=params.search,
        page=params.page,
        size=params.size,
        sort_desc=params.sort_desc,
        category=category,
        sort_by=sort_by,
        low_stock_only=low_stock_only,
    )
    items = [ProductRead.model_validate(row) for row in rows]
    return Page.build(items=items, total=total, page=params.page, size=params.size)


@router.get("/categories", response_model=list[str])
async def list_product_categories(
    service: ProductService = Depends(get_product_service),
) -> list[str]:
    return await service.categories()


@router.get("/{product_id}", response_model=ProductRead)
async def get_product(
    product_id: int,
    service: ProductService = Depends(get_product_service),
) -> ProductRead:
    product = await service.get(product_id)
    return ProductRead.model_validate(product)


@router.put("/{product_id}", response_model=ProductRead)
async def update_product(
    product_id: int,
    payload: ProductUpdate,
    service: ProductService = Depends(get_product_service),
) -> ProductRead:
    product = await service.update(product_id, payload)
    return ProductRead.model_validate(product)


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_product(
    product_id: int,
    service: ProductService = Depends(get_product_service),
) -> None:
    await service.delete(product_id)
