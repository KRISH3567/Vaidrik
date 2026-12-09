"""Automated API & deterministic forensics tests for BatchProof backend (unittest + pytest compatible)."""
from __future__ import annotations

import base64
from datetime import date
import io
import os
from pathlib import Path
import sys
import tempfile
import unittest

from fastapi.testclient import TestClient
from PIL import Image

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from db import init_db, normalize_homoglyph  # noqa: E402
from models import VerifyRequest  # noqa: E402
from verifier import verify_medicine  # noqa: E402
import main as app_main  # noqa: E402


class BatchProofBackendTests(unittest.TestCase):
    def setUp(self) -> None:
        self._tmp = tempfile.TemporaryDirectory()
        self.tmp_path = Path(self._tmp.name)
        self.db_file = self.tmp_path / "test_batchproof.db"
        self._prev_db = os.environ.get("BATCHPROOF_DB_PATH")
        self._prev_key = os.environ.get("GEMINI_API_KEY")
        os.environ["BATCHPROOF_DB_PATH"] = str(self.db_file)
        os.environ.pop("GEMINI_API_KEY", None)
        init_db(self.db_file)

    def tearDown(self) -> None:
        if self._prev_db is None:
            os.environ.pop("BATCHPROOF_DB_PATH", None)
        else:
            os.environ["BATCHPROOF_DB_PATH"] = self._prev_db
        if self._prev_key is not None:
            os.environ["GEMINI_API_KEY"] = self._prev_key
        self._tmp.cleanup()

    def test_homoglyph_normalization(self) -> None:
        self.assertEqual(normalize_homoglyph("DLP-26O4A"), "D1P2604A")
        self.assertEqual(normalize_homoglyph("DLP-26O4A"), normalize_homoglyph("DLP2604A"))
        self.assertEqual(normalize_homoglyph("alk 45l2 p"), "A1K4512P")
        self.assertEqual(normalize_homoglyph("S8Z"), "582")

    def test_exact_nsq_match_and_glare_lookalike(self) -> None:
        exact = verify_medicine(
            VerifyRequest(
                medicine_name="Dolo-650",
                salt_composition="Paracetamol 650 mg",
                batch_number="DLP2604A",
                expiry_date="08/2028",
                mrp_printed=33.76,
                units=15,
            ),
            db_path=self.db_file,
            today=date(2026, 12, 7),
        )
        self.assertEqual(exact.status, "Flagged Batch / Overcharge")
        self.assertEqual(exact.match_type, "exact")
        self.assertIsNotNone(exact.matched_alert)
        assert exact.matched_alert is not None
        self.assertIn("Kolkata", exact.matched_alert.lab_name)

        lookalike = verify_medicine(
            VerifyRequest(
                medicine_name="Dolo-650",
                salt_composition="Paracetamol 650 mg",
                batch_number="DLP26O4A",
                expiry_date="08/2028",
                mrp_printed=33.76,
                units=15,
            ),
            db_path=self.db_file,
            today=date(2026, 12, 7),
        )
        self.assertEqual(lookalike.status, "Check Needed")
        self.assertEqual(lookalike.match_type, "homoglyph_normalized")

    def test_unaffected_batch_of_flagged_brand_returns_no_alert(self) -> None:
        res = verify_medicine(
            VerifyRequest(
                medicine_name="Dolo-650",
                salt_composition="Paracetamol 650 mg",
                batch_number="DLP9999X",
                expiry_date="08/2028",
                mrp_printed=30.0,
                units=15,
            ),
            db_path=self.db_file,
            today=date(2026, 12, 7),
        )
        self.assertEqual(res.status, "No Alert Found")
        self.assertIn("DLP2604A", res.other_flagged_batches)
        self.assertIn("exact listed batch number", res.batch_scope_notice.lower())

    def test_nppa_overcharge_math(self) -> None:
        res = verify_medicine(
            VerifyRequest(
                medicine_name="Atorva 20",
                salt_composition="Atorvastatin 20 mg",
                batch_number="ZYD9941K",
                expiry_date="11/2028",
                mrp_printed=210.0,
                units=15,
                gst_percent=12.0,
            ),
            db_path=self.db_file,
            today=date(2026, 12, 7),
        )
        self.assertEqual(res.status, "Flagged Batch / Overcharge")
        self.assertIsNotNone(res.price_forensics)
        assert res.price_forensics is not None
        self.assertTrue(res.price_forensics.overcharge_detected)
        self.assertAlmostEqual(res.price_forensics.legal_max_mrp or 0.0, 137.93, delta=0.02)
        self.assertAlmostEqual(res.price_forensics.overcharge_amount or 0.0, 72.07, delta=0.02)

    def test_expired_strip_flagged_as_check_needed(self) -> None:
        res = verify_medicine(
            VerifyRequest(
                medicine_name="Glycomet-500 SR",
                batch_number="USV8120M",
                expiry_date="01/2025",
                mrp_printed=25.0,
                units=15,
            ),
            db_path=self.db_file,
            today=date(2026, 12, 7),
        )
        self.assertEqual(res.status, "Check Needed")
        self.assertEqual(res.expiry_status, "expired")

    def test_api_endpoints_cabinet_and_pdf(self) -> None:
        with TestClient(app_main.app) as client:
            h = client.get("/api/health")
            self.assertEqual(h.status_code, 200)
            self.assertGreaterEqual(h.json()["nsq_alerts"], 7)

            demos = client.get("/api/demos")
            self.assertEqual(demos.status_code, 200)
            self.assertEqual(len(demos.json()["demos"]), 3)

            yes_search = client.get("/api/search", params={"q": "Dolo"})
            self.assertEqual(yes_search.status_code, 200)
            self.assertEqual(yes_search.json()["verdict_badge"], "YES")

            no_search = client.get("/api/search", params={"q": "NonexistentMoleculeXYZ"})
            self.assertEqual(no_search.status_code, 200)
            self.assertEqual(no_search.json()["verdict_badge"], "NO")

            bul = client.get("/api/bulletins")
            self.assertEqual(bul.status_code, 200)
            self.assertGreaterEqual(len(bul.json()["bulletins"]), 3)

            dev_id = "dev-test-12345"
            add = client.post(
                "/api/cabinet",
                json={
                    "device_id": dev_id,
                    "medicine_name": "Glycomet-500 SR",
                    "salt_composition": "Metformin Hydrochloride 500 mg SR",
                    "manufacturer": "USV Private Ltd",
                    "batch_number": "USV8120M",
                    "expiry_date": "09/2028",
                    "mrp_printed": 28.0,
                    "units": 15,
                },
            )
            self.assertEqual(add.status_code, 200)
            self.assertEqual(add.json()["status"], "No Alert Found")
            item_id = add.json()["id"]

            sim = client.post("/api/cabinet/simulate-recall", params={"device_id": dev_id})
            self.assertEqual(sim.status_code, 200)
            self.assertEqual(sim.json()["flagged_cabinet_items"], 1)
            self.assertEqual(sim.json()["items"][0]["live_status"], "Flagged Batch / Overcharge")

            deleted = client.delete(f"/api/cabinet/{item_id}", params={"device_id": dev_id})
            self.assertEqual(deleted.status_code, 200)

            img = Image.new("RGB", (64, 64), color=(240, 240, 240))
            buf = io.BytesIO()
            img.save(buf, format="JPEG")
            raw_jpg = buf.getvalue()

            ext = client.post("/api/extract", files={"file": ("atorva_bill.jpg", raw_jpg, "image/jpeg")})
            self.assertEqual(ext.status_code, 200)
            self.assertEqual(ext.json()["batch_number"], "ZYD9941K")

            data_url = "data:image/jpeg;base64," + base64.b64encode(raw_jpg).decode("ascii")
            pdf_resp = client.post(
                "/api/report/pdf",
                json={
                    "medicine_name": "Dolo-650",
                    "salt_composition": "Paracetamol 650 mg",
                    "manufacturer": "Micro Labs Ltd",
                    "batch_number": "DLP2604A",
                    "expiry_date": "08/2028",
                    "mrp_printed": 33.76,
                    "units": 15,
                    "evidence_image_data_url": data_url,
                },
            )
            self.assertEqual(pdf_resp.status_code, 200)
            self.assertTrue(pdf_resp.headers["content-type"].startswith("application/pdf"))
            self.assertEqual(pdf_resp.content[:5], b"%PDF-")

            import pymupdf

            with pymupdf.open(stream=pdf_resp.content, filetype="pdf") as doc:
                nsq_text = doc[0].get_text()
            self.assertIn("FLAGGED BATCH / OVERCHARGE", nsq_text)
            self.assertIn("DLP2604A", nsq_text)

            overcharge_pdf = client.post(
                "/api/report/pdf",
                json={
                    "medicine_name": "Atorva 20",
                    "salt_composition": "Atorvastatin 20 mg",
                    "manufacturer": "Zydus Healthcare Ltd",
                    "batch_number": "ZYD9941K",
                    "expiry_date": "11/2028",
                    "mrp_printed": 210.0,
                    "units": 15,
                },
            )
            self.assertEqual(overcharge_pdf.status_code, 200)
            with pymupdf.open(stream=overcharge_pdf.content, filetype="pdf") as doc2:
                over_text = doc2[0].get_text()
            self.assertIn("FLAGGED BATCH / OVERCHARGE", over_text)
            self.assertIn("72.07", over_text)
            self.assertIn("3. NPPA Statutory Ceiling Price Calculation", over_text)

    def test_extractor_defaults_zero_gst_to_12(self) -> None:
        from unittest.mock import patch
        import extractor

        fake_parsed = extractor._GeminiStripSchema(
            medicine_name="Telma-40",
            salt_composition="Telmisartan 40 mg",
            manufacturer="Glenmark Pharmaceuticals",
            batch_number="G240199",
            expiry_date="09/2027",
            mrp_printed=210.0,
            units=15,
            gst_percent=0.0,
            pack_type="blister strip",
        )
        with (
            patch.dict(os.environ, {"GEMINI_API_KEY": "test-key-not-real"}),
            patch("extractor._call_gemini_schema_sdk", return_value=fake_parsed),
            patch("extractor._call_gemini_schema_rest", return_value=fake_parsed),
        ):
            res = extractor.extract_strip_or_bill(b"fake-jpg", mime_type="image/jpeg", filename="rx.jpg")
        self.assertEqual(res.source, "gemini")
        self.assertEqual(res.gst_percent, 12.0)
        self.assertEqual(res.batch_number, "G240199")

    def test_voice_assist_verify_and_body_intent(self) -> None:
        with TestClient(app_main.app) as client:
            v_resp = client.post(
                "/api/voice-assist",
                json={"transcript": "Check Dolo-650 batch DLP2604A 15 tablets Rs 33.76", "lang": "en"},
            )
            self.assertEqual(v_resp.status_code, 200)
            body = v_resp.json()
            self.assertEqual(body["intent"], "verify_strip")
            self.assertEqual(body["extraction"]["batch_number"], "DLP2604A")
            self.assertIsNotNone(body["verdict"])
            self.assertEqual(body["verdict"]["matched_alert"]["alert_id"], "CDSCO-NSQ-2026-09-014")
            self.assertIn("Do not take", body["spoken_reply"])

            b_resp = client.post(
                "/api/voice-assist",
                json={"transcript": "Is paracetamol safe for my liver?", "lang": "en"},
            )
            self.assertEqual(b_resp.status_code, 200)
            self.assertEqual(b_resp.json()["intent"], "body_question")
            self.assertEqual(b_resp.json()["category_hint"], "fever-pain")

    def test_upload_bounds_security_headers_and_device_isolation(self) -> None:
        from unittest.mock import patch
        import extractor

        with TestClient(app_main.app) as client:
            health = client.get("/api/health")
            self.assertEqual(health.status_code, 200)
            self.assertEqual(health.headers.get("x-content-type-options"), "nosniff")
            self.assertEqual(health.headers.get("x-frame-options"), "SAMEORIGIN")
            self.assertEqual(health.headers.get("x-permitted-cross-domain-policies"), "none")

            bad_img = client.post("/api/extract", files={"file": ("notes.txt", b"not-an-image", "text/plain")})
            self.assertEqual(bad_img.status_code, 400)

            bad_audio = client.post("/api/voice-audio", files={"file": ("bad.png", b"not-audio", "image/png")})
            self.assertEqual(bad_audio.status_code, 400)

            oversized = client.post(
                "/api/voice-audio",
                files={"file": ("big.webm", b"\x00" * (app_main.MAX_UPLOAD_BYTES + 128), "audio/webm")},
            )
            self.assertEqual(oversized.status_code, 413)

            fake_voice = extractor._GeminiVoiceSchema(
                intent="verify_strip",
                transcript="Atorva 20 batch ZYD9941K 15 tablets Rs 210",
                medicine_name="Atorva 20",
                salt_composition="Atorvastatin 20 mg",
                batch_number="ZYD9941K",
                mrp_printed=210.0,
                units=15,
            )
            with (
                patch.dict(os.environ, {"GEMINI_API_KEY": "test-key-not-real"}),
                patch("extractor._call_gemini_schema_sdk", return_value=fake_voice),
                patch("extractor._call_gemini_schema_rest", return_value=fake_voice),
            ):
                audio_ok = client.post(
                    "/api/voice-audio?lang=en",
                    files={"file": ("voice.webm", b"RIFF0000WAVEfmt ", "audio/webm")},
                )
            self.assertEqual(audio_ok.status_code, 200)
            self.assertEqual(audio_ok.json()["source"], "gemini")
            self.assertEqual(audio_ok.json()["action_label"], "Overcharge Detected")
            self.assertAlmostEqual(audio_ok.json()["verdict"]["price_forensics"]["overcharge_amount"], 72.07, places=2)

            added = client.post(
                "/api/cabinet",
                json={
                    "device_id": "owner-device-111",
                    "medicine_name": "Glycomet-500 SR",
                    "batch_number": "USV8120M",
                    "units": 15,
                },
            )
            self.assertEqual(added.status_code, 200)
            item_id = added.json()["id"]

            wrong_owner = client.delete(f"/api/cabinet/{item_id}", params={"device_id": "other-device-999"})
            self.assertEqual(wrong_owner.status_code, 404)

            corrupt_pdf = client.post(
                "/api/report/pdf",
                json={
                    "medicine_name": "Atorva 20",
                    "batch_number": "ZYD9941K",
                    "units": 15,
                    "mrp_printed": 210.0,
                    "evidence_image_data_url": "data:image/jpeg;base64,NOT_VALID_BASE64!!!",
                },
            )
            self.assertEqual(corrupt_pdf.status_code, 200)
            self.assertEqual(corrupt_pdf.content[:5], b"%PDF-")

            spoofed_jpg = client.post(
                "/api/extract",
                files={"file": ("evil.jpg", b"not-a-real-jpeg-signature", "image/jpeg")},
            )
            self.assertEqual(spoofed_jpg.status_code, 400)

            spoofed_audio = client.post(
                "/api/voice-audio",
                files={"file": ("evil.webm", b"not-a-real-audio-container", "audio/webm")},
            )
            self.assertEqual(spoofed_audio.status_code, 400)

            bad_device = client.get("/api/cabinet", params={"device_id": "../bad<script>"})
            self.assertEqual(bad_device.status_code, 422)

    def test_sliding_window_rate_limiter_enforces_limit(self) -> None:
        from types import SimpleNamespace
        from fastapi import HTTPException
        from security import SlidingWindowRateLimiter

        limiter = SlidingWindowRateLimiter(max_requests=2, window_seconds=60)
        fake_req = SimpleNamespace(client=SimpleNamespace(host="127.0.0.1"), headers={"x-forwarded-for": "203.0.113.5, 10.0.0.1"})
        limiter.check(fake_req)  # type: ignore[arg-type]
        limiter.check(fake_req)  # type: ignore[arg-type]
        with self.assertRaises(HTTPException) as ctx:
            limiter.check(fake_req)  # type: ignore[arg-type]
        self.assertEqual(ctx.exception.status_code, 429)

    def test_idempotent_cabinet_save_nan_rejection_and_llm_sanitization(self) -> None:
        from unittest.mock import patch
        from pydantic import ValidationError
        import extractor

        with self.assertRaises(ValidationError):
            VerifyRequest(medicine_name="Dolo-650", batch_number="DLP2604A", mrp_printed=float("nan"), units=15)

        fake_dirty = extractor._GeminiStripSchema(
            medicine_name="Dolo-650\x00\x07",
            batch_number="dlp2604a\n",
            units=15,
            gst_percent=12.0,
        )
        with (
            patch.dict(os.environ, {"GEMINI_API_KEY": "test-key"}),
            patch("extractor._call_gemini_schema_sdk", return_value=fake_dirty),
            patch("extractor._call_gemini_schema_rest", return_value=fake_dirty),
        ):
            ext = extractor.extract_strip_or_bill(b"\xff\xd8\xff\xe0jpg", mime_type="image/jpeg")
        self.assertEqual(ext.medicine_name, "Dolo-650")
        self.assertEqual(ext.batch_number, "DLP2604A")

        with TestClient(app_main.app) as client:
            payload = {
                "device_id": "idemp-device-001",
                "medicine_name": "Glycomet-500 SR",
                "batch_number": "USV8120M",
                "units": 15,
            }
            first = client.post("/api/cabinet", json=payload)
            second = client.post("/api/cabinet", json=payload)
            self.assertEqual(first.status_code, 200)
            self.assertEqual(second.status_code, 200)
            self.assertEqual(first.json()["id"], second.json()["id"])


if __name__ == "__main__":
    unittest.main(verbosity=2)
