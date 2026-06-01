from datetime import datetime
from decimal import Decimal
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, computed_field, field_validator

# Money values are bounded to two decimal places to match the NUMERIC(12,2) columns.
Money = Annotated[Decimal, Field(max_digits=12, decimal_places=2)]


class ProductCreate(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    sku: str = Field(min_length=1, max_length=64)
    description: str | None = Field(default=None, max_length=1000)
    image_url: str | None = Field(default=None, max_length=500)
    category: str | None = Field(default=None, max_length=64)
    price: Money = Field(ge=0)
    quantity: int = Field(ge=0)
    low_stock_threshold: int = Field(default=10, ge=0)

    @field_validator("sku")
    @classmethod
    def normalize_sku(cls, value: str) -> str:
        # SKUs are matched exactly, so trim stray whitespace before it bites us.
        return value.strip()


class ProductUpdate(BaseModel):
    """All fields optional — this is a partial update (PATCH semantics over PUT)."""

    name: str | None = Field(default=None, min_length=1, max_length=255)
    sku: str | None = Field(default=None, min_length=1, max_length=64)
    description: str | None = Field(default=None, max_length=1000)
    image_url: str | None = Field(default=None, max_length=500)
    category: str | None = Field(default=None, max_length=64)
    price: Money | None = Field(default=None, ge=0)
    quantity: int | None = Field(default=None, ge=0)
    low_stock_threshold: int | None = Field(default=None, ge=0)

    @field_validator("sku")
    @classmethod
    def normalize_sku(cls, value: str | None) -> str | None:
        return value.strip() if value is not None else value


class ProductRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    sku: str
    name: str
    description: str | None
    image_url: str | None
    category: str | None
    price: Decimal
    quantity: int
    low_stock_threshold: int
    created_at: datetime
    updated_at: datetime

    @computed_field
    @property
    def is_low_stock(self) -> bool:
        return self.quantity <= self.low_stock_threshold
