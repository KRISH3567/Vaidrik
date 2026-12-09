"""Pydantic contracts for BatchProof extraction, deterministic verification, search, and cabinet."""
from __future__ import annotations

from typing import Literal, Optional
from pydantic import BaseModel, Field, field_validator


VerdictStatus = Literal["No Alert Found", "Check Needed", "Flagged Batch / Overcharge"]

DISCLAIMER = (
    "Official batch and govt price check only, not a doctor prescription. "
    "Always ask a doctor or medical shop before stopping regular medicine."
)

BATCH_SCOPE_NOTICE = (
    "A govt lab safety notice applies strictly to the exact listed batch number, "
    "not necessarily to every pack of that medicine brand."
)


class FieldConfidence(BaseModel):
    field: str
    value: str
    confidence: float = Field(ge=0.0, le=1.0)
    needs_review: bool = False
    ambiguous_chars: list[str] = Field(default_factory=list)


class StripExtractionResult(BaseModel):
    source: Literal["gemini", "offline_fallback", "demo_preset"] = "offline_fallback"
    model_used: str = ""
    medicine_name: str = ""
    salt_composition: str = ""
    manufacturer: str = ""
    batch_number: str = ""
    expiry_date: str = ""
    mrp_printed: Optional[float] = Field(default=None, ge=0.0, allow_inf_nan=False)
    units: int = Field(default=10, ge=1, le=500)
    gst_percent: float = Field(default=12.0, ge=0.0, le=28.0, allow_inf_nan=False)
    pack_type: str = "strip"
    confidence_notes: list[str] = Field(default_factory=list)
    fields: list[FieldConfidence] = Field(default_factory=list)


class VerifyRequest(BaseModel):
    medicine_name: str = Field(min_length=1, max_length=160)
    salt_composition: str = Field(default="", max_length=240)
    manufacturer: str = Field(default="", max_length=160)
    batch_number: str = Field(min_length=1, max_length=80)
    expiry_date: str = Field(default="", max_length=32)
    mrp_printed: Optional[float] = Field(default=None, ge=0.0, le=500000.0, allow_inf_nan=False)
    units: int = Field(default=10, ge=1, le=500)
    gst_percent: Optional[float] = Field(default=None, ge=0.0, le=28.0, allow_inf_nan=False)

    @field_validator("medicine_name", "batch_number")
    @classmethod
    def strip_required(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("must not be empty")
        return cleaned


class LabProof(BaseModel):
    alert_id: str
    cdsco_list_month: str
    lab_name: str
    gazette_ref: str
    failure_category: str
    technical_reason: str
    manufacturer: str
    batch_number: str
    alert_type: Literal["NSQ", "SPURIOUS"]


class PriceForensics(BaseModel):
    nppa_matched: bool
    formulation_label: str = ""
    notification_ref: str = ""
    ceiling_per_unit: Optional[float] = None
    gst_percent: float = 12.0
    units_evaluated: int = 10
    legal_max_mrp: Optional[float] = None
    mrp_printed: Optional[float] = None
    overcharge_amount: Optional[float] = None
    overcharge_percent: Optional[float] = None
    overcharge_detected: bool = False


class VerifyResponse(BaseModel):
    status: VerdictStatus
    headline: str
    plain_english_reason: str
    batch_scope_notice: str
    disclaimer: str
    match_type: Literal["exact", "homoglyph_normalized", "brand_other_batches", "none"]
    normalized_batch_input: str
    expiry_status: Literal["valid", "expired", "unknown"]
    expiry_message: str
    matched_alert: Optional[LabProof] = None
    other_flagged_batches: list[str] = Field(default_factory=list)
    price_forensics: Optional[PriceForensics] = None
    next_steps: list[str] = Field(default_factory=list)


class CabinetCreateRequest(BaseModel):
    device_id: str = Field(min_length=6, max_length=80)
    medicine_name: str = Field(min_length=1, max_length=160)
    salt_composition: str = Field(default="", max_length=240)
    manufacturer: str = Field(default="", max_length=160)
    batch_number: str = Field(min_length=1, max_length=80)
    expiry_date: str = Field(default="", max_length=32)
    mrp_printed: Optional[float] = Field(default=None, ge=0.0, le=500000.0, allow_inf_nan=False)
    units: int = Field(default=10, ge=1, le=500)


class PdfReportRequest(BaseModel):
    medicine_name: str = Field(min_length=1, max_length=160)
    salt_composition: str = Field(default="", max_length=240)
    manufacturer: str = Field(default="", max_length=160)
    batch_number: str = Field(min_length=1, max_length=80)
    expiry_date: str = Field(default="", max_length=32)
    mrp_printed: Optional[float] = Field(default=None, ge=0.0, le=500000.0, allow_inf_nan=False)
    units: int = Field(default=10, ge=1, le=500)
    evidence_image_data_url: Optional[str] = Field(default=None, max_length=2_500_000)


class VoiceAssistRequest(BaseModel):
    transcript: str = Field(min_length=1, max_length=600)
    lang: Literal["en", "hi"] = "en"


class VoiceAssistResponse(BaseModel):
    source: Literal["gemini", "offline_fallback"] = "offline_fallback"
    model_used: str = ""
    intent: Literal["verify_strip", "search_medicine", "body_question", "general_help"] = "general_help"
    transcript: str = ""
    spoken_reply: str = ""
    action_label: str = ""
    category_hint: str = ""
    extraction: Optional[StripExtractionResult] = None
    verdict: Optional[VerifyResponse] = None
