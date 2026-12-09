"""Google GenAI (google-genai SDK + httpx REST fallback) multimodal image and voice extractor."""
from __future__ import annotations

import base64
import json
import os
from typing import Optional, Type, TypeVar

import httpx
from pydantic import BaseModel

from fallback_parsers import (
    StripSchema as _GeminiStripSchema,
    VoiceSchema as _GeminiVoiceSchema,
    build_field_confidences,
    offline_filename_assist,
    offline_voice_parse,
)
from models import StripExtractionResult

SchemaT = TypeVar("SchemaT", bound=BaseModel)
_HTTP_CLIENT = httpx.Client(timeout=22.0)

EXTRACTION_PROMPT = (
    "You are reading a photo of an Indian medicine blister strip or pharmacy bill. "
    "Extract the exact medicine/brand name, salt composition, manufacturer, embossed batch number "
    "(pay close attention to O vs 0, I vs 1, S vs 5, B vs 8), expiry date (MM/YYYY), printed MRP in INR, "
    "tablet/unit count in the pack or billed quantity, and GST percentage if explicitly itemized "
    "(if a strip only states 'INCL. OF ALL TAXES' without listing a GST rate, return 12.0 rather than 0). "
    "If any embossed character is unclear due to aluminum foil glare, mention it briefly in confidence_notes. "
    "Return strictly structured JSON matching keys: medicine_name, salt_composition, manufacturer, batch_number, "
    "expiry_date, mrp_printed, units, gst_percent, pack_type, confidence_notes."
)

VOICE_PROMPT = (
    "You are Vaidrik Voice Assistant helping Indian buyers check medicine strip safety, body effects, and legal max price. "
    "Understand English, Hindi, or Hinglish spoken requests (and transcribe audio cleanly if audio is attached). "
    "Classify intent strictly as one of: verify_strip, search_medicine, body_question, general_help. "
    "Extract any spoken medicine_name (like Dolo-650, Telma-40, Atorva 20, Glycomet-500 SR, Azithral-500, Augmentin 625 Duo), "
    "salt_composition, uppercase batch_number (converting spoken digits/letters like 'zero'->'0', 'one'->'1'), "
    "expiry_date (MM/YYYY if spoken), mrp_printed in INR, and tablet units (default 15 if Dolo/Telma/Glycomet strip context or 10 otherwise). "
    "Set category_hint to one of fever-pain, bp-heart, sugar-stomach, infection-bones, or ''. "
    "Write brief, reassuring, plain-language answers in reply_en (Grade 3-4 English) and reply_hi (simple natural Hindi). "
    "Do not invent batch safety verdicts before deterministic database checks run; keep reply focused on what was understood or body/usage care."
)


def _call_gemini_schema_sdk(
    api_key: str,
    model_name: str,
    schema_cls: Type[SchemaT],
    prompt_text: str,
    media_bytes: Optional[bytes] = None,
    media_mime: str = "",
) -> Optional[SchemaT]:
    from google import genai
    from google.genai import types

    client = genai.Client(api_key=api_key)
    parts: list[object] = []
    if media_bytes:
        parts.append(types.Part.from_bytes(data=media_bytes, mime_type=media_mime or "image/jpeg"))
    parts.append(prompt_text)

    response = client.models.generate_content(
        model=model_name,
        contents=parts,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=schema_cls,
            temperature=0.1,
        ),
    )
    parsed: SchemaT | None = getattr(response, "parsed", None)
    if parsed is None and getattr(response, "text", None):
        parsed = schema_cls.model_validate_json(response.text)
    return parsed


def _call_gemini_schema_rest(
    api_key: str,
    model_name: str,
    schema_cls: Type[SchemaT],
    prompt_text: str,
    media_bytes: Optional[bytes] = None,
    media_mime: str = "",
) -> Optional[SchemaT]:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent"
    parts: list[dict[str, object]] = []
    if media_bytes:
        parts.append(
            {
                "inline_data": {
                    "mime_type": media_mime or "image/jpeg",
                    "data": base64.b64encode(media_bytes).decode("ascii"),
                }
            }
        )
    parts.append({"text": prompt_text})

    payload = {
        "contents": [{"parts": parts}],
        "generationConfig": {"response_mime_type": "application/json", "temperature": 0.1},
    }
    resp = _HTTP_CLIENT.post(url, params={"key": api_key}, json=payload)
    resp.raise_for_status()
    data = resp.json()
    text = data["candidates"][0]["content"]["parts"][0]["text"]
    return schema_cls.model_validate(json.loads(text))


def _run_gemini_structured(
    schema_cls: Type[SchemaT],
    prompt_text: str,
    media_bytes: Optional[bytes] = None,
    media_mime: str = "",
) -> tuple[Optional[SchemaT], str, str]:
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        return None, "", ""

    primary_model = os.environ.get("GEMINI_PRIMARY_MODEL", "gemini-4-hydrogen").strip() or "gemini-4-hydrogen"
    fallback_model = os.environ.get("GEMINI_FALLBACK_MODEL", "gemini-3.5-flash-lite").strip() or "gemini-3.5-flash-lite"

    try:
        import google.genai  # noqa: F401
        sdk_available = True
    except ImportError:
        sdk_available = False

    last_error = ""
    for model_name in (primary_model, fallback_model):
        try:
            parsed = (
                _call_gemini_schema_sdk(api_key, model_name, schema_cls, prompt_text, media_bytes, media_mime)
                if sdk_available
                else _call_gemini_schema_rest(api_key, model_name, schema_cls, prompt_text, media_bytes, media_mime)
            )
            if parsed is not None:
                return parsed, model_name, ""
        except Exception as exc:
            last_error = str(exc)

    return None, "", last_error


class GeminiExtractor:
    """StructuredExtractor implementation backed by Gemini SDK/REST with offline fallback."""

    def extract_strip(
        self,
        image_bytes: bytes,
        mime_type: str,
        filename: str = "upload.jpg",
    ) -> StripExtractionResult:
        parsed, model_name, last_error = _run_gemini_structured(
            _GeminiStripSchema,
            EXTRACTION_PROMPT,
            media_bytes=image_bytes,
            media_mime=mime_type or "image/jpeg",
        )
        if parsed is not None:
            gst_val = parsed.gst_percent if (parsed.gst_percent is not None and parsed.gst_percent > 0) else 12.0
            res = StripExtractionResult(
                source="gemini",
                model_used=model_name,
                medicine_name=parsed.medicine_name,
                salt_composition=parsed.salt_composition,
                manufacturer=parsed.manufacturer,
                batch_number=parsed.batch_number,
                expiry_date=parsed.expiry_date,
                mrp_printed=parsed.mrp_printed,
                units=max(1, parsed.units),
                gst_percent=gst_val,
                pack_type=parsed.pack_type or "strip",
                confidence_notes=parsed.confidence_notes,
            )
            res.fields = build_field_confidences(res)
            return res

        fallback = offline_filename_assist(filename)
        if last_error:
            fallback.confidence_notes = [
                "Could not auto-read this photo. Check your photo or type the Medicine Name and Batch No. below."
            ]
        return fallback

    def interpret_voice(
        self,
        transcript: str = "",
        lang: str = "en",
        audio_bytes: Optional[bytes] = None,
        audio_mime: str = "audio/webm",
    ) -> tuple[_GeminiVoiceSchema, str, str]:
        prompt = VOICE_PROMPT
        if transcript.strip():
            prompt += f"\n\nUser spoken request (preferred reply language: {lang}): {transcript.strip()}"
        elif audio_bytes:
            prompt += f"\n\nListen to the attached spoken audio clip carefully (preferred reply language: {lang})."

        parsed, model_name, _ = _run_gemini_structured(
            _GeminiVoiceSchema,
            prompt,
            media_bytes=audio_bytes,
            media_mime=audio_mime if audio_bytes else "",
        )
        if parsed is not None:
            if parsed.intent not in {"verify_strip", "search_medicine", "body_question", "general_help"}:
                parsed.intent = "verify_strip" if (parsed.medicine_name and parsed.batch_number) else "general_help"
            if not parsed.transcript and transcript:
                parsed.transcript = transcript
            return parsed, "gemini", model_name

        return offline_voice_parse(transcript or "Help me check my medicine strip"), "offline_fallback", "offline-voice-parser"


default_extractor = GeminiExtractor()


def extract_strip_or_bill(image_bytes: bytes, mime_type: str, filename: str = "upload.jpg") -> StripExtractionResult:
    return default_extractor.extract_strip(image_bytes, mime_type=mime_type, filename=filename)


def interpret_voice_command(
    transcript: str = "",
    lang: str = "en",
    audio_bytes: Optional[bytes] = None,
    audio_mime: str = "audio/webm",
) -> tuple[_GeminiVoiceSchema, str, str]:
    return default_extractor.interpret_voice(transcript=transcript, lang=lang, audio_bytes=audio_bytes, audio_mime=audio_mime)
