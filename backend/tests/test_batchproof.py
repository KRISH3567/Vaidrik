"""Deterministic verification, homoglyph normalization, expiry, and NPPA math tests."""
from __future__ import annotations

from datetime import date
import os
from pathlib import Path
import sys
import tempfile
import unittest

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from catalog_search import search_medicines  # noqa: E402
from db import init_db, normalize_homoglyph  # noqa: E402
from models import VerifyRequest  # noqa: E402
from verifier import verify_medicine  # noqa: E402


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

    def test_expired_strip_flagged_and_catalog_search(self) -> None:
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

        catalog = search_medicines("Dolo", db_path=self.db_file)
        self.assertTrue(catalog["has_flagged_batches"])
        self.assertEqual(catalog["verdict_badge"], "YES")


if __name__ == "__main__":
    unittest.main(verbosity=2)
