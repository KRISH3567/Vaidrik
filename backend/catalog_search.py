"""Catalog search across seeded CDSCO NSQ alerts and NPPA statutory price ceilings."""
from __future__ import annotations

from pathlib import Path

from db import get_conn
from models import BATCH_SCOPE_NOTICE


def search_medicines(query: str, db_path: Path | None = None) -> dict:
    """Search flagged batches and NPPA price ceiling schedules matching a brand, salt, or batch code."""
    q = query.strip().lower()
    with get_conn(db_path) as conn:
        alerts = conn.execute("SELECT * FROM nsq_alerts ORDER BY cdsco_list_month DESC").fetchall()
        ceilings = conn.execute("SELECT * FROM nppa_ceilings").fetchall()

    matched_alerts = []
    for row in alerts:
        haystack = f"{row['medicine_name']} {row['salt_composition']} {row['manufacturer']} {row['batch_number']}".lower()
        if not q or q in haystack:
            matched_alerts.append(
                {
                    "alert_id": row["alert_id"],
                    "medicine_name": row["medicine_name"],
                    "salt_composition": row["salt_composition"],
                    "manufacturer": row["manufacturer"],
                    "batch_number": row["batch_number"],
                    "expiry_date": row["expiry_date"],
                    "alert_type": row["alert_type"],
                    "failure_category": row["failure_category"],
                    "plain_english_summary": row["plain_english_summary"],
                    "technical_reason": row["technical_reason"],
                    "cdsco_list_month": row["cdsco_list_month"],
                    "lab_name": row["lab_name"],
                    "gazette_ref": row["gazette_ref"],
                }
            )

    matched_ceilings = []
    for row in ceilings:
        haystack = f"{row['formulation_key']} {row['formulation_label']} {row['aliases']}".lower()
        if not q or q in haystack:
            matched_ceilings.append(
                {
                    "formulation_label": row["formulation_label"],
                    "ceiling_per_unit": row["ceiling_per_unit"],
                    "gst_percent": row["gst_percent"],
                    "notification_ref": row["notification_ref"],
                }
            )

    has_flagged = len(matched_alerts) > 0
    verdict_badge = "YES" if has_flagged else "NO"
    if not q:
        summary = f"Showing {len(matched_alerts)} unsafe batches from our seeded 2026 govt warning list."
    elif has_flagged:
        summary = (
            f"WARNING FOUND — {len(matched_alerts)} specific batch(es) of '{query.strip()}' failed govt safety checks. "
            "Check your strip's exact Batch No. below."
        )
    else:
        summary = (
            f"Not on our seeded 2026 govt warning list for '{query.strip()}'. Check your strip's exact batch and expiry date before taking."
        )

    return {
        "query": query.strip(),
        "has_flagged_batches": has_flagged,
        "verdict_badge": verdict_badge,
        "summary": summary,
        "batch_scope_notice": BATCH_SCOPE_NOTICE,
        "alerts": matched_alerts,
        "nppa_schedules": matched_ceilings,
    }
