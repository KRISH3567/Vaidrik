"""Deterministic NPPA statutory DPCO ceiling price math and overcharge calculations."""
from __future__ import annotations

from pathlib import Path
from typing import Optional

from db import get_conn
from models import PriceForensics


def compute_nppa_forensics(
    medicine_name: str,
    salt_composition: str,
    mrp_printed: Optional[float],
    units: int,
    gst_override: Optional[float],
    db_path: Path | None = None,
    prefetched_ceilings: list[dict] | None = None,
) -> PriceForensics:
    """Compare billed MRP against statutory DPCO formulation ceilings plus GST."""
    combined = f"{medicine_name} {salt_composition}".lower()
    if prefetched_ceilings is not None:
        ceilings = prefetched_ceilings
    else:
        with get_conn(db_path) as conn:
            ceilings = conn.execute("SELECT * FROM nppa_ceilings").fetchall()

    matched = None
    for row in ceilings:
        aliases = [a.strip().lower() for a in row["aliases"].split(",") if a.strip()]
        if row["formulation_key"].lower() in combined or any(alias in combined for alias in aliases):
            matched = row
            break

    if not matched:
        return PriceForensics(
            nppa_matched=False,
            gst_percent=gst_override if gst_override is not None else 12.0,
            units_evaluated=units,
            mrp_printed=mrp_printed,
        )

    gst = float(gst_override if gst_override is not None else matched["gst_percent"])
    ceiling_unit = float(matched["ceiling_per_unit"])
    legal_max = round(ceiling_unit * units * (1.0 + gst / 100.0), 2)

    overcharge = None
    overcharge_pct = None
    overcharge_detected = False
    if mrp_printed is not None:
        diff = round(mrp_printed - legal_max, 2)
        overcharge = max(0.0, diff)
        if legal_max > 0 and diff > 0.50:
            overcharge_detected = True
            overcharge_pct = round((diff / legal_max) * 100.0, 1)
        else:
            overcharge_pct = 0.0

    return PriceForensics(
        nppa_matched=True,
        formulation_label=matched["formulation_label"],
        notification_ref=matched["notification_ref"],
        ceiling_per_unit=ceiling_unit,
        gst_percent=gst,
        units_evaluated=units,
        legal_max_mrp=legal_max,
        mrp_printed=mrp_printed,
        overcharge_amount=overcharge,
        overcharge_percent=overcharge_pct,
        overcharge_detected=overcharge_detected,
    )
