"""product image + order dispatch/delivery workflow

Revision ID: 0002_workflow
Revises: 0001_initial
Create Date: 2026-06-01

"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "0002_workflow"
down_revision: Union[str, None] = "0001_initial"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("products", sa.Column("image_url", sa.String(length=500), nullable=True))

    # Postgres enums need ALTER TYPE ... ADD VALUE for each new label, and that
    # statement can't run inside a transaction block in older versions. The
    # COMMIT/raw connection dance keeps this safe across versions.
    conn = op.get_bind()
    conn.exec_driver_sql("COMMIT")
    conn.exec_driver_sql("ALTER TYPE order_status ADD VALUE IF NOT EXISTS 'DISPATCHED'")
    conn.exec_driver_sql("ALTER TYPE order_status ADD VALUE IF NOT EXISTS 'DELIVERED'")
    conn.exec_driver_sql("BEGIN")

    op.add_column("orders", sa.Column("dispatched_at", sa.DateTime(timezone=True), nullable=True))
    op.add_column("orders", sa.Column("delivered_at", sa.DateTime(timezone=True), nullable=True))
    op.add_column("orders", sa.Column("cancelled_at", sa.DateTime(timezone=True), nullable=True))


def downgrade() -> None:
    op.drop_column("orders", "cancelled_at")
    op.drop_column("orders", "delivered_at")
    op.drop_column("orders", "dispatched_at")
    # Reverting enum values is destructive (would need to migrate rows first),
    # so we leave the enum labels in place on downgrade — they're harmless.
    op.drop_column("products", "image_url")
