
import asyncio
from decimal import Decimal

from app.db.session import SessionLocal
from app.schemas.customer import CustomerCreate
from app.schemas.order import OrderCreate, OrderItemCreate
from app.schemas.product import ProductCreate
from app.services.customer import CustomerService
from app.services.order import OrderService
from app.services.product import ProductService


PRODUCTS = [
    {
        "sku": "DSK-CHAIR-01",
        "name": "Ergonomic Desk Chair",
        "category": "Furniture",
        "price": Decimal("15499.00"),
        "quantity": 40,
        "low_stock_threshold": 10,
        "image_url": "https://images.unsplash.com/photo-1592078615290-033ee584e267?w=400&q=80",
        "description": "Mesh-back, lumbar support, adjustable arms.",
    },
    {
        "sku": "MON-27-4K",
        "name": '27" 4K Monitor',
        "category": "Electronics",
        "price": Decimal("27999.00"),
        "quantity": 18,
        "low_stock_threshold": 8,
        "image_url": "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&q=80",
        "description": "IPS panel, 60Hz, USB-C input.",
    },
    {
        "sku": "KB-MECH-87",
        "name": "Mechanical Keyboard (TKL)",
        "category": "Peripherals",
        "price": Decimal("8499.00"),
        "quantity": 6,
        "low_stock_threshold": 12,
        "image_url": "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&q=80",
        "description": "Hot-swappable switches, PBT keycaps.",
    },
    {
        "sku": "MOUSE-WL-02",
        "name": "Wireless Mouse",
        "category": "Peripherals",
        "price": Decimal("2299.00"),
        "quantity": 120,
        "low_stock_threshold": 25,
        "image_url": "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&q=80",
        "description": "Bluetooth + 2.4GHz, silent click.",
    },
    {
        "sku": "USB-C-HUB-7",
        "name": "7-in-1 USB-C Hub",
        "category": "Accessories",
        "price": Decimal("3499.00"),
        "quantity": 3,
        "low_stock_threshold": 10,
        "image_url": "https://images.unsplash.com/photo-1625948515291-69613efd103f?w=400&q=80",
        "description": "HDMI, Ethernet, SD, 3× USB-A.",
    },
    {
        "sku": "LAMP-LED-01",
        "name": "LED Desk Lamp",
        "category": "Furniture",
        "price": Decimal("2799.00"),
        "quantity": 60,
        "low_stock_threshold": 15,
        "image_url": "https://images.unsplash.com/photo-1565636192335-e1c11e2f3b30?w=400&q=80",
        "description": "Adjustable colour temperature, 10W.",
    },
    {
        "sku": "HDPHN-OE-01",
        "name": "Over-Ear Headphones",
        "category": "Electronics",
        "price": Decimal("11999.00"),
        "quantity": 22,
        "low_stock_threshold": 8,
        "image_url": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80",
        "description": "Active noise cancelling, 30h battery.",
    },
    {
        "sku": "WBC-FHD-01",
        "name": "1080p Webcam",
        "category": "Accessories",
        "price": Decimal("4299.00"),
        "quantity": 14,
        "low_stock_threshold": 10,
        "image_url": "https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac?w=400&q=80",
        "description": "Auto-focus, dual-mic, USB-A.",
    },
]

CUSTOMERS = [
    {"name": "Aarav Sharma", "email": "aarav.sharma@example.com", "phone": "+91 98100 11223"},
    {"name": "Priya Nair", "email": "priya.nair@example.com", "phone": "+91 99230 44556"},
    {"name": "Rahul Verma", "email": "rahul.verma@example.com", "phone": None},
]


async def seed() -> None:
    async with SessionLocal() as session:
        products = ProductService(session)

        _, existing = await products.list(search=None, page=1, size=1, sort_desc=True)
        if existing:
            print("Database already has products — skipping seed.")
            return

        created_products = [await products.create(ProductCreate(**p)) for p in PRODUCTS]

        customers = CustomerService(session)
        created_customers = [await customers.create(CustomerCreate(**c)) for c in CUSTOMERS]

        orders = OrderService(session)
        await orders.create(
            OrderCreate(
                customer_id=created_customers[0].id,
                items=[
                    OrderItemCreate(product_id=created_products[0].id, quantity=2),
                    OrderItemCreate(product_id=created_products[3].id, quantity=1),
                ],
            )
        )
        await orders.create(
            OrderCreate(
                customer_id=created_customers[1].id,
                items=[OrderItemCreate(product_id=created_products[1].id, quantity=1)],
            )
        )

        print(f"Seeded {len(created_products)} products, {len(created_customers)} customers, 2 orders.")


if __name__ == "__main__":
    asyncio.run(seed())
