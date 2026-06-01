from typing import TYPE_CHECKING

from sqlalchemy import Index, String, text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin

if TYPE_CHECKING:
    from app.models.order import Order


class Customer(Base, TimestampMixin):
    __tablename__ = "customers"

    id: Mapped[int] = mapped_column(primary_key=True)

    name: Mapped[str] = mapped_column(String(255), nullable=False)
    email: Mapped[str] = mapped_column(String(320), nullable=False)
    phone: Mapped[str | None] = mapped_column(String(32))

    is_deleted: Mapped[bool] = mapped_column(nullable=False, default=False, server_default=text("false"))

    orders: Mapped[list["Order"]] = relationship(back_populates="customer")

    __table_args__ = (
        # Unique among live customers only; matches the soft-delete behaviour on SKU.
        Index(
            "uq_customers_email_active",
            "email",
            unique=True,
            postgresql_where=text("is_deleted = false"),
        ),
    )

    def __repr__(self) -> str:
        return f"<Customer id={self.id} email={self.email!r}>"
