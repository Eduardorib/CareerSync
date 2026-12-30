"""applications and stage events

Revision ID: 0002
Revises: 0001
"""

import sqlalchemy as sa
from alembic import op

revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None

TIMESTAMP = sa.DateTime(timezone=True)

STAGES = (
    "'interest', 'applied', 'screening', 'interview', 'technical_test', "
    "'offer', 'closed'"
)
REASONS = "'hired', 'rejected', 'withdrawn', 'no_response'"


def _checks(table: str) -> list[sa.CheckConstraint]:
    return [
        sa.CheckConstraint(f"stage IN ({STAGES})", name=f"ck_{table}_stage"),
        sa.CheckConstraint(
            f"closing_reason IN ({REASONS})", name=f"ck_{table}_closing_reason"
        ),
        sa.CheckConstraint(
            "(stage = 'closed') = (closing_reason IS NOT NULL)",
            name=f"ck_{table}_closed_reason",
        ),
    ]


def upgrade() -> None:
    op.create_table(
        "applications",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("company", sa.Text(), nullable=False),
        sa.Column("role", sa.Text(), nullable=False),
        sa.Column("source", sa.Text(), nullable=True),
        sa.Column("url", sa.Text(), nullable=True),
        sa.Column("applied_on", sa.Date(), nullable=True),
        sa.Column("job_description", sa.Text(), nullable=True),
        sa.Column("stage", sa.Text(), nullable=False),
        sa.Column("closing_reason", sa.Text(), nullable=True),
        sa.Column("stage_changed_at", TIMESTAMP, nullable=False),
        sa.Column("created_at", TIMESTAMP, nullable=False),
        sa.Column("updated_at", TIMESTAMP, nullable=False),
        sa.Column("deleted_at", TIMESTAMP, nullable=True),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["users.id"],
            name="fk_applications_user_id_users",
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name="pk_applications"),
        *_checks("applications"),
    )
    op.create_index(
        "ix_applications_user_id",
        "applications",
        ["user_id", "stage", "stage_changed_at"],
    )
    op.create_table(
        "stage_events",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("application_id", sa.Uuid(), nullable=False),
        sa.Column("stage", sa.Text(), nullable=False),
        sa.Column("closing_reason", sa.Text(), nullable=True),
        sa.Column("occurred_at", TIMESTAMP, nullable=False),
        sa.ForeignKeyConstraint(
            ["application_id"],
            ["applications.id"],
            name="fk_stage_events_application_id_applications",
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name="pk_stage_events"),
        *_checks("stage_events"),
    )
    op.create_index(
        "ix_stage_events_application_id", "stage_events", ["application_id"]
    )


def downgrade() -> None:
    op.drop_table("stage_events")
    op.drop_table("applications")
