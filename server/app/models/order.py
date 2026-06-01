import enum
from datetime import datetime
from decimal import Decimal
from typing import TYPE_CHECKING

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    Enum as SAEnum,
    ForeignKey,
    Integer,
    Numeric,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin

if TYPE_CHECKING:
    from app.models.customer import Customer
    from app.models.product import Product


class OrderStatus(str, enum.Enum):
    # Forward progression: CONFIRMED -> DISPATCHED -> DELIVERED.
    # CANCELLED is a side-branch only reachable from CONFIRMED (once stock has
    # left the warehouse, the correct move is a return, not a cancellation).
    CONFIRMED = "CONFIRMED"
    DISPATCHED = "DISPATCHED"
    DELIVERED = "DELIVERED"
    CANCELLED = "CANCELLED"


class Order(Base, TimestampMixin):
    __tablename__ = "orders"

    id: Mapped[int] = mapped_column(primary_key=True)

    # RESTRICT instead of CASCADE: a customer is never hard-deleted (soft delete),
    # so their order history stays intact and resolvable.
    customer_id: Mapped[int] = mapped_column(
        ForeignKey("customers.id", ondelete="RESTRICT"), nullable=False, index=True
    )

    status: Mapped[OrderStatus] = mapped_column(
        SAEnum(OrderStatus, name="order_status"),
        nullable=False,
        default=OrderStatus.CONFIRMED,
    )

    # Computed by the backend from the line items — never accepted from the client.
    total_amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)

    # Stamped the moment each transition happens so the UI can show a real timeline.
    dispatched_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    delivered_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    cancelled_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    customer: Mapped["Customer"] = relationship(back_populates="orders")
    items: Mapped[list["OrderItem"]] = relationship(
        back_populates="order",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )

    # Convenience read-only views used by the response schemas. They only read
    # already-loaded relationships (callers eager-load customer/items), so no
    # lazy IO is triggered in async context.
    @property
    def customer_name(self) -> str:
        return self.customer.name

    @property
    def item_count(self) -> int:
        return len(self.items)

    def __repr__(self) -> str:
        return f"<Order id={self.id} customer_id={self.customer_id} total={self.total_amount}>"


class OrderItem(Base, TimestampMixin):
    __tablename__ = "order_items"

    id: Mapped[int] = mapped_column(primary_key=True)

    order_id: Mapped[int] = mapped_column(
        ForeignKey("orders.id", ondelete="CASCADE"), nullable=False, index=True
    )
    product_id: Mapped[int] = mapped_column(
        ForeignKey("products.id", ondelete="RESTRICT"), nullable=False, index=True
    )

    quantity: Mapped[int] = mapped_column(Integer, nullable=False)

    # Price captured at purchase time so later price edits don't rewrite history.
    unit_price: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    line_total: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)

    order: Mapped["Order"] = relationship(back_populates="items")
    product: Mapped["Product"] = relationship()

    @property
    def product_name(self) -> str:
        return self.product.name

    @property
    def product_image_url(self) -> str | None:
        return self.product.image_url

    __table_args__ = (
        CheckConstraint("quantity > 0", name="ck_order_items_quantity_positive"),
    )

    def __repr__(self) -> str:
        return f"<OrderItem order_id={self.order_id} product_id={self.product_id} qty={self.quantity}>"
