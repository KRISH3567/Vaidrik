"""FastAPI application entrypoint for BatchProof (API + optional Cloud Run SPA static bundle)."""
from __future__ import annotations

from contextlib import asynccontextmanager
import os
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, File, HTTPException, Query, Request, Response, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from db import get_conn, init_db, insert_simulated_alert, normalize_homoglyph, utc_now_iso
from extractor import build_field_confidences, extract_strip_or_bill
from models import (
    CabinetCreateRequest,
    PdfReportRequest,
    StripExtractionResult,
    VerifyRequest,
)
from pdf_export import build_grievance_pdf
from seed_data import DEMO_PRESETS
from verifier import search_medicines, verify_medicine


MAX_UPLOAD_BYTES = 8 * 1024 * 1024


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    yield


app = FastAPI(title="Vaidrik API", version="1.0.0", lifespan=lifespan)

cors_origins = [
    origin.strip()
    for origin in os.environ.get(
        "BATCHPROOF_CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:8000",
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type"],
)


@app.middleware("http")
async def security_headers_middleware(request: Request, call_next):
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    response.headers.setdefault("X-Frame-Options", "SAMEORIGIN")
    return response


@app.get("/api/health")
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


@app.get("/api/demos")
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


@app.post("/api/extract", response_model=StripExtractionResult)
async def extract_image(file: UploadFile = File(...)):
    mime = (file.content_type or "image/jpeg").lower()
    if not mime.startswith("image/"):
        raise HTTPException(status_code=400, detail={"error": {"code": "INVALID_FILE", "message": "Upload a valid image file (JPG, PNG, or WebP)."}})
    data = await file.read()
    if not data:
        raise HTTPException(status_code=400, detail={"error": {"code": "EMPTY_FILE", "message": "Uploaded image file is empty."}})
    if len(data) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail={"error": {"code": "FILE_TOO_LARGE", "message": "Image exceeds 8 MB limit."}})
    return extract_strip_or_bill(data, mime_type=mime, filename=file.filename or "upload.jpg")


@app.post("/api/verify")
def verify_endpoint(payload: VerifyRequest):
    return verify_medicine(payload)


@app.get("/api/search")
def search_endpoint(q: str = Query(default="", max_length=120)):
    return search_medicines(q)


@app.get("/api/bulletins")
def bulletins_endpoint():
    with get_conn() as conn:
        rows = conn.execute("SELECT * FROM bulletins ORDER BY rowid DESC").fetchall()
    return {"bulletins": [dict(r) for r in rows]}


@app.get("/api/cabinet")
def get_cabinet(device_id: str = Query(min_length=6, max_length=80)):
    with get_conn() as conn:
        rows = conn.execute(
            "SELECT * FROM cabinet_items WHERE device_id = ? ORDER BY id DESC",
            (device_id,),
        ).fetchall()

    items = []
    for row in rows:
        verdict = verify_medicine(
            VerifyRequest(
                medicine_name=row["medicine_name"],
                salt_composition=row["salt_composition"],
                manufacturer=row["manufacturer"],
                batch_number=row["batch_number"],
                expiry_date=row["expiry_date"],
                mrp_printed=row["mrp_printed"],
                units=row["units"],
            )
        )
        items.append(
            {
                "id": row["id"],
                "medicine_name": row["medicine_name"],
                "salt_composition": row["salt_composition"],
                "manufacturer": row["manufacturer"],
                "batch_number": row["batch_number"],
                "expiry_date": row["expiry_date"],
                "mrp_printed": row["mrp_printed"],
                "units": row["units"],
                "created_at": row["created_at"],
                "live_status": verdict.status,
                "live_headline": verdict.headline,
                "live_reason": verdict.plain_english_reason,
                "matched_alert": verdict.matched_alert.model_dump() if verdict.matched_alert else None,
            }
        )
    return {"device_id": device_id, "items": items}


@app.post("/api/cabinet")
def add_cabinet_item(payload: CabinetCreateRequest):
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
    alert_id = verdict.matched_alert.alert_id if verdict.matched_alert else None
    now = utc_now_iso()
    with get_conn() as conn:
        cur = conn.execute(
            """
            INSERT INTO cabinet_items (
                device_id, medicine_name, salt_composition, manufacturer, batch_number,
                batch_normalized, expiry_date, mrp_printed, units, last_status, last_alert_id, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                payload.device_id,
                payload.medicine_name,
                payload.salt_composition,
                payload.manufacturer,
                payload.batch_number.strip().upper(),
                normalize_homoglyph(payload.batch_number),
                payload.expiry_date,
                payload.mrp_printed,
                payload.units,
                verdict.status,
                alert_id,
                now,
            ),
        )
        item_id = cur.lastrowid
    return {"id": item_id, "status": verdict.status, "headline": verdict.headline}


@app.delete("/api/cabinet/{item_id}")
def delete_cabinet_item(item_id: int, device_id: str = Query(min_length=6, max_length=80)):
    with get_conn() as conn:
        cur = conn.execute(
            "DELETE FROM cabinet_items WHERE id = ? AND device_id = ?",
            (item_id, device_id),
        )
    if cur.rowcount == 0:
        raise HTTPException(status_code=404, detail={"error": {"code": "NOT_FOUND", "message": "Cabinet item not found."}})
    return {"deleted": True, "id": item_id}


@app.post("/api/cabinet/simulate-recall")
def simulate_recall(device_id: str = Query(min_length=6, max_length=80)):
    alert = insert_simulated_alert()
    refreshed = get_cabinet(device_id=device_id)
    flagged_count = sum(1 for item in refreshed["items"] if item["live_status"] == "Flagged Batch / Overcharge")
    return {
        "simulated_alert_id": alert["alert_id"],
        "simulated_batch": alert["batch_number"],
        "flagged_cabinet_items": flagged_count,
        "items": refreshed["items"],
    }


@app.post("/api/report/pdf")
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


# Serve built frontend SPA when deployed as single Cloud Run container
FRONTEND_DIST = Path(__file__).resolve().parent.parent / "frontend" / "dist"
if FRONTEND_DIST.exists() and (FRONTEND_DIST / "index.html").exists():
    assets_dir = FRONTEND_DIST / "assets"
    if assets_dir.exists():
        app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="assets")

    @app.get("/{full_path:path}")
    def serve_spa(full_path: str):
        if full_path.startswith("api/"):
            return JSONResponse(status_code=404, content={"error": {"code": "NOT_FOUND", "message": "API route not found"}})
        candidate = (FRONTEND_DIST / full_path).resolve()
        if candidate.is_file() and str(candidate).startswith(str(FRONTEND_DIST.resolve())):
            return FileResponse(str(candidate))
        return FileResponse(str(FRONTEND_DIST / "index.html"))
