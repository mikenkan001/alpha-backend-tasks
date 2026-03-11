"""create briefings tables

Revision ID: 0001_create_briefings
Revises: 
Create Date: 2025-01-01 00:00:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

revision: str = "0001_create_briefings"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "briefings",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("company_name", sa.String(255), nullable=False),
        sa.Column("ticker", sa.String(20), nullable=False),
        sa.Column("sector", sa.String(100), nullable=False),
        sa.Column("analyst_name", sa.String(255), nullable=False),
        sa.Column("summary", sa.Text, nullable=False),
        sa.Column("recommendation", sa.String(50), nullable=False),
        sa.Column("generated_html", sa.Text, nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )

    op.create_table(
        "briefing_key_points",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("briefing_id", sa.String(36), sa.ForeignKey("briefings.id", ondelete="CASCADE"), nullable=False),
        sa.Column("content", sa.Text, nullable=False),
        sa.Column("order_index", sa.Integer, nullable=False, default=0),
    )

    op.create_table(
        "briefing_risks",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("briefing_id", sa.String(36), sa.ForeignKey("briefings.id", ondelete="CASCADE"), nullable=False),
        sa.Column("content", sa.Text, nullable=False),
        sa.Column("order_index", sa.Integer, nullable=False, default=0),
    )

    op.create_table(
        "briefing_metrics",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("briefing_id", sa.String(36), sa.ForeignKey("briefings.id", ondelete="CASCADE"), nullable=False),
        sa.Column("name", sa.String(100), nullable=False),
        sa.Column("value", sa.String(255), nullable=False),
    )


def downgrade() -> None:
    op.drop_table("briefing_metrics")
    op.drop_table("briefing_risks")
    op.drop_table("briefing_key_points")
    op.drop_table("briefings")
