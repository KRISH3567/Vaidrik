"""SQLite persistence, idempotent seeding, and parameterized query helpers for BatchProof."""
from __future__ import annotations

from contextlib import contextmanager
from datetime import datetime, timezone
import os
from pathlib import Path
import sqlite3
from typing import Iterator

from seed_data import SEED_BULLETINS, SEED_NPPA_CEILINGS, SEED_NSQ_ALERTS, SIMULATED_NEW_ALERT


def resolve_db_path() -> Path:
    raw = os.environ.get("BATCHPROOF_DB_PATH", "data/batchproof.db")
    p = Path(raw)
    if not p.is_absolute():
        p = Path(__file__).resolve().parent / p
    p.parent.mkdir(parents=True, exist_ok=True)
    return p


@contextmanager
def get_conn(db_path: Path | None = None) -> Iterator[sqlite3.Connection]:
    path = db_path or resolve_db_path()
    conn = sqlite3.connect(str(path), timeout=10.0, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA busy_timeout = 5000")
    conn.execute("PRAGMA foreign_keys = ON")
    if str(path) != ":memory:":
        conn.execute("PRAGMA journal_mode = WAL")
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def normalize_homoglyph(text: str) -> str:
    """Normalize embossed foil batch/code strings to mitigate common glare misreads."""
    cleaned = "".join(ch for ch in text.upper() if ch.isalnum())
    trans = str.maketrans({"O": "0", "I": "1", "L": "1", "S": "5", "B": "8", "Z": "2"})
    return cleaned.translate(trans)


def init_db(db_path: Path | None = None) -> None:
    with get_conn(db_path) as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS nsq_alerts (
                alert_id TEXT PRIMARY KEY,
                medicine_name TEXT NOT NULL,
                salt_composition TEXT NOT NULL,
                manufacturer TEXT NOT NULL,
                batch_number TEXT NOT NULL,
                batch_normalized TEXT NOT NULL,
                expiry_date TEXT NOT NULL,
                alert_type TEXT NOT NULL,
                failure_category TEXT NOT NULL,
                technical_reason TEXT NOT NULL,
                plain_english_summary TEXT NOT NULL,
                cdsco_list_month TEXT NOT NULL,
                lab_name TEXT NOT NULL,
                gazette_ref TEXT NOT NULL
            );
            CREATE INDEX IF NOT EXISTS idx_nsq_batch_norm ON nsq_alerts(batch_normalized);
            CREATE INDEX IF NOT EXISTS idx_nsq_med ON nsq_alerts(medicine_name);

            CREATE TABLE IF NOT EXISTS nppa_ceilings (
                formulation_key TEXT PRIMARY KEY,
                formulation_label TEXT NOT NULL,
                aliases TEXT NOT NULL,
                ceiling_per_unit REAL NOT NULL,
                gst_percent REAL NOT NULL,
                notification_ref TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS bulletins (
                bulletin_id TEXT PRIMARY KEY,
                source TEXT NOT NULL,
                published_date TEXT NOT NULL,
                title TEXT NOT NULL,
                related_medicine TEXT NOT NULL,
                plain_english_summary TEXT NOT NULL,
                official_note TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS cabinet_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                device_id TEXT NOT NULL,
                medicine_name TEXT NOT NULL,
                salt_composition TEXT NOT NULL,
                manufacturer TEXT NOT NULL,
                batch_number TEXT NOT NULL,
                batch_normalized TEXT NOT NULL,
                expiry_date TEXT NOT NULL,
                mrp_printed REAL,
                units INTEGER NOT NULL DEFAULT 10,
                last_status TEXT NOT NULL DEFAULT 'No Alert Found',
                last_alert_id TEXT,
                created_at TEXT NOT NULL
            );
            CREATE INDEX IF NOT EXISTS idx_cab_device ON cabinet_items(device_id);
            """
        )

        for row in SEED_NSQ_ALERTS:
            conn.execute(
                """
                INSERT OR IGNORE INTO nsq_alerts (
                    alert_id, medicine_name, salt_composition, manufacturer, batch_number,
                    batch_normalized, expiry_date, alert_type, failure_category,
                    technical_reason, plain_english_summary, cdsco_list_month, lab_name, gazette_ref
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    row["alert_id"],
                    row["medicine_name"],
                    row["salt_composition"],
                    row["manufacturer"],
                    row["batch_number"],
                    normalize_homoglyph(row["batch_number"]),
                    row["expiry_date"],
                    row["alert_type"],
                    row["failure_category"],
                    row["technical_reason"],
                    row["plain_english_summary"],
                    row["cdsco_list_month"],
                    row["lab_name"],
                    row["gazette_ref"],
                ),
            )

        for row in SEED_NPPA_CEILINGS:
            conn.execute(
                """
                INSERT OR IGNORE INTO nppa_ceilings (
                    formulation_key, formulation_label, aliases, ceiling_per_unit, gst_percent, notification_ref
                ) VALUES (?, ?, ?, ?, ?, ?)
                """,
                (
                    row["formulation_key"],
                    row["formulation_label"],
                    row["aliases"],
                    row["ceiling_per_unit"],
                    row["gst_percent"],
                    row["notification_ref"],
                ),
            )

        for row in SEED_BULLETINS:
            conn.execute(
                """
                INSERT OR IGNORE INTO bulletins (
                    bulletin_id, source, published_date, title, related_medicine,
                    plain_english_summary, official_note
                ) VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    row["bulletin_id"],
                    row["source"],
                    row["published_date"],
                    row["title"],
                    row["related_medicine"],
                    row["plain_english_summary"],
                    row["official_note"],
                ),
            )


def insert_simulated_alert(db_path: Path | None = None) -> dict:
    """Ingest a simulated monthly CDSCO alert so saved Cabinet items trigger a live retroactive alert."""
    row = SIMULATED_NEW_ALERT
    with get_conn(db_path) as conn:
        conn.execute(
            """
            INSERT OR REPLACE INTO nsq_alerts (
                alert_id, medicine_name, salt_composition, manufacturer, batch_number,
                batch_normalized, expiry_date, alert_type, failure_category,
                technical_reason, plain_english_summary, cdsco_list_month, lab_name, gazette_ref
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                row["alert_id"],
                row["medicine_name"],
                row["salt_composition"],
                row["manufacturer"],
                row["batch_number"],
                normalize_homoglyph(row["batch_number"]),
                row["expiry_date"],
                row["alert_type"],
                row["failure_category"],
                row["technical_reason"],
                row["plain_english_summary"],
                row["cdsco_list_month"],
                row["lab_name"],
                row["gazette_ref"],
            ),
        )
        conn.execute(
            """
            INSERT OR REPLACE INTO bulletins (
                bulletin_id, source, published_date, title, related_medicine,
                plain_english_summary, official_note
            ) VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                "BUL-2026-12-SIM",
                "CDSCO Monthly Feed (Simulated)",
                "December 2026",
                "New NSQ alert issued for Glycomet-500 SR batch USV8120M",
                "Glycomet-500 SR",
                row["plain_english_summary"],
                f"Ref: {row['gazette_ref']} — {row['lab_name']}",
            ),
        )
    return row


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()
