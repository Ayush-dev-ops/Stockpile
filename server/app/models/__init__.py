# Importing the models here ensures they are all registered on Base.metadata,
# which is what Alembic's autogenerate inspects.
from app.models.customer import Customer
from app.models.order import Order, OrderItem, OrderStatus
from app.models.product import Product

__all__ = ["Customer", "Order", "OrderItem", "OrderStatus", "Product"]
