from datetime import datetime, timezone
from decimal import Decimal

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import (
    ConflictError,
    InsufficientStockError,
    NotFoundError,
)
from app.models.order import Order, OrderItem, OrderStatus


# Forward-only transition table. Anything not listed is rejected.
_LEGAL_TRANSITIONS: dict[OrderStatus, set[OrderStatus]] = {
    OrderStatus.CONFIRMED: {OrderStatus.DISPATCHED, OrderStatus.CANCELLED},
    OrderStatus.DISPATCHED: {OrderStatus.DELIVERED},
    OrderStatus.DELIVERED: set(),
    OrderStatus.CANCELLED: set(),
}
from app.repositories.customer import CustomerRepository
from app.repositories.order import OrderRepository
from app.repositories.product import ProductRepository
from app.schemas.order import OrderCreate


class OrderService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.products = ProductRepository(session)
        self.customers = CustomerRepository(session)
        self.orders = OrderRepository(session)

    async def create(self, data: OrderCreate) -> Order:
        """Place an order atomically.

        Everything below runs in a single transaction: validate the customer,
        lock and check each product's stock, compute the total server-side,
        deduct inventory, and persist the order. Any failure rolls the whole
        thing back, so stock is never deducted for an order that didn't commit.
        """
        # Collapse duplicate product lines into one so a product is locked and
        # checked exactly once, and we can't oversell by splitting a request.
        requested: dict[int, int] = {}
        for line in data.items:
            requested[line.product_id] = requested.get(line.product_id, 0) + line.quantity

        customer = await self.customers.get(data.customer_id)
        if customer is None:
            raise NotFoundError(f"Customer {data.customer_id} not found.")

        order = Order(customer_id=customer.id, status=OrderStatus.CONFIRMED, total_amount=Decimal("0"))
        running_total = Decimal("0")

        # Sorting the ids gives every concurrent order the same lock order,
        # which avoids deadlocks when two orders touch the same products.
        for product_id in sorted(requested):
            quantity = requested[product_id]
            product = await self.products.get_for_update(product_id)
            if product is None:
                raise NotFoundError(f"Product {product_id} not found.")
            if product.quantity < quantity:
                raise InsufficientStockError(product.name, quantity, product.quantity)

            line_total = product.price * quantity
            running_total += line_total
            product.quantity -= quantity

            order.items.append(
                OrderItem(
                    product_id=product.id,
                    quantity=quantity,
                    unit_price=product.price,
                    line_total=line_total,
                )
            )

        order.total_amount = running_total
        self.orders.add(order)
        # Single commit: every stock deduction and the order persist together,
        # and the row locks above are held until exactly this point.
        await self.session.commit()

        # Re-load with relations so the response carries product/customer names.
        return await self.orders.get_with_items(order.id)

    async def get(self, order_id: int) -> Order:
        order = await self.orders.get_with_items(order_id)
        if order is None:
            raise NotFoundError(f"Order {order_id} not found.")
        return order

    async def list(self, *, page: int, size: int, sort_desc: bool):
        return await self.orders.list(page=page, size=size, sort_desc=sort_desc)

    async def cancel(self, order_id: int) -> Order:
        """Cancel a CONFIRMED order and return its reserved stock, atomically.

        Once an order has been dispatched the stock is physically gone, so
        cancelling no longer makes sense — the operator should process a
        return instead. The status guard keeps the restock idempotent.
        """
        order = await self.orders.get_with_items(order_id)
        if order is None:
            raise NotFoundError(f"Order {order_id} not found.")
        if order.status != OrderStatus.CONFIRMED:
            raise ConflictError(
                f"Order {order_id} can't be cancelled from status {order.status.value}."
            )

        for item in order.items:
            product = await self.products.get_for_update(item.product_id)
            # A soft-deleted product can't be restocked; everything else is.
            if product is not None:
                product.quantity += item.quantity

        order.status = OrderStatus.CANCELLED
        order.cancelled_at = datetime.now(timezone.utc)
        await self.session.commit()
        return await self.orders.get_with_items(order.id)

    async def update_status(self, order_id: int, new_status: OrderStatus) -> Order:
        """Move an order forward through the dispatch/delivery workflow.

        Transitions are constrained by _LEGAL_TRANSITIONS so the API can't be
        used to skip steps or move backwards. CANCELLED has its own endpoint
        because cancelling needs to restock atomically.
        """
        order = await self.orders.get_with_items(order_id)
        if order is None:
            raise NotFoundError(f"Order {order_id} not found.")

        if new_status == OrderStatus.CANCELLED:
            # Force callers through the dedicated path so we don't accidentally
            # skip the restock when somebody PATCHes status=CANCELLED.
            raise ConflictError(
                "Use DELETE /orders/{id} to cancel an order — it restocks atomically."
            )

        allowed = _LEGAL_TRANSITIONS[order.status]
        if new_status not in allowed:
            raise ConflictError(
                f"Cannot move order {order_id} from {order.status.value} to {new_status.value}."
            )

        now = datetime.now(timezone.utc)
        order.status = new_status
        if new_status == OrderStatus.DISPATCHED:
            order.dispatched_at = now
        elif new_status == OrderStatus.DELIVERED:
            order.delivered_at = now

        await self.session.commit()
        return await self.orders.get_with_items(order.id)
