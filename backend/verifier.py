"""Deterministic safety batch verification, homoglyph matching, expiry checks, and NPPA math."""
from __future__ import annotations

import calendar
from datetime import date
from pathlib import Path
import re
from typing import Optional

from db import get_conn, normalize_homoglyph
from models import LabProof, PriceForensics, VerifyRequest, VerifyResponse


DISCLAIMER = (
    "Official batch and govt price check only, not a doctor prescription. "
    "Always ask a doctor or medical shop before stopping regular medicine."
)

BATCH_SCOPE_NOTICE = (
    "A govt lab safety notice applies strictly to the exact listed batch number, "
    "not necessarily to every pack of that medicine brand."
)

MONTH_MAP = {
    "JAN": 1, "FEB": 2, "MAR": 3, "APR": 4, "MAY": 5, "JUN": 6,
    "JUL": 7, "AUG": 8, "SEP": 9, "SEPT": 9, "OCT": 10, "NOV": 11, "DEC": 12,
}


def parse_expiry_date(raw: str) -> Optional[date]:
    text = raw.strip().upper()
    if not text:
        return None

    m_num = re.match(r"^(\d{1,2})\s*[/\-]\s*(\d{2,4})$", text)
    if m_num:
        month = int(m_num.group(1))
        year = int(m_num.group(2))
        if year < 100:
            year += 2000
        if 1 <= month <= 12 and 2000 <= year <= 2099:
            return date(year, month, calendar.monthrange(year, month)[1])

    m_ym = re.match(r"^(\d{4})\s*[/\-]\s*(\d{1,2})$", text)
    if m_ym:
        year = int(m_ym.group(1))
        month = int(m_ym.group(2))
        if 1 <= month <= 12 and 2000 <= year <= 2099:
            return date(year, month, calendar.monthrange(year, month)[1])

    m_txt = re.match(r"^([A-Z]{3,4})[\s\-/]*(\d{2,4})$", text)
    if m_txt and m_txt.group(1) in MONTH_MAP:
        month = MONTH_MAP[m_txt.group(1)]
        year = int(m_txt.group(2))
        if year < 100:
            year += 2000
        if 2000 <= year <= 2099:
            return date(year, month, calendar.monthrange(year, month)[1])

    return None


def _tokens(value: str) -> set[str]:
    return {t for t in re.split(r"[^a-z0-9]+", value.lower()) if len(t) >= 2}


def _medicine_matches(query_name: str, query_salt: str, row_name: str, row_salt: str) -> bool:
    combined_query = f"{query_name} {query_salt}".lower()
    row_name_low = row_name.lower()
    if row_name_low in combined_query or (query_name.strip().lower() in row_name_low and len(query_name.strip()) >= 3):
        return True
    qt = _tokens(combined_query)
    st = _tokens(f"{row_name} {row_salt}")
    overlap = qt & st
    return len(overlap) >= 2 or (len(overlap) == 1 and any(len(tok) >= 6 for tok in overlap))


def compute_nppa_forensics(
    medicine_name: str,
    salt_composition: str,
    mrp_printed: Optional[float],
    units: int,
    gst_override: Optional[float],
    db_path: Path | None = None,
) -> PriceForensics:
    combined = f"{medicine_name} {salt_composition}".lower()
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


def verify_medicine(req: VerifyRequest, db_path: Path | None = None, today: Optional[date] = None) -> VerifyResponse:
    ref_today = today or date.today()
    raw_batch = re.sub(r"[\s\-/]+", "", req.batch_number.strip().upper())
    norm_batch = normalize_homoglyph(req.batch_number)

    expiry_dt = parse_expiry_date(req.expiry_date)
    if expiry_dt is None:
        expiry_status = "unknown"
        expiry_message = "Could not read expiry date. Check EXP printed on the strip before taking it."
    elif expiry_dt < ref_today:
        expiry_status = "expired"
        expiry_message = f"This strip expired on {expiry_dt.strftime('%b %Y')}. Do not eat expired medicine."
    else:
        expiry_status = "valid"
        expiry_message = f"Expiry date {expiry_dt.strftime('%b %Y')} is not expired."

    with get_conn(db_path) as conn:
        all_alerts = conn.execute("SELECT * FROM nsq_alerts").fetchall()

    exact_match = None
    homoglyph_match = None
    other_brand_batches: list[str] = []

    for row in all_alerts:
        row_batch_clean = re.sub(r"[\s\-/]+", "", row["batch_number"].strip().upper())
        row_batch_norm = row["batch_normalized"]
        med_ok = _medicine_matches(req.medicine_name, req.salt_composition, row["medicine_name"], row["salt_composition"])

        if row_batch_clean == raw_batch:
            exact_match = row
            break
        if row_batch_norm == norm_batch and homoglyph_match is None:
            homoglyph_match = row
        if med_ok and row["batch_number"] not in other_brand_batches:
            other_brand_batches.append(row["batch_number"])

    chosen = exact_match or homoglyph_match
    match_type = "none"
    if exact_match is not None:
        match_type = "exact"
    elif homoglyph_match is not None:
        match_type = "homoglyph_normalized"
    elif other_brand_batches:
        match_type = "brand_other_batches"

    price_info = compute_nppa_forensics(
        req.medicine_name,
        req.salt_composition,
        req.mrp_printed,
        req.units,
        req.gst_percent,
        db_path=db_path,
    )

    lab_proof = None
    if chosen is not None:
        lab_proof = LabProof(
            alert_id=chosen["alert_id"],
            cdsco_list_month=chosen["cdsco_list_month"],
            lab_name=chosen["lab_name"],
            gazette_ref=chosen["gazette_ref"],
            failure_category=chosen["failure_category"],
            technical_reason=chosen["technical_reason"],
            manufacturer=chosen["manufacturer"],
            batch_number=chosen["batch_number"],
            alert_type=chosen["alert_type"],
        )

    # Determine unified verdict deterministically
    if exact_match is not None:
        status = "Flagged Batch / Overcharge"
        kind_label = "Fake / Duplicate Batch Alert" if exact_match["alert_type"] == "SPURIOUS" else "Failed Govt Lab Test"
        headline = f"{kind_label}: Do not take batch {exact_match['batch_number']}"
        plain_reason = exact_match["plain_english_summary"]
        if price_info.overcharge_detected:
            plain_reason += (
                f" Also, the price Rs. {price_info.mrp_printed:.2f} is Rs. {price_info.overcharge_amount:.2f} "
                f"more than India's legal max price of Rs. {price_info.legal_max_mrp:.2f}."
            )
        steps = [
            "Do not eat pills or take doses from this exact batch strip.",
            "Keep the medicine strip and shop bill together as proof.",
            "Show this report at the medical shop for a fresh batch or refund, or call Consumer Helpline 1915.",
        ]
    elif price_info.overcharge_detected:
        status = "Flagged Batch / Overcharge"
        headline = f"Safe Batch — Charged Rs. {price_info.overcharge_amount:.2f} Over Govt Price Limit"
        plain_reason = (
            f"The Indian govt max legal price is Rs. {price_info.legal_max_mrp:.2f} (including {price_info.gst_percent:.0f}% tax) "
            f"for {price_info.units_evaluated} tablets/units. Your price of "
            f"Rs. {price_info.mrp_printed:.2f} charged Rs. {price_info.overcharge_amount:.2f} extra. "
            "No lab safety problem was found for the batch number itself."
        )
        steps = [
            "You do not need to panic about the pills — the batch number itself has no safety recall.",
            "Show this price proof at the medical shop and ask why extra money was charged.",
            "Download the Chemist Proof PDF or report overcharging on Consumer Helpline 1915.",
        ]
    elif homoglyph_match is not None or expiry_status == "expired" or len(raw_batch) < 4:
        status = "Check Needed"
        if homoglyph_match is not None:
            headline = f"Look closely: Batch {req.batch_number} looks like unsafe batch {homoglyph_match['batch_number']}"
            plain_reason = (
                f"Your batch code {req.batch_number} looks very close to unsafe batch {homoglyph_match['batch_number']} "
                "(light glare often mixes up O vs 0, I vs 1, or S vs 5). Please check the strip stamp in clear light. "
                + homoglyph_match["plain_english_summary"]
            )
        elif expiry_status == "expired":
            headline = f"Expired Medicine: Do not take {req.medicine_name}"
            plain_reason = expiry_message + " Do not take expired pills even if the batch number was never recalled."
        else:
            headline = "Batch number is too short — please check the strip again"
            plain_reason = "Batch codes on Indian strips usually have 5 to 10 letters and numbers. Check every character on the back edge."
        steps = [
            "Tilt the strip in clear light so 0 vs O and 1 vs I are easy to tell apart.",
            "Fix the Batch No. above and run Check Safety again.",
        ]
    else:
        status = "No Alert Found"
        headline = f"No safety warning found for batch {req.batch_number.strip()}"
        if other_brand_batches:
            plain_reason = (
                f"Your batch {req.batch_number.strip()} is NOT on the 2026 govt unsafe batch list. "
                f"Note that {len(other_brand_batches)} other batch code(s) of this medicine failed tests earlier, "
                "but warnings apply only to those exact batch numbers."
            )
        else:
            plain_reason = (
                f"Batch {req.batch_number.strip()} did not match any unsafe batch in our 2026 govt alert list."
            )
        if price_info.nppa_matched and price_info.legal_max_mrp is not None and price_info.mrp_printed is not None:
            plain_reason += (
                f" Your price of Rs. {price_info.mrp_printed:.2f} is fair and within the legal top limit of "
                f"Rs. {price_info.legal_max_mrp:.2f}."
            )
        steps = [
            "Check that the expiry date has not passed and the foil seal is tight before taking.",
            "Save this strip to My Home Box so Vaidrik checks it for you when new monthly notices come out.",
        ]

    return VerifyResponse(
        status=status,
        headline=headline,
        plain_english_reason=plain_reason,
        batch_scope_notice=BATCH_SCOPE_NOTICE,
        disclaimer=DISCLAIMER,
        match_type=match_type,
        normalized_batch_input=norm_batch,
        expiry_status=expiry_status,
        expiry_message=expiry_message,
        matched_alert=lab_proof,
        other_flagged_batches=[b for b in other_brand_batches if b != (chosen["batch_number"] if chosen else "")],
        price_forensics=price_info,
        next_steps=steps,
    )


def search_medicines(query: str, db_path: Path | None = None) -> dict:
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
