"""Verification, search, bulletin, PDF proof, and voice agent FastAPI routes."""
from __future__ import annotations

import os
from typing import Optional

from fastapi import APIRouter, Depends, File, Query, Request, Response, UploadFile
from fastapi.concurrency import run_in_threadpool

from catalog_search import search_medicines
from db import get_conn
from extractor import build_field_confidences, default_extractor
from models import (
    PdfReportRequest,
    StripExtractionResult,
    VerifyRequest,
    VoiceAssistRequest,
    VoiceAssistResponse,
)
from pdf_export import build_grievance_pdf
from ports import StructuredExtractor
from security import SlidingWindowRateLimiter, read_bounded_upload
from seed_data import DEMO_PRESETS
from verifier import verify_medicine

router = APIRouter(prefix="/api", tags=["verification"])
_ai_limiter = SlidingWindowRateLimiter(max_requests=90, window_seconds=60)


def check_ai_rate_limit(request: Request) -> None:
    _ai_limiter.check(request)


def get_extractor() -> StructuredExtractor:
    return default_extractor


def _finalize_voice_response(parsed, source: str, model_used: str, lang: str) -> VoiceAssistResponse:
    """Attach deterministic CDSCO/NPPA verification when a voice query names a brand and batch."""
    extraction: Optional[StripExtractionResult] = None
    verdict = None
    if parsed.medicine_name or parsed.batch_number:
        extraction = StripExtractionResult(
            source="gemini" if source == "gemini" else "offline_fallback",
            model_used=model_used,
            medicine_name=parsed.medicine_name,
            salt_composition=parsed.salt_composition,
            batch_number=parsed.batch_number.upper(),
            expiry_date=parsed.expiry_date,
            mrp_printed=parsed.mrp_printed,
            units=max(1, parsed.units),
            gst_percent=12.0,
            pack_type="strip",
        )
        extraction.fields = build_field_confidences(extraction)

    if parsed.medicine_name and parsed.batch_number:
        verdict = verify_medicine(
            VerifyRequest(
                medicine_name=parsed.medicine_name,
                salt_composition=parsed.salt_composition,
                batch_number=parsed.batch_number,
                expiry_date=parsed.expiry_date,
                mrp_printed=parsed.mrp_printed,
                units=max(1, parsed.units),
                gst_percent=12.0,
            )
        )
        parsed.intent = "verify_strip"
        if verdict.matched_alert and verdict.match_type == "exact":
            spoken = (
                f"सावधान, {parsed.medicine_name} का बैच {parsed.batch_number} सुरक्षित नहीं है। {verdict.plain_english_reason}"
                if lang == "hi"
                else f"Warning: Do not take {parsed.medicine_name} batch {parsed.batch_number}. {verdict.plain_english_reason}"
            )
            action = "Unsafe Batch Flagged" if lang == "en" else "असुरक्षित बैच मिला"
        elif verdict.price_forensics and verdict.price_forensics.overcharge_detected:
            over = verdict.price_forensics.overcharge_amount or 0.0
            spoken = (
                f"{parsed.medicine_name} बैच {parsed.batch_number} सुरक्षित है, लेकिन आपसे तय दाम से ₹{over:.2f} ज़्यादा लिया गया है।"
                if lang == "hi"
                else f"{parsed.medicine_name} batch {parsed.batch_number} has no safety alert, but you were charged Rs. {over:.2f} above India's legal max price."
            )
            action = "Overcharge Detected" if lang == "en" else "ज़्यादा दाम पकड़ा गया"
        else:
            spoken = (
                f"{parsed.medicine_name} बैच {parsed.batch_number} पर कोई सरकारी चेतावनी नहीं मिली।"
                if lang == "hi"
                else f"No govt safety alert found for {parsed.medicine_name} batch {parsed.batch_number}. {verdict.expiry_message}"
            )
            action = "Strip Checked" if lang == "en" else "पत्ते की जाँच पूरी"
    else:
        spoken = (parsed.reply_hi if lang == "hi" else parsed.reply_en) or parsed.reply_en or parsed.reply_hi
        action_map = {
            "search_medicine": "Medicine Alerts Opened" if lang == "en" else "दवा अलर्ट खोले गए",
            "body_question": "Body Safety Guide" if lang == "en" else "शरीर पर असर गाइड",
            "general_help": "Vaidrik Voice Help" if lang == "en" else "वैद्रिक वॉइस मदद",
        }
        action = action_map.get(parsed.intent, "Ready")

    return VoiceAssistResponse(
        source=source,  # type: ignore[arg-type]
        model_used=model_used,
        intent=parsed.intent,  # type: ignore[arg-type]
        transcript=parsed.transcript,
        spoken_reply=spoken,
        action_label=action,
        category_hint=parsed.category_hint,
        extraction=extraction,
        verdict=verdict,
    )


@router.get("/health")
def health():
    with get_conn() as conn:
        alerts = conn.execute("SELECT COUNT(*) FROM nsq_alerts").fetchone()[0]
        ceilings = conn.execute("SELECT COUNT(*) FROM nppa_ceilings").fetchone()[0]
        bulletins = conn.execute("SELECT COUNT(*) FROM bulletins").fetchone()[0]
    return {
        "status": "ok",
        "nsq_alerts": alerts,
        "nppa_ceilings": ceilings,
        "bulletins": bulletins,
        "gemini_configured": bool(os.environ.get("GEMINI_API_KEY", "").strip()),
    }


@router.get("/demos")
def list_demos():
    enriched = []
    for preset in DEMO_PRESETS:
        ext = StripExtractionResult(**preset["extraction"])
        ext.fields = build_field_confidences(ext)
        enriched.append(
            {
                "id": preset["id"],
                "label": preset["label"],
                "tag": preset["tag"],
                "summary": preset["summary"],
                "extraction": ext.model_dump(),
            }
        )
    return {"demos": enriched}


@router.post("/extract", response_model=StripExtractionResult, dependencies=[Depends(check_ai_rate_limit)])
async def extract_image(
    file: UploadFile = File(...),
    extractor: StructuredExtractor = Depends(get_extractor),
):
    data, mime = await read_bounded_upload(
        file,
        prefix="image/",
        default_mime="image/jpeg",
        invalid_code="INVALID_FILE",
        invalid_msg="Upload a valid image file (JPG, PNG, or WebP).",
        too_large_msg="Image exceeds 8 MB limit.",
        signature_kind="image",
    )
    return await run_in_threadpool(extractor.extract_strip, data, mime, file.filename or "upload.jpg")


@router.post("/verify")
def verify_endpoint(payload: VerifyRequest):
    return verify_medicine(payload)


@router.get("/search")
def search_endpoint(q: str = Query(default="", max_length=120)):
    return search_medicines(q)


@router.get("/bulletins")
def bulletins_endpoint():
    with get_conn() as conn:
        rows = conn.execute("SELECT * FROM bulletins ORDER BY rowid DESC").fetchall()
    return {"bulletins": [dict(r) for r in rows]}


@router.post("/report/pdf", dependencies=[Depends(check_ai_rate_limit)])
def export_pdf(payload: PdfReportRequest):
    verdict = verify_medicine(
        VerifyRequest(
            medicine_name=payload.medicine_name,
            salt_composition=payload.salt_composition,
            manufacturer=payload.manufacturer,
            batch_number=payload.batch_number,
            expiry_date=payload.expiry_date,
            mrp_printed=payload.mrp_printed,
            units=payload.units,
        )
    )
    pdf_bytes = build_grievance_pdf(
        medicine_name=payload.medicine_name,
        salt_composition=payload.salt_composition,
        manufacturer=payload.manufacturer,
        batch_number=payload.batch_number,
        expiry_date=payload.expiry_date,
        verdict=verdict,
        evidence_image_data_url=payload.evidence_image_data_url,
    )
    safe_batch = "".join(ch for ch in payload.batch_number if ch.isalnum() or ch in ("-", "_")) or "report"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="Vaidrik_{safe_batch}.pdf"'},
    )


@router.post("/voice-assist", response_model=VoiceAssistResponse, dependencies=[Depends(check_ai_rate_limit)])
def voice_assist_endpoint(
    payload: VoiceAssistRequest,
    extractor: StructuredExtractor = Depends(get_extractor),
):
    parsed, source, model_used = extractor.interpret_voice(transcript=payload.transcript, lang=payload.lang)
    return _finalize_voice_response(parsed, source, model_used, payload.lang)


@router.post("/voice-audio", response_model=VoiceAssistResponse, dependencies=[Depends(check_ai_rate_limit)])
async def voice_audio_endpoint(
    file: UploadFile = File(...),
    lang: str = Query(default="en"),
    extractor: StructuredExtractor = Depends(get_extractor),
):
    data, mime = await read_bounded_upload(
        file,
        prefix="audio/",
        default_mime="audio/webm",
        invalid_code="INVALID_AUDIO",
        invalid_msg="Upload a valid voice audio clip.",
        too_large_msg="Voice clip exceeds 8 MB limit.",
        signature_kind="audio",
    )
    norm_lang = "hi" if lang == "hi" else "en"
    parsed, source, model_used = await run_in_threadpool(
        extractor.interpret_voice, "", norm_lang, data, mime
    )
    return _finalize_voice_response(parsed, source, model_used, norm_lang)
