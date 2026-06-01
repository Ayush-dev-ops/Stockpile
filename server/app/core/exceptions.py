


class AppError(Exception):
    code = "app_error"

    def __init__(self, message: str):
        self.message = message
        super().__init__(message)


class NotFoundError(AppError):
    code = "not_found"


class ConflictError(AppError):
    """A uniqueness or state conflict — e.g. duplicate SKU, already-cancelled order."""

    code = "conflict"


class InsufficientStockError(ConflictError):

    code = "insufficient_stock"

    def __init__(self, product_name: str, requested: int, available: int):
        self.product_name = product_name
        self.requested = requested
        self.available = available
        super().__init__(
            f"Insufficient stock for '{product_name}': requested {requested}, only {available} available."
        )
