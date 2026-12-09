"""Printable A4 Return & Consumer Grievance PDF generator using PyMuPDF (fitz)."""
from __future__ import annotations

import base64
from datetime import datetime
import io
import re
from typing import Optional

import pymupdf
from PIL import Image

from models import VerifyResponse

# Cap decoded image resolution so malformed uploads cannot trigger memory bombs during PDF export.
Image.MAX_IMAGE_PIXELS = 25_000_000


def _clean_text(text: str) -> str:
    return (
        text.replace("₹", "Rs. ")
        .replace("—", " - ")
        .replace("–", "-")
        .replace("×", "x")
        .replace("•", "-")
        .replace("’", "'")
        .replace("“", '"')
        .replace("”", '"')
    )


def _insert_fitted_textbox(
    page: pymupdf.Page,
    rect: pymupdf.Rect,
    text: str,
    *,
    fontname: str,
    color: tuple[float, float, float],
    sizes: tuple[float, ...],
) -> None:
    """Insert wrapped text while stepping down font size if needed so PyMuPDF never drops overflow text."""
    cleaned = _clean_text(text)
    for size in sizes[:-1]:
        rc = page.insert_textbox(rect, cleaned, fontsize=size, fontname=fontname, color=color)
        if rc >= 0:
            return
    page.insert_textbox(rect, cleaned, fontsize=sizes[-1], fontname=fontname, color=color)


def build_grievance_pdf(
    medicine_name: str,
    salt_composition: str,
    manufacturer: str,
    batch_number: str,
    expiry_date: str,
    verdict: VerifyResponse,
    evidence_image_data_url: Optional[str] = None,
) -> bytes:
    doc = pymupdf.open()
    page = doc.new_page(width=595, height=842)  # A4 portrait (pt)

    # Top header banner (Vaidrik Deep Navy #060A3D + #FF6E00 rule)
    page.draw_rect(pymupdf.Rect(0, 0, 595, 74), color=None, fill=(6 / 255, 10 / 255, 61 / 255))
    page.draw_rect(pymupdf.Rect(0, 74, 595, 77), color=None, fill=(1.0, 110 / 255, 0.0))
    page.insert_text(
        (36, 33),
        "Vaidrik - Return & Regulatory Evidence Sheet",
        fontsize=17,
        fontname="hebo",
        color=(1, 1, 1),
    )
    page.insert_text(
        (36, 54),
        f"Generated on {datetime.now().strftime('%d %b %Y, %I:%M %p IST')} | Consumer Verification Record",
        fontsize=9.5,
        fontname="helv",
        color=(0.82, 0.87, 0.96),
    )

    y = 92.0

    # Status callout card
    if verdict.status == "Flagged Batch / Overcharge":
        bg_rgb = (254 / 255, 242 / 255, 242 / 255)
        fg_rgb = (185 / 255, 28 / 255, 28 / 255)
    elif verdict.status == "Check Needed":
        bg_rgb = (255 / 255, 251 / 255, 235 / 255)
        fg_rgb = (180 / 255, 83 / 255, 9 / 255)
    else:
        bg_rgb = (236 / 255, 253 / 255, 243 / 255)
        fg_rgb = (21 / 255, 128 / 255, 61 / 255)

    verdict_box = pymupdf.Rect(36, y, 559, y + 54)
    page.draw_rect(verdict_box, color=fg_rgb, fill=bg_rgb, width=1.2)
    _insert_fitted_textbox(
        page,
        pymupdf.Rect(46, y + 8, 549, y + 50),
        f"[{verdict.status.upper()}] {verdict.headline}",
        fontname="hebo",
        color=fg_rgb,
        sizes=(11.5, 10.5, 9.5, 8.5),
    )
    y += 68

    # Dynamic section counter so optional blocks never leave numbering gaps
    sec_num = 1
    ink = (6 / 255, 10 / 255, 61 / 255)
    muted = (73 / 255, 91 / 255, 103 / 255)
    border = (0.78, 0.81, 0.85)

    page.insert_text((36, y), f"{sec_num}. Strip / Medicine Details", fontsize=11.5, fontname="hebo", color=ink)
    sec_num += 1
    y += 8
    details = [
        ("Medicine Brand", medicine_name or "-"),
        ("Composition / Salt", salt_composition or "-"),
        ("Manufacturer", manufacturer or "-"),
        ("Batch Number", batch_number),
        ("Expiry Date", f"{expiry_date or '-'} ({verdict.expiry_status})"),
    ]
    for label, val in details:
        row_rect = pymupdf.Rect(36, y, 559, y + 20)
        page.draw_rect(row_rect, color=border, width=0.7)
        page.draw_line((176, y), (176, y + 20), color=border, width=0.7)
        page.insert_text((42, y + 13.5), _clean_text(label), fontsize=9.5, fontname="hebo", color=ink)
        page.insert_text((184, y + 13.5), _clean_text(val)[:62], fontsize=9.5, fontname="helv", color=ink)
        y += 20

    y += 18

    # Plain-English Explanation
    page.insert_text((36, y), f"{sec_num}. Plain-English Explanation", fontsize=11.5, fontname="hebo", color=ink)
    sec_num += 1
    y += 8
    exp_rect = pymupdf.Rect(36, y, 559, y + 72)
    _insert_fitted_textbox(
        page,
        exp_rect,
        verdict.plain_english_reason,
        fontname="helv",
        color=ink,
        sizes=(10.0, 9.0, 8.5),
    )
    y += 62

    scope_rect = pymupdf.Rect(36, y, 559, y + 32)
    _insert_fitted_textbox(
        page,
        scope_rect,
        verdict.batch_scope_notice,
        fontname="heit",
        color=muted,
        sizes=(9.0, 8.2),
    )
    y += 38

    # Official CDSCO Lab Proof (if matched)
    if verdict.matched_alert:
        a = verdict.matched_alert
        page.insert_text((36, y), f"{sec_num}. Official CDSCO Lab & Gazette Reference", fontsize=11.5, fontname="hebo", color=ink)
        sec_num += 1
        y += 8
        box = pymupdf.Rect(36, y, 559, y + 78)
        page.draw_rect(box, color=border, fill=(247 / 255, 248 / 255, 251 / 255), width=0.8)
        lab_text = (
            f"Alert ID: {a.alert_id} ({a.alert_type}) | List Month: {a.cdsco_list_month}\n"
            f"Testing Lab: {a.lab_name} | Gazette Ref: {a.gazette_ref}\n"
            f"Failure Category: {a.failure_category}\n"
            f"Technical Finding: {a.technical_reason}"
        )
        _insert_fitted_textbox(
            page,
            pymupdf.Rect(44, y + 6, 550, y + 74),
            lab_text,
            fontname="helv",
            color=ink,
            sizes=(9.0, 8.2, 7.5),
        )
        y += 92

    # NPPA Price Forensics (if matched)
    if verdict.price_forensics and verdict.price_forensics.nppa_matched:
        p = verdict.price_forensics
        page.insert_text((36, y), f"{sec_num}. NPPA Statutory Ceiling Price Calculation", fontsize=11.5, fontname="hebo", color=ink)
        sec_num += 1
        y += 8
        p_box = pymupdf.Rect(36, y, 559, y + 76)
        page.draw_rect(p_box, color=border, fill=(247 / 255, 248 / 255, 251 / 255), width=0.8)
        printed_str = f"Rs. {p.mrp_printed:.2f}" if p.mrp_printed is not None else "Not provided"
        over_str = f"Rs. {p.overcharge_amount:.2f} ({p.overcharge_percent:.1f}%)" if p.overcharge_amount is not None else "N/A"
        price_text = (
            f"Formulation: {p.formulation_label}\n"
            f"Notification: {p.notification_ref}\n"
            f"Ceiling / Unit (excl. GST): Rs. {p.ceiling_per_unit:.2f} | Units: {p.units_evaluated} | GST: {p.gst_percent:.0f}%\n"
            f"Legal Max MRP: Rs. {p.legal_max_mrp:.2f} | Billed / Printed Price: {printed_str} | Overcharge: {over_str}"
        )
        _insert_fitted_textbox(
            page,
            pymupdf.Rect(44, y + 6, 550, y + 72),
            price_text,
            fontname="helv",
            color=ink,
            sizes=(9.0, 8.2, 7.5),
        )
        y += 90

    # Optional evidence thumbnail
    if evidence_image_data_url and y < 630:
        m = re.match(r"^data:image/[^;]+;base64,(.+)$", evidence_image_data_url.strip(), flags=re.DOTALL)
        if m:
            try:
                raw_bytes = base64.b64decode(m.group(1), validate=True)
                with Image.open(io.BytesIO(raw_bytes)) as opened:
                    img = opened.convert("RGB")
                img.thumbnail((640, 420))
                buf = io.BytesIO()
                img.save(buf, format="JPEG", quality=84)
                page.insert_text((36, y), "Captured Strip / Bill Evidence", fontsize=10.5, fontname="hebo", color=ink)
                y += 8
                img_rect = pymupdf.Rect(36, y, 256, y + 115)
                page.insert_image(img_rect, stream=buf.getvalue(), keep_proportion=True)
                y += 126
            except (ValueError, OSError):
                pass

    # Action Steps + Disclaimer
    if y < 740:
        page.insert_text((36, y), "Recommended Next Steps", fontsize=10.5, fontname="hebo", color=ink)
        y += 8
        steps_text = "\n".join(f"{idx}. {step}" for idx, step in enumerate(verdict.next_steps, start=1))
        _insert_fitted_textbox(
            page,
            pymupdf.Rect(36, y, 559, min(790, y + 64)),
            steps_text,
            fontname="helv",
            color=ink,
            sizes=(9.0, 8.2, 7.5),
        )

    _insert_fitted_textbox(
        page,
        pymupdf.Rect(36, 796, 559, 828),
        verdict.disclaimer,
        fontname="heit",
        color=muted,
        sizes=(8.0, 7.2),
    )

    return doc.tobytes()
