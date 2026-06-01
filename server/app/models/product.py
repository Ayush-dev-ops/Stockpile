from decimal import Decimal

from sqlalchemy import CheckConstraint, Index, Integer, Numeric, String, text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base, TimestampMixin


class Product(Base, TimestampMixin):
    __tablename__ = "products"

    id: Mapped[int] = mapped_column(primary_key=True)

    sku: Mapped[str] = mapped_column(String(64), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str | None] = mapped_column(String(1000))
    image_url: Mapped[str | None] = mapped_column(String(500))
    category: Mapped[str | None] = mapped_column(String(64), index=True)

    price: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    quantity: Mapped[int] = mapped_column(Integer, nullable=False, default=0)

    # Below this level the dashboard flags the product as "low stock".
    low_stock_threshold: Mapped[int] = mapped_column(Integer, nullable=False, default=10)

    # Soft delete: rows are kept so historical order items still resolve, but the
    # product disappears from listings and frees up its SKU for reuse.
    is_deleted: Mapped[bool] = mapped_column(nullable=False, default=False, server_default=text("false"))

    __table_args__ = (
        # Last line of defence: the DB itself refuses to ever store negative stock,
        # even if a bug slips past the service layer.
        CheckConstraint("quantity >= 0", name="ck_products_quantity_non_negative"),
        CheckConstraint("price >= 0", name="ck_products_price_non_negative"),
        # SKU is unique only among live products, so a deleted SKU can be reissued.
        Index(
            "uq_products_sku_active",
            "sku",
            unique=True,
            postgresql_where=text("is_deleted = false"),
        ),
    )

    def __repr__(self) -> str:
        return f"<Product id={self.id} sku={self.sku!r} qty={self.quantity}>"
