# Vaidrik — Product Blueprint (`PRODUCT.md`)

## 1. Mission & Real-World Problem
Vaidrik is a mobile-first progressive web app (PWA) built for Indian families, caregivers, students, and everyday pharmacy buyers to verify two critical risks before taking or paying for medicine:
1. **Batch Safety (CDSCO Monthly NSQ & Spurious Drug Alerts):** Detecting whether the exact embossed batch number on a strip, bottle, or vial matches published Central Drugs Standard Control Organisation Not-of-Standard-Quality (NSQ) or spurious alerts.
2. **Statutory Ceiling Pricing (NPPA DPCO):** Detecting whether a pharmacy bill or strip MRP overcharges above the National Pharmaceutical Pricing Authority statutory ceiling (`Legal Max MRP = Ceiling Price × Units × (1 + GST)`).

## 2. Core User Flows
1. **Camera / Upload Scan -> 2-Second Human Confirmation -> Deterministic Verification:**
   - Capture rear camera (`capture="environment"`) photo or upload an image of a medicine strip or pharmacy bill.
   - Gemini (`google-genai` SDK: `gemini-4-hydrogen` primary, `gemini-3.5-flash-lite` fallback; graceful offline/demo fallback if API key is absent) extracts structured JSON (`medicine_name`, `salt_composition`, `manufacturer`, `batch_number`, `expiry_date`, `mrp_printed`, `units`, `gst_percent`, `line_items`, and per-field confidence).
   - User reviews editable chips for glare-prone foil characters (`0/O`, `1/I`, `5/S`, `8/B`) in 2 seconds before submitting to the deterministic Python verification engine.
2. **Instant Medicine Search & Regulatory Bulletins:**
   - Type any medicine brand or salt name without a photo to immediately see **YES / NO** flagged batch status, affected batches, Grade 3–4 plain-English failure explanations, and curated 2026 CDSCO/NPPA regulatory bulletins with a 1-tap jump to verify your own batch number.
3. **Grade 3–4 Plain-English Reason + 1-Tap Listen + Lab Proof Drawer:**
   - Every lab failure (`Sterility`, `Dissolution`, `Assay`, `Particulate Matter`, `Spurious`) is pre-translated and database-cached in warm Grade 3–4 English (`$0` runtime LLM cost across all users), paired with Web Speech API audio narration and a collapsible **Official Lab & Gazette Proof** drawer.
   - Always clarifies that NSQ alerts are strictly **batch-specific** (other unaffected batches of the brand remain cleared unless listed) and carries an explicit regulatory-tool disclaimer (not medical advice).
4. **My Medicine Cabinet + Retroactive Alert Simulation + Return/Grievance PDF:**
   - Zero-login device-scoped SQLite watchlist saves home strips and automatically flags affected batches when new monthly CDSCO alerts are ingested (demo trigger included to simulate a fresh monthly alert drop).
   - 1-click printable Return & Consumer Grievance PDF generated cleanly by FastAPI with evidence snapshot, batch/MRP breakdown, and legal ceiling calculation.
5. **3 Instant Demo Presets:**
   - *Real Flagged NSQ Batch*, *Overcharged Pharmacy Bill*, and *Verified Safe Strip* directly accessible on load so evaluators can test the entire workflow in 5 seconds.

## 3. Data & API Contract (`FastAPI + SQLite`)
- `POST /api/extract` — Multimodal strip/bill extraction via `google-genai` Structured JSON (with deterministic fallback).
- `POST /api/verify` — Deterministic batch/salt/manufacturer + homoglyph normalization + expiry + NPPA ceiling calculation (`200 OK`).
- `GET /api/search?q=<term>` — Instant YES/NO medicine search across seeded 2026 NSQ & NPPA records.
- `GET /api/bulletins` — Latest curated CDSCO/NPPA bulletins with cached Grade 3–4 summaries and official lab notes.
- `GET /api/cabinet`, `POST /api/cabinet`, `DELETE /api/cabinet/{id}`, `POST /api/cabinet/simulate-recall` — Persistent watchlist & live retroactive recall re-check.
- `POST /api/report/pdf` — Generates a downloadable A4 return/grievance PDF report.
- `GET /api/health` — Readiness & database row counts (`200 OK`).

## 4. Language & Copy Rules (`humanizer`)
- Direct, warm, plain Indian-consumer English (INR `₹`, `10 tablets`, `Batch No.`, `Govt. Ceiling MRP`).
- Banned phrases: *"Elevate"*, *"Reimagined"*, *"Curated"*, *"Seamless"*, *"Next-Gen"*, *"Cutting-edge"*, em-dash padding, forced triads, and decorative emojis.
