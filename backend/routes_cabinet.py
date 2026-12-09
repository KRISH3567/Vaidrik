"""Home medicine box (cabinet) persistence and recall simulation FastAPI routes."""
from __future__ import annotations

from fastapi import APIRouter, HTTPException, Query

from db import get_conn, insert_simulated_alert, normalize_homoglyph, utc_now_iso
from models import CabinetCreateRequest, VerifyRequest
from verifier import verify_medicine

router = APIRouter(prefix="/api/cabinet", tags=["cabinet"])

DEVICE_ID_REGEX = r"^[a-zA-Z0-9_-]{6,80}$"


@router.get("")
def get_cabinet(device_id: str = Query(pattern=DEVICE_ID_REGEX)):
    with get_conn() as conn:
        rows = conn.execute(
            "SELECT * FROM cabinet_items WHERE device_id = ? ORDER BY id DESC LIMIT 100",
            (device_id,),
        ).fetchall()
        alerts = conn.execute("SELECT * FROM nsq_alerts").fetchall() if rows else []
        ceilings = conn.execute("SELECT * FROM nppa_ceilings").fetchall() if rows else []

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
            ),
            prefetched_alerts=alerts,
            prefetched_ceilings=ceilings,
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


@router.post("")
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
    norm_batch = normalize_homoglyph(payload.batch_number)
    now = utc_now_iso()
    with get_conn() as conn:
        existing = conn.execute(
            "SELECT id FROM cabinet_items WHERE device_id = ? AND batch_normalized = ? AND LOWER(medicine_name) = LOWER(?) LIMIT 1",
            (payload.device_id, norm_batch, payload.medicine_name.strip()),
        ).fetchone()
        if existing:
            return {"id": existing["id"], "status": verdict.status, "headline": verdict.headline}

        cur = conn.execute(
            """
            INSERT INTO cabinet_items (
                device_id, medicine_name, salt_composition, manufacturer, batch_number,
                batch_normalized, expiry_date, mrp_printed, units, last_status, last_alert_id, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                payload.device_id,
                payload.medicine_name.strip(),
                payload.salt_composition,
                payload.manufacturer,
                payload.batch_number.strip().upper(),
                norm_batch,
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


@router.delete("/{item_id}")
def delete_cabinet_item(item_id: int, device_id: str = Query(pattern=DEVICE_ID_REGEX)):
    with get_conn() as conn:
        cur = conn.execute(
            "DELETE FROM cabinet_items WHERE id = ? AND device_id = ?",
            (item_id, device_id),
        )
    if cur.rowcount == 0:
        raise HTTPException(status_code=404, detail={"error": {"code": "NOT_FOUND", "message": "Cabinet item not found."}})
    return {"deleted": True, "id": item_id}


@router.post("/simulate-recall")
def simulate_recall(device_id: str = Query(pattern=DEVICE_ID_REGEX)):
    alert = insert_simulated_alert()
    refreshed = get_cabinet(device_id=device_id)
    flagged_count = sum(1 for item in refreshed["items"] if item["live_status"] == "Flagged Batch / Overcharge")
    return {
        "simulated_alert_id": alert["alert_id"],
        "simulated_batch": alert["batch_number"],
        "flagged_cabinet_items": flagged_count,
        "items": refreshed["items"],
    }
