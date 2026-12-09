<p align="center">
  <img src="branding/vaidrik-horizontal-1200.png" alt="Vaidrik logo banner" width="420" />
</p>

<h1 align="center">Vaidrik — Indian Medicine Safety, Body Impact &amp; Fair-Price Verification</h1>

<p align="center">
  <strong>Zero-login bilingual (English / हिंदी) progressive web app helping Indian families verify embossed medicine strip batches against CDSCO safety notices, understand organ safety before dosing, and check pharmacy bills against NPPA statutory ceiling prices.</strong>
</p>

<p align="center">
  <img src="docs/vaidrik-preview.png" alt="Vaidrik live verification interface" width="880" />
</p>

---

## Why Vaidrik Exists

Every month, India's **Central Drugs Standard Control Organisation (CDSCO)** publishes batch-specific **Not-of-Standard-Quality (NSQ)** and spurious drug notices buried across technical PDF tables. Meanwhile, **NPPA Drug Price Control Orders (DPCO)** cap legal maximum prices for essential formulations—yet everyday buyers at pharmacy counters lack a fast way to spot a flagged batch number (often misread due to foil glare like `0/O`, `1/I/L`, `5/S`, `8/B`), understand what a failing lab test means for their body, or check whether they were overcharged.

**Vaidrik solves all three in under 10 seconds with zero login required:**

1. **CDSCO Batch Forensics & Homoglyph Glare Protection:** Normalizes embossed foil characters (`0/O`, `1/I/L`, `5/S`, `8/B`, `Z/2`) and matches strictly against seeded CDSCO batch notices while clearly reminding buyers that recalls apply **only to that exact batch number**.
2. **NPPA Fair-MRP Calculator & Refund Proof:** Computes `Legal Max MRP = Ceiling Price x Units x (1 + GST)` across DPCO scheduled formulations and highlights exact rupee overcharges for return claims or **National Consumer Helpline 1915**.
3. **Plain-Language Body & Organ Guide:** Explains liver, stomach, kidney, blood-pressure, pregnancy, and food-timing precautions in Grade 3–4 plain **English and हिंदी**.
4. **My Home Box Watchlist & Monthly Recall Re-Check:** Zero-login browser device storage (`localStorage` + SQLite) lets families save home strips and trigger retroactive safety checks when new monthly regulatory bulletins arrive.
5. **Printable A4 Grievance PDF (`PyMuPDF`):** Exports `Vaidrik_<batch>.pdf` with status verdict, CDSCO lab gazette citation, DPCO ceiling calculation, recommended steps, and attached photo evidence.

---

## Judge 30-Second Walkthrough (No Login Needed)

Try all three built-in strip examples directly on the home screen (or test manually in `EN` / `हिं`):

| Sample Preset | Batch No. | Price / Pack | What Vaidrik Shows |
| :--- | :--- | :--- | :--- |
| **Dolo-650** | `DLP2604A` | Rs. 33.76 (15 tabs) | **Flagged NSQ Batch** (Dissolution failure), CDSCO Kolkata lab gazette citation, batch-specific warning, and return steps. |
| **Atorva 20** | `ZYD9941K` | Rs. 210.00 (15 tabs) | **NPPA Statutory Overcharge** (Rs. 72.07 above legal max MRP of Rs. 137.93 incl. 12% GST) with clean batch status and PDF grievance sheet. |
| **Glycomet-500 SR** | `USV8120M` | Rs. 28.00 (15 tabs) | **No Alert Found** — safe strip that can be saved to **My Home Box** to test **Simulate Monthly Recall**. |

You can also switch to **Unsafe List** to search medicines directly without a photo (`Telma`, `Dolo`) and inspect curated CDSCO/NPPA bulletins.

---

## System Architecture

```mermaid
flowchart LR
    U["Buyer / Judge Browser (No Login PWA)"] -->|"Photo or Strip Form"| FE["React 19 + Vite + Tailwind v4"]
    FE -->|"POST /api/extract"| EX["Extractor (Gemini 4 / 3.5 Flash-Lite or Offline Assist)"]
    EX -->|"Editable Fields + Glare Chips"| FE
    FE -->|"POST /api/verify"| VF["Deterministic Verifier + Homoglyph Engine"]
    VF -->|"Batch & Price Lookup"| DB["SQLite (NSQ Alerts, NPPA Ceilings, Bulletins, Home Box)"]
    VF -->|"Structured Verdict"| FE
    FE -->|"POST /api/report/pdf"| PDF["PyMuPDF A4 Evidence Sheet Generator"]
```

---

## Tech Stack

- **Backend:** Python 3.12, FastAPI, Uvicorn, SQLite, `google-genai` SDK (`gemini-4-hydrogen` primary + `gemini-3.5-flash-lite` fallback + offline sample/manual assist when `GEMINI_API_KEY` is omitted), `PyMuPDF` (`pymupdf`), Pillow, Pydantic v2.
- **Frontend:** React 19, TypeScript, Vite 7, Tailwind CSS v4, Lucide icons, Framer Motion, self-hosted `Newsreader Variable` + `Plus Jakarta Sans Variable`, Web App Manifest + PWA icons.
- **Brand System (`branding/`):** Custom coined **Vaidrik** (`वैद्रिक`) identity with Heritage Shield & Serif `V` emblem in SVG and PNG (`800x800` channel avatar, `1200x360` lockup, dark/light icons, `192`/`512` PWA assets).

---

## API Reference (`FastAPI`)

| Method & Path | Purpose |
| :--- | :--- |
| `GET /api/health` | Service readiness, seeded row counts, and Gemini configuration status |
| `GET /api/demos` | Instant preset strip payloads (`Dolo-650`, `Atorva 20`, `Glycomet-500 SR`) |
| `POST /api/extract` | Multimodal photo/bill extraction (`8 MB` cap) with foil-glare confidence flags |
| `POST /api/verify` | Deterministic batch match, homoglyph normalization, expiry check, and NPPA math |
| `GET /api/search?q=<term>` | Instant `YES` / `NO` flagged-batch lookup by medicine or salt name |
| `GET /api/bulletins` | Curated CDSCO/NPPA safety notices with plain-language summaries |
| `GET / POST / DELETE /api/cabinet` | Zero-login device-scoped Home Medicine Box persistence |
| `POST /api/cabinet/simulate-recall` | Simulates a new monthly notice drop and flags matching saved strips |
| `POST /api/report/pdf` | Streams downloadable `Vaidrik_<batch>.pdf` A4 grievance evidence PDF |

---

## Local Setup & Verification

```powershell
# 1. Install backend dependencies & run full-stack server (API + built frontend SPA)
pip install -r backend/requirements.txt
cd frontend; npm ci; npm run build; cd ..
uvicorn main:app --app-dir backend --host 127.0.0.1 --port 8008
```

Open `http://127.0.0.1:8008` in your browser. Copy `.env.example` to `.env` if you want to enable `GEMINI_API_KEY` live photo extraction; without a key, manual entry, instant strip presets, and named sample images (`dolo`, `atorva`, `glycomet`) still work deterministically.

### Automated Tests & Type Checks

```powershell
# Backend deterministic logic, API endpoints & PyMuPDF text regression suite
python -m unittest discover -s backend/tests -v

# Frontend TypeScript check & Vite production bundle
cd frontend
npm run lint
npm run build
```

---

## Deployment

- **Single-URL Docker / Render Blueprint ([Dockerfile](Dockerfile), [render.yaml](render.yaml)):** Builds `frontend/dist` and serves both `/api/*` and SPA routes from FastAPI on `$PORT` with zero CORS configuration and zero login barriers.
- **Split Vercel + Render ([frontend/vercel.json](frontend/vercel.json)):** Deploy `frontend/` to Vercel with `VITE_API_BASE_URL` pointing to your backend API URL.

## License

Released under the [MIT License](LICENSE).
