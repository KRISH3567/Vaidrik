"""Domain ports (typing Protocols) separating transport routes from AI extraction and verification engines."""
from __future__ import annotations

from typing import Optional, Protocol

from pydantic import BaseModel

from models import StripExtractionResult, VerifyRequest, VerifyResponse


class VoiceParseOutput(Protocol):
    """Structured contract produced by voice intent & entity parsers."""

    intent: str
    transcript: str
    medicine_name: str
    salt_composition: str
    batch_number: str
    expiry_date: str
    mrp_printed: Optional[float]
    units: int
    category_hint: str
    reply_en: str
    reply_hi: str


class StructuredExtractor(Protocol):
    """Port for multimodal medicine strip image and voice/audio extraction."""

    def extract_strip(
        self,
        image_bytes: bytes,
        mime_type: str,
        filename: str = "upload.jpg",
    ) -> StripExtractionResult: ...

    def interpret_voice(
        self,
        transcript: str = "",
        lang: str = "en",
        audio_bytes: Optional[bytes] = None,
        audio_mime: str = "audio/webm",
    ) -> tuple[VoiceParseOutput, str, str]: ...


class MedicineVerifier(Protocol):
    """Port for deterministic CDSCO safety alert and NPPA ceiling checks."""

    def verify(self, req: VerifyRequest) -> VerifyResponse: ...

    def search(self, query: str) -> dict: ...


__all__ = ["BaseModel", "MedicineVerifier", "StructuredExtractor", "VoiceParseOutput"]
