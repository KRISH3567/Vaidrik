"""Deterministic offline parsers and field confidence builders when Gemini API is unavailable."""
from __future__ import annotations

import re
from typing import Optional

from pydantic import BaseModel, Field

from models import FieldConfidence, StripExtractionResult


class VoiceSchema(BaseModel):
    intent: str = "general_help"
    transcript: str = ""
    medicine_name: str = ""
    salt_composition: str = ""
    batch_number: str = ""
    expiry_date: str = ""
    mrp_printed: Optional[float] = None
    units: int = 10
    category_hint: str = ""
    reply_en: str = ""
    reply_hi: str = ""


class StripSchema(BaseModel):
    medicine_name: str = ""
    salt_composition: str = ""
    manufacturer: str = ""
    batch_number: str = ""
    expiry_date: str = ""
    mrp_printed: Optional[float] = None
    units: int = 10
    gst_percent: Optional[float] = 12.0
    pack_type: str = "strip"
    confidence_notes: list[str] = Field(default_factory=list)


_KNOWN_MEDICINES = (
    ("dolo", "Dolo-650", "Paracetamol 650 mg", 15, "fever-pain"),
    ("crocin", "Crocin", "Paracetamol 650 mg", 15, "fever-pain"),
    ("paracetamol", "Dolo-650", "Paracetamol 650 mg", 15, "fever-pain"),
    ("calpol", "Calpol", "Paracetamol 650 mg", 15, "fever-pain"),
    ("telma", "Telma-40", "Telmisartan 40 mg", 15, "bp-heart"),
    ("telmisartan", "Telma-40", "Telmisartan 40 mg", 15, "bp-heart"),
    ("atorva", "Atorva 20", "Atorvastatin 20 mg", 15, "bp-heart"),
    ("atorvastatin", "Atorva 20", "Atorvastatin 20 mg", 15, "bp-heart"),
    ("glycomet", "Glycomet-500 SR", "Metformin 500 mg SR", 15, "sugar-stomach"),
    ("metformin", "Glycomet-500 SR", "Metformin 500 mg SR", 15, "sugar-stomach"),
    ("pan-d", "Pan-D", "Pantoprazole + Domperidone", 15, "sugar-stomach"),
    ("pan d", "Pan-D", "Pantoprazole + Domperidone", 15, "sugar-stomach"),
    ("azithral", "Azithral-500", "Azithromycin 500 mg", 5, "infection-bones"),
    ("augmentin", "Augmentin 625 Duo", "Amoxycillin 500 + Clavulanic 125", 10, "infection-bones"),
    ("shelcal", "Shelcal 500", "Calcium 500 mg + Vitamin D3", 15, "infection-bones"),
)


def build_field_confidences(result: StripExtractionResult) -> list[FieldConfidence]:
    """Compute character glare ambiguity warnings for embossed blister text fields."""
    ambiguous = [ch for ch in result.batch_number.upper() if ch in {"0", "O", "1", "I", "5", "S", "8", "B"}]
    batch_conf = 0.78 if ambiguous else 0.94
    return [
        FieldConfidence(field="medicine_name", value=result.medicine_name, confidence=0.93 if result.medicine_name else 0.3, needs_review=not bool(result.medicine_name)),
        FieldConfidence(field="salt_composition", value=result.salt_composition, confidence=0.89 if result.salt_composition else 0.5),
        FieldConfidence(field="manufacturer", value=result.manufacturer, confidence=0.86 if result.manufacturer else 0.5),
        FieldConfidence(
            field="batch_number",
            value=result.batch_number,
            confidence=batch_conf if result.batch_number else 0.2,
            needs_review=bool(ambiguous) or not bool(result.batch_number),
            ambiguous_chars=sorted(set(ambiguous)),
        ),
        FieldConfidence(field="expiry_date", value=result.expiry_date, confidence=0.90 if result.expiry_date else 0.4, needs_review=not bool(result.expiry_date)),
        FieldConfidence(field="mrp_printed", value=str(result.mrp_printed or ""), confidence=0.88 if result.mrp_printed is not None else 0.4),
    ]


def offline_filename_assist(filename: str) -> StripExtractionResult:
    """Graceful offline sample loader or safe blank template when AI key is unset."""
    low = re.sub(r"[^a-z0-9]+", " ", filename.lower())
    presets = [
        (("atorva", "bill", "overcharge"), "Atorva 20", "Atorvastatin 20 mg", "Zydus Healthcare Ltd", "ZYD9941K", "11/2028", 210.0, 15, "pharmacy bill", "Auto-photo reading is offline right now. Check the loaded bill price and batch number below."),
        (("glycomet", "safe"), "Glycomet-500 SR", "Metformin Hydrochloride 500 mg SR", "USV Private Ltd", "USV8120M", "09/2028", 28.0, 15, "strip", "Auto-photo reading is offline right now. Please confirm the batch number below."),
        (("dolo",), "Dolo-650", "Paracetamol 650 mg", "Micro Labs Ltd", "DLP2604A", "08/2028", 33.76, 15, "strip", "Auto-photo reading is offline right now. Check if 0 and O on the foil match your strip."),
    ]
    for keywords, med, salt, mfg, batch, exp, mrp, units, pack, note in presets:
        if any(k in low for k in keywords):
            res = StripExtractionResult(
                source="offline_fallback",
                model_used="offline-sample",
                medicine_name=med,
                salt_composition=salt,
                manufacturer=mfg,
                batch_number=batch,
                expiry_date=exp,
                mrp_printed=mrp,
                units=units,
                gst_percent=12.0,
                pack_type=pack,
                confidence_notes=[note],
            )
            res.fields = build_field_confidences(res)
            return res

    res = StripExtractionResult(
        source="offline_fallback",
        model_used="offline-sample",
        confidence_notes=[
            "Photo attached safely. Auto-reading is offline on this device, so type the Medicine Name and Batch No. from your strip below.",
        ],
    )
    res.fields = build_field_confidences(res)
    return res


def offline_voice_parse(transcript: str) -> VoiceSchema:
    """Deterministic fallback parser so spoken medicine, batch, price, and organ queries work offline."""
    text = transcript.strip()
    low = text.lower()

    medicine_name = ""
    salt_comp = ""
    default_units = 10
    category_hint = ""
    for kw, brand, salt, units_guess, cat in _KNOWN_MEDICINES:
        if kw in low:
            medicine_name, salt_comp, default_units, category_hint = brand, salt, units_guess, cat
            break

    batch_number = ""
    explicit_batch = re.search(r"(?:batch(?:\s*(?:no|number))?|b\.?\s*no\.?)\s*[:\-]?\s*([a-z0-9]{4,12})", low)
    if explicit_batch:
        batch_number = explicit_batch.group(1).upper()
    else:
        for tok in re.findall(r"\b[a-z0-9]{5,12}\b", text, flags=re.IGNORECASE):
            if any(c.isalpha() for c in tok) and any(c.isdigit() for c in tok):
                batch_number = tok.upper()
                break

    mrp_val: Optional[float] = None
    price_match = re.search(
        r"(?:₹|rs\.?|inr|paid|mrp|rupees|rupaye|price)\s*[:\-]?\s*(\d+(?:\.\d{1,2})?)|(\d+(?:\.\d{1,2})?)\s*(?:rupees|rupaye|rs\.?|inr)",
        low,
    )
    if price_match:
        try:
            mrp_val = float(price_match.group(1) or price_match.group(2))
        except ValueError:
            mrp_val = None

    units_match = re.search(r"(\d+)\s*(?:tablets?|tabs?|pills?|capsules?|goli|units?)", low)
    units_val = max(1, int(units_match.group(1))) if units_match else default_units

    if any(w in low for w in ("liver", "stomach", "kidney", "alcohol", "pregnancy", "side effect", "affect", "body", "असर", "लिवर", "पेट", "गर्भवती")):
        intent = "body_question"
        if not category_hint:
            if any(w in low for w in ("bp", "blood pressure", "heart", "telma", "atorva")):
                category_hint = "bp-heart"
            elif any(w in low for w in ("sugar", "diabetes", "gas", "acidity", "metformin", "glycomet", "stomach")):
                category_hint = "sugar-stomach"
            elif any(w in low for w in ("antibiotic", "infection", "calcium", "azithral", "bones")):
                category_hint = "infection-bones"
            else:
                category_hint = "fever-pain"
    elif medicine_name and batch_number:
        intent = "verify_strip"
    elif medicine_name:
        intent = "search_medicine"
    else:
        intent = "general_help"

    replies = {
        "body_question": (
            "Opening body safety and organ care guidance below so you can review precautions and food timing.",
            "नीचे शरीर पर असर और जरूरी सावधानियाँ खोल दी गई हैं ताकि आप सही समय और सुरक्षा देख सकें।",
        ),
        "search_medicine": (
            f"Checking official safety alerts and govt price limits for {medicine_name}.",
            f"{medicine_name} के लिए सरकारी सुरक्षा अलर्ट और तय दाम जाँचे जा रहे हैं।",
        ),
        "verify_strip": (
            f"Checking {medicine_name} batch {batch_number}.",
            f"{medicine_name} के बैच {batch_number} की जाँच हो रही है।",
        ),
        "general_help": (
            "Tell me a medicine name and batch number like Dolo-650 batch DLP2604A, or ask how a medicine affects your liver or stomach.",
            "दवा का नाम और बैच नंबर बोलें, जैसे डोलो 650 बैच DLP2604A, या पूछें कि दवा शरीर पर क्या असर करती है।",
        ),
    }
    reply_en, reply_hi = replies[intent]

    return VoiceSchema(
        intent=intent,
        transcript=text,
        medicine_name=medicine_name,
        salt_composition=salt_comp,
        batch_number=batch_number,
        mrp_printed=mrp_val,
        units=units_val,
        category_hint=category_hint,
        reply_en=reply_en,
        reply_hi=reply_hi,
    )
