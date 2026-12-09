"""Upload signature guards, bounded readers, rate limiting, and security headers middleware."""
from __future__ import annotations

from collections import defaultdict, deque
import time
from typing import Deque

from fastapi import HTTPException, Request, UploadFile

MAX_UPLOAD_BYTES = 8 * 1024 * 1024


def has_valid_image_signature(data: bytes) -> bool:
    """Verify binary magic header matches JPEG, PNG, GIF, or WebP rather than trusting Content-Type alone."""
    if len(data) < 4:
        return False
    if data.startswith(b"\xff\xd8\xff"):
        return True
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return True
    if data.startswith((b"GIF87a", b"GIF89a")):
        return True
    if len(data) >= 12 and data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return True
    return False


def has_valid_audio_signature(data: bytes) -> bool:
    """Verify binary container header for WebM/MKV, WAV/RIFF, OGG, MP3/ID3, or MP4/M4A clips."""
    if len(data) < 4:
        return False
    if data.startswith(b"\x1a\x45\xdf\xa3"):  # WebM / Matroska
        return True
    if data.startswith((b"RIFF", b"OggS", b"ID3", b"fLaC")):
        return True
    if data[0] == 0xFF and (data[1] & 0xE0) == 0xE0:  # MP3 ADTS/frame sync
        return True
    if len(data) >= 8 and data[4:8] == b"ftyp":  # MP4 / M4A container
        return True
    return False


async def read_bounded_upload(
    file: UploadFile,
    *,
    prefix: str,
    default_mime: str,
    invalid_code: str,
    invalid_msg: str,
    too_large_msg: str,
    signature_kind: str,
) -> tuple[bytes, str]:
    """Read upload in 64 KB chunks so oversized payloads fail fast and validate binary magic bytes."""
    mime = (file.content_type or default_mime).lower()
    if not mime.startswith(prefix):
        raise HTTPException(status_code=400, detail={"error": {"code": invalid_code, "message": invalid_msg}})

    chunks: list[bytes] = []
    total = 0
    while True:
        chunk = await file.read(65536)
        if not chunk:
            break
        total += len(chunk)
        if total > MAX_UPLOAD_BYTES:
            raise HTTPException(status_code=413, detail={"error": {"code": "FILE_TOO_LARGE", "message": too_large_msg}})
        chunks.append(chunk)

    data = b"".join(chunks)
    if not data:
        raise HTTPException(status_code=400, detail={"error": {"code": "EMPTY_FILE", "message": "Uploaded file is empty."}})

    valid_sig = has_valid_image_signature(data) if signature_kind == "image" else has_valid_audio_signature(data)
    if not valid_sig:
        raise HTTPException(status_code=400, detail={"error": {"code": invalid_code, "message": invalid_msg}})

    return data, mime


class SlidingWindowRateLimiter:
    """Lightweight per-client rate limiter protecting sensitive AI, upload, and PDF routes."""

    def __init__(self, max_requests: int = 60, window_seconds: int = 60, max_clients: int = 2048) -> None:
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.max_clients = max_clients
        self._hits: dict[str, Deque[float]] = defaultdict(deque)

    def _client_key(self, request: Request) -> str:
        forwarded = getattr(request, "headers", None)
        if forwarded:
            xff = forwarded.get("x-forwarded-for", "").strip()
            if xff:
                return xff.split(",")[0].strip()
        return request.client.host if request.client else "unknown"

    def _prune_stale(self, cutoff: float) -> None:
        stale_keys = [key for key, dq in self._hits.items() if not dq or dq[-1] < cutoff]
        for key in stale_keys:
            self._hits.pop(key, None)

    def check(self, request: Request) -> None:
        now = time.monotonic()
        cutoff = now - self.window_seconds
        if len(self._hits) > self.max_clients:
            self._prune_stale(cutoff)
        client_key = self._client_key(request)
        bucket = self._hits[client_key]
        while bucket and bucket[0] < cutoff:
            bucket.popleft()
        if len(bucket) >= self.max_requests:
            raise HTTPException(
                status_code=429,
                detail={"error": {"code": "RATE_LIMITED", "message": "Too many requests. Please wait a moment and try again."}},
            )
        bucket.append(now)


CONTENT_SECURITY_POLICY = (
    "default-src 'self'; "
    "script-src 'self'; "
    "style-src 'self' 'unsafe-inline'; "
    "img-src 'self' data: blob:; "
    "font-src 'self' data:; "
    "connect-src 'self'; "
    "media-src 'self' blob:; "
    "object-src 'none'; "
    "base-uri 'self'; "
    "form-action 'self'; "
    "frame-ancestors 'self'"
)


async def apply_security_headers(request: Request, call_next):
    """Attach defensive response headers including CSP to every backend and SPA response."""
    response = await call_next(request)
    response.headers.setdefault("Content-Security-Policy", CONTENT_SECURITY_POLICY)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    response.headers.setdefault("X-Frame-Options", "SAMEORIGIN")
    response.headers.setdefault("X-Permitted-Cross-Domain-Policies", "none")
    response.headers.setdefault("Permissions-Policy", "camera=(self), microphone=(self), geolocation=()")
    return response
