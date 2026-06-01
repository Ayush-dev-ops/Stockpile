
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "0003_category"
down_revision: Union[str, None] = "0002_workflow"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("products", sa.Column("category", sa.String(length=64), nullable=True))
    op.create_index("ix_products_category", "products", ["category"])


def downgrade() -> None:
    op.drop_index("ix_products_category", table_name="products")
    op.drop_column("products", "category")
