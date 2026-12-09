"""Curated 2026 CDSCO NSQ/Spurious alerts, NPPA statutory ceiling prices, and plain-English caches."""
from __future__ import annotations

DEMO_PRESETS = [
    {
        "id": "demo-flagged-nsq",
        "label": "Dolo-650 | Flagged Lot",
        "tag": "Lab Alert",
        "summary": "Paracetamol 650 mg tablet batch flagged for failing dissolution testing.",
        "extraction": {
            "source": "demo_preset",
            "model_used": "demo-preset",
            "medicine_name": "Dolo-650",
            "salt_composition": "Paracetamol 650 mg",
            "manufacturer": "Micro Labs Ltd",
            "batch_number": "DLP2604A",
            "expiry_date": "08/2028",
            "mrp_printed": 33.76,
            "units": 15,
            "gst_percent": 12.0,
            "pack_type": "15-tablet blister strip",
            "confidence_notes": [
                "Shiny foil around '0' can look like 'O' under harsh tubelight. Tap the swap hint if needed.",
            ],
        },
    },
    {
        "id": "demo-overcharge",
        "label": "Atorva 20 | Overbilled",
        "tag": "Price Check",
        "summary": "Atorvastatin 20 mg strip billed at Rs. 210 above NPPA statutory ceiling.",
        "extraction": {
            "source": "demo_preset",
            "model_used": "demo-preset",
            "medicine_name": "Atorva 20",
            "salt_composition": "Atorvastatin 20 mg",
            "manufacturer": "Zydus Healthcare Ltd",
            "batch_number": "ZYD9941K",
            "expiry_date": "11/2028",
            "mrp_printed": 210.00,
            "units": 15,
            "gst_percent": 12.0,
            "pack_type": "15-tablet pharmacy bill line item",
            "confidence_notes": [
                "Chemist receipt shows Rs. 210.00 billed for 15 tablets. Government price cap applies.",
            ],
        },
    },
    {
        "id": "demo-safe",
        "label": "Glycomet-500 SR | Clear",
        "tag": "Batch Clear",
        "summary": "Metformin 500 mg SR batch within NPPA cap with zero CDSCO NSQ matches.",
        "extraction": {
            "source": "demo_preset",
            "model_used": "demo-preset",
            "medicine_name": "Glycomet-500 SR",
            "salt_composition": "Metformin Hydrochloride 500 mg SR",
            "manufacturer": "USV Private Ltd",
            "batch_number": "USV8120M",
            "expiry_date": "09/2028",
            "mrp_printed": 28.00,
            "units": 15,
            "gst_percent": 12.0,
            "pack_type": "15-tablet strip",
            "confidence_notes": [
                "Batch USV8120M read clearly from foil stamp.",
            ],
        },
    },
]

# Pre-translated Grade 3-4 English explanations cached in SQLite at seed time ($0 runtime LLM cost)
SEED_NSQ_ALERTS = [
    {
        "alert_id": "CDSCO-NSQ-2026-09-014",
        "medicine_name": "Dolo-650",
        "salt_composition": "Paracetamol 650 mg",
        "manufacturer": "Micro Labs Ltd",
        "batch_number": "DLP2604A",
        "expiry_date": "08/2028",
        "alert_type": "NSQ",
        "failure_category": "Dissolution",
        "technical_reason": "Failed IP dissolution test (less than 80% drug release at 30 min in pH 5.8 phosphate buffer).",
        "plain_english_summary": (
            "The pills in batch DLP2604A did not melt fast enough in the lab test. "
            "When a fever tablet melts too slowly, your body gets less medicine than it should. "
            "Do not take tablets from this exact batch. Ask your chemist for another batch or a refund."
        ),
        "cdsco_list_month": "September 2026",
        "lab_name": "Central Drugs Laboratory, Kolkata",
        "gazette_ref": "CDSCO/NSQ/2026-09/Item-14",
    },
    {
        "alert_id": "CDSCO-NSQ-2026-10-031",
        "medicine_name": "Pan-D",
        "salt_composition": "Pantoprazole 40 mg + Domperidone 30 mg SR",
        "manufacturer": "Alkem Laboratories Ltd",
        "batch_number": "ALK4512P",
        "expiry_date": "06/2028",
        "alert_type": "NSQ",
        "failure_category": "Assay",
        "technical_reason": "Failed assay for Domperidone content (found 74.2% of labeled claim vs IP limit 90-110%).",
        "plain_english_summary": (
            "This batch had less active medicine inside each capsule than printed on the strip. "
            "Because it is weaker than labeled, stomach acid and nausea may not calm down properly. "
            "Stop using batch ALK4512P and show this card at your pharmacy."
        ),
        "cdsco_list_month": "October 2026",
        "lab_name": "RDTL Guwahati",
        "gazette_ref": "CDSCO/NSQ/2026-10/Item-31",
    },
    {
        "alert_id": "CDSCO-SPU-2026-10-007",
        "medicine_name": "Augmentin 625 Duo",
        "salt_composition": "Amoxycillin 500 mg + Clavulanic Acid 125 mg",
        "manufacturer": "GlaxoSmithKline (Spurious Imitation)",
        "batch_number": "AUG7031S",
        "expiry_date": "04/2028",
        "alert_type": "SPURIOUS",
        "failure_category": "Spurious",
        "technical_reason": "Declared spurious by manufacturer & state drug inspector; absent Clavulanic Acid peak on HPLC.",
        "plain_english_summary": (
            "Government inspectors found that batch AUG7031S is a fake copy, not made by the real company. "
            "One of the two infection-fighting ingredients was missing inside the tablet. "
            "Do not eat pills from batch AUG7031S. Keep the strip and report it to your local drug control office."
        ),
        "cdsco_list_month": "October 2026",
        "lab_name": "CDTL Mumbai",
        "gazette_ref": "CDSCO/SPURIOUS/2026-10/Item-07",
    },
    {
        "alert_id": "CDSCO-NSQ-2026-11-019",
        "medicine_name": "Telma-40",
        "salt_composition": "Telmisartan 40 mg",
        "manufacturer": "Glenmark Pharmaceuticals Ltd",
        "batch_number": "GLN8052T",
        "expiry_date": "05/2028",
        "alert_type": "NSQ",
        "failure_category": "Related Substances & Assay",
        "technical_reason": "Exceeded IP impurity limit and moisture ingress led to tablet discoloration.",
        "plain_english_summary": (
            "Air and moisture crept into this batch, so the blood pressure tablets broke down early. "
            "Broken-down pills lose strength and can upset your stomach. "
            "Only batch GLN8052T is listed. Check the strip edge before taking your dose."
        ),
        "cdsco_list_month": "November 2026",
        "lab_name": "IPC Ghaziabad",
        "gazette_ref": "CDSCO/NSQ/2026-11/Item-19",
    },
    {
        "alert_id": "CDSCO-NSQ-2026-11-044",
        "medicine_name": "Azithral-500",
        "salt_composition": "Azithromycin 500 mg",
        "manufacturer": "Alembic Pharmaceuticals Ltd",
        "batch_number": "ALM3309Z",
        "expiry_date": "07/2028",
        "alert_type": "NSQ",
        "failure_category": "Uniformity of Weight & Dissolution",
        "technical_reason": "Failed dissolution profile and tablet weight variation beyond IP limits.",
        "plain_english_summary": (
            "Some tablets in batch ALM3309Z had uneven medicine amounts and took too long to dissolve. "
            "An antibiotic needs the right full dose to clear an infection safely. "
            "Ask your pharmacist to swap this exact batch."
        ),
        "cdsco_list_month": "November 2026",
        "lab_name": "RDTL Chandigarh",
        "gazette_ref": "CDSCO/NSQ/2026-11/Item-44",
    },
    {
        "alert_id": "CDSCO-NSQ-2026-08-022",
        "medicine_name": "Ceftriaxone Injection 1g",
        "salt_composition": "Ceftriaxone Sodium 1 g",
        "manufacturer": "Medivax Formulations",
        "batch_number": "MVX1084C",
        "expiry_date": "03/2028",
        "alert_type": "NSQ",
        "failure_category": "Sterility & Particulate Matter",
        "technical_reason": "Failed Sterility test and showed visible foreign particulate matter upon reconstitution.",
        "plain_english_summary": (
            "Tiny floating specks and germs were found in the vial liquid of batch MVX1084C. "
            "Because this is an injection, anything unclean inside can make a sick patient much worse. "
            "Do not allow this vial batch to be used; return it to the hospital pharmacy right away."
        ),
        "cdsco_list_month": "August 2026",
        "lab_name": "CDL Kasauli",
        "gazette_ref": "CDSCO/NSQ/2026-08/Item-22",
    },
    {
        "alert_id": "CDSCO-NSQ-2026-11-058",
        "medicine_name": "Shelcal 500",
        "salt_composition": "Calcium 500 mg + Vitamin D3 250 IU",
        "manufacturer": "Torrent Pharmaceuticals Ltd",
        "batch_number": "TRN6044K",
        "expiry_date": "10/2028",
        "alert_type": "NSQ",
        "failure_category": "Assay of Vitamin D3",
        "technical_reason": "Vitamin D3 assay recorded at 61.8% of label claim after 6 months shelf stability.",
        "plain_english_summary": (
            "The Vitamin D3 in batch TRN6044K dropped to almost half of what the label promised. "
            "Taking it will not fix weak bones as fast as your doctor planned. "
            "Other batches of Shelcal 500 are not on this notice, only batch TRN6044K."
        ),
        "cdsco_list_month": "November 2026",
        "lab_name": "CDTL Hyderabad",
        "gazette_ref": "CDSCO/NSQ/2026-11/Item-58",
    },
]

# Held back until user clicks "Simulate New Monthly Alert" in Cabinet
SIMULATED_NEW_ALERT = {
    "alert_id": "CDSCO-NSQ-2026-12-003",
    "medicine_name": "Glycomet-500 SR",
    "salt_composition": "Metformin Hydrochloride 500 mg SR",
    "manufacturer": "USV Private Ltd",
    "batch_number": "USV8120M",
    "expiry_date": "09/2028",
    "alert_type": "NSQ",
    "failure_category": "Sustained Release Dissolution",
    "technical_reason": "Failed 1-hour and 8-hour sustained release dissolution limits (dose dumping risk).",
    "plain_english_summary": (
        "This newly listed batch released its diabetes medicine too fast all at once instead of slowly over the day. "
        "That sudden drop can make blood sugar dip too low. "
        "Stop using saved batch USV8120M and take the strip back for a fresh batch."
    ),
    "cdsco_list_month": "December 2026 (Latest Drop)",
    "lab_name": "CDTL Chennai",
    "gazette_ref": "CDSCO/NSQ/2026-12/Item-03",
}

SEED_NPPA_CEILINGS = [
    {
        "formulation_key": "paracetamol 650",
        "formulation_label": "Paracetamol 650 mg Tablet (Scheduled DPCO)",
        "aliases": "dolo,dolo-650,dolo 650,calpol 650,crocin 650,paracetamol 650",
        "ceiling_per_unit": 2.01,
        "gst_percent": 12.0,
        "notification_ref": "NPPA S.O. 1421(E) — DPCO 2013 Ceiling Revision 2026",
    },
    {
        "formulation_key": "atorvastatin 20",
        "formulation_label": "Atorvastatin 20 mg Tablet (Scheduled DPCO)",
        "aliases": "atorva 20,atorlip 20,tonact 20,storvas 20,atorvastatin 20",
        "ceiling_per_unit": 8.21,
        "gst_percent": 12.0,
        "notification_ref": "NPPA S.O. 1421(E) — Scheduled Cardiovascular Ceiling 2026",
    },
    {
        "formulation_key": "metformin 500",
        "formulation_label": "Metformin Hydrochloride 500 mg SR Tablet",
        "aliases": "glycomet,glycomet-500,glycomet 500,glucophage 500,metformin 500",
        "ceiling_per_unit": 1.72,
        "gst_percent": 12.0,
        "notification_ref": "NPPA S.O. 1421(E) — Scheduled Anti-Diabetic Ceiling 2026",
    },
    {
        "formulation_key": "telmisartan 40",
        "formulation_label": "Telmisartan 40 mg Tablet",
        "aliases": "telma 40,telma-40,telmikind 40,telsartan 40,telmisartan 40",
        "ceiling_per_unit": 7.45,
        "gst_percent": 12.0,
        "notification_ref": "NPPA S.O. 1421(E) — Scheduled Antihypertensive Ceiling 2026",
    },
    {
        "formulation_key": "azithromycin 500",
        "formulation_label": "Azithromycin 500 mg Tablet",
        "aliases": "azithral,azithral-500,azee 500,azicip 500,azithromycin 500",
        "ceiling_per_unit": 23.60,
        "gst_percent": 12.0,
        "notification_ref": "NPPA S.O. 1421(E) — Scheduled Macrolide Ceiling 2026",
    },
    {
        "formulation_key": "amoxycillin 500 clavulanic 125",
        "formulation_label": "Amoxycillin 500 mg + Clavulanic Acid 125 mg Tablet",
        "aliases": "augmentin 625,moxikind cv 625,clavam 625,amoxycillin 500",
        "ceiling_per_unit": 18.17,
        "gst_percent": 12.0,
        "notification_ref": "NPPA S.O. 1421(E) — Scheduled Antibiotic Ceiling 2026",
    },
]

SEED_BULLETINS = [
    {
        "bulletin_id": "BUL-2026-11-CDSCO",
        "source": "CDSCO NSQ Monthly Alert",
        "published_date": "November 2026",
        "title": "62 medicine batches marked Not of Standard Quality across state drug labs",
        "related_medicine": "Telma-40, Azithral-500, Shelcal 500",
        "plain_english_summary": (
            "Drug inspectors tested medicine samples across India and found 62 specific batches that did not pass quality checks. "
            "Only the exact printed batch numbers on the list are affected. Other batches of the same brand passed."
        ),
        "official_note": "Ref: CDSCO Monthly NSQ Consolidated List (Nov 2026) — State & Central Drugs Testing Laboratories.",
    },
    {
        "bulletin_id": "BUL-2026-10-NPPA",
        "source": "NPPA Statutory Price Order",
        "published_date": "October 2026",
        "title": "Ceiling prices enforced for 390+ essential heart, diabetes, and fever formulations",
        "related_medicine": "Atorva 20, Dolo-650, Glycomet-500 SR",
        "plain_english_summary": (
            "The government limits how much any chemist or hospital can charge for essential medicines. "
            "No store can charge more than the legal cap per tablet plus 12% GST, even if a higher price is written on a bill."
        ),
        "official_note": "Ref: NPPA DPCO 2013 Ceiling Price Schedule Notification S.O. 1421(E).",
    },
    {
        "bulletin_id": "BUL-2026-10-SPU",
        "source": "CDSCO Spurious Advisory",
        "published_date": "October 2026",
        "title": "Alert on counterfeit antibiotic strips spotted in retail supply chains",
        "related_medicine": "Augmentin 625 Duo",
        "plain_english_summary": (
            "Inspectors caught fake antibiotic strips copying a trusted brand name. "
            "Always match the embossed batch number and spelling carefully before paying."
        ),
        "official_note": "Ref: CDSCO Spurious Drug Notice (Oct 2026) — Manufacturer verification confirmation.",
    },
]
