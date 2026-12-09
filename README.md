<p align="center">
  <img src="branding/vaidrik-horizontal-1200.png" alt="Vaidrik logo banner" width="420" />
</p>

<h1 align="center">Vaidrik — Check Your Medicine Strip &amp; Fair Price</h1>

<p align="center">
  <strong>Check any Indian medicine strip in English or Hindi. Spot unsafe batches, see how a medicine affects your body, and check the legal maximum price before you pay.</strong>
</p>

<p align="center">
  <img src="docs/vaidrik-preview.png" alt="Vaidrik live verification interface" width="880" />
</p>

---

## Why Vaidrik Exists

Every month, Indian drug regulators publish lists of specific medicine batches that failed quality lab tests or are fake. The government also caps the maximum price chemists can charge for essential medicines. Most families have no quick way to check the small stamped **Batch No.** on a silver strip (where `0` vs `O` or `1` vs `I` look almost identical), understand how a tablet affects their stomach, liver, or kidneys, or know when they were overcharged.

**Vaidrik helps anyone check a medicine strip in seconds:**

1. **Unsafe Batch Check (CDSCO Notices):** Reads embossed batch numbers (handling glare lookalikes like `0/O`, `1/I/L`, `5/S`, `8/B`) and matches only that exact batch number against government lab alerts.
2. **Fair Price Check (Govt Max MRP):** Calculates the legal maximum price (`Govt Cap x Tablets + Tax`) so buyers immediately see if a shop charged extra money, with toll-free **Consumer Helpline 1915** guidance.
3. **Plain Body & Food Guide:** Explains stomach, liver, kidney, pregnancy, and food-timing advice in simple English and Hindi.
4. **My Home Box Watchlist:** Saves strips kept at home in the browser and re-checks them whenever new monthly safety alerts come out.
5. **Printable Return Proof PDF:** Downloads a clean one-page PDF sheet (`Vaidrik_<batch>.pdf`) with lab references, legal price math, and attached photo proof to show at the medical shop.

---

## Quick 30-Second Walkthrough

Try any of the three built-in sample strips directly on the main screen (in `EN` or `हिं`):

| Sample Strip | Batch No. | Price / Pack | What Vaidrik Shows |
| :--- | :--- | :--- | :--- |
| **Dolo-650** | `DLP2604A` | Rs. 33.76 (15 tabs) | **Unsafe Batch Alert:** Failed govt lab dissolution test, lab reference, batch-only scope warning, and return steps. |
| **Atorva 20** | `ZYD9941K` | Rs. 210.00 (15 tabs) | **Charged Extra:** Safe batch, but billed Rs. 72.07 above the Rs. 137.93 legal max price (incl. 12% GST) with downloadable refund proof PDF. |
| **Glycomet-500 SR** | `USV8120M` | Rs. 28.00 (15 tabs) | **Safe Strip:** No alert found. Save it to **My Home Box** and click **Simulate Monthly Recall** to test live recall alerts. |

Switch to **Unsafe List** anytime to search medicine names without a photo (`Telma`, `Dolo`) and browse recent safety notices.

---

## How It Works

```mermaid
flowchart LR
    U["User Browser (English / Hindi PWA)"] -->|"Photo or Strip Form"| FE["React 19 + Vite + Tailwind v4"]
    FE -->|"POST /api/extract"| EX["Photo Reader (Gemini or Offline Sample Assist)"]
    EX -->|"Editable Fields + Glare Chips"| FE
    FE -->|"POST /api/verify"| VF["Batch, Expiry & Govt Price Checker"]
    VF -->|"Lookup"| DB["SQLite (Safety Alerts, Max Prices, Notices, Home Box)"]
    VF -->|"Plain-Language Answer"| FE
    FE -->|"POST /api/report/pdf"| PDF["PyMuPDF Printable Evidence Sheet"]
```

---

## Tech Stack

- **Backend:** Python 3.12, FastAPI, Uvicorn, SQLite, `google-genai` SDK (`gemini-4-hydrogen` primary + `gemini-3.5-flash-lite` fallback + offline sample/manual assist when `GEMINI_API_KEY` is omitted), `PyMuPDF` (`pymupdf`), Pillow, Pydantic v2.
- **Frontend:** React 19, TypeScript, Vite 7, Tailwind CSS v4, Lucide icons, Framer Motion, self-hosted `Newsreader Variable` + `Plus Jakarta Sans Variable`, Web App Manifest + PWA icons.
- **Brand Assets (`branding/`):** Custom **Vaidrik** (`वैद्रिक`) Heritage Shield & Serif `V` emblem in SVG and PNG (`800x800` channel icon, `1200x360` banner, light/dark marks, `192`/`512` app icons).

---

## API Endpoints (`FastAPI`)

| Method & Path | Purpose |
| :--- | :--- |
| `GET /api/health` | Server readiness, database counts, and Gemini key status |
| `GET /api/demos` | Instant example strips (`Dolo-650`, `Atorva 20`, `Glycomet-500 SR`) |
| `POST /api/extract` | Reads strip or bill photos (`8 MB` cap) and highlights glare-prone characters |
| `POST /api/verify` | Matches batch numbers, fixes glare lookalikes, checks expiry, and checks legal max price |
| `GET /api/search?q=<term>` | Instant `YES` / `NO` unsafe-batch lookup by medicine or salt name |
| `GET /api/bulletins` | Recent CDSCO and price-cap notices written in plain language |
| `GET / POST / DELETE /api/cabinet` | Browser device-saved Home Box strip watchlist |
| `POST /api/cabinet/simulate-recall` | Simulates a new monthly notice drop and flags saved matches |
| `POST /api/report/pdf` | Downloads an A4 PDF (`Vaidrik_<batch>.pdf`) proof slip |

---

## Run Locally & Verify

```powershell
# 1. Install backend packages & build frontend SPA
pip install -r backend/requirements.txt
cd frontend; npm ci; npm run build; cd ..

# 2. Start full-stack server (API + built website)
uvicorn main:app --app-dir backend --host 127.0.0.1 --port 8008
```

Open `http://127.0.0.1:8008`. Copy `.env.example` to `.env` if you want live `GEMINI_API_KEY` camera photo reading; without a key, manual entry, built-in examples, and sample photos (`dolo`, `atorva`, `glycomet`) still work.

```powershell
# Run backend tests
python -m unittest discover -s backend/tests -v

# Check TypeScript & build frontend
cd frontend
npm run lint
npm run build
```

---

## Deployment

- **Single-URL Docker / Render ([Dockerfile](Dockerfile), [render.yaml](render.yaml)):** Builds `frontend/dist` and serves both `/api/*` and the website from FastAPI on `$PORT` under one link.
- **Split Vercel + Render ([frontend/vercel.json](frontend/vercel.json)):** Deploy `frontend/` to Vercel with `VITE_API_BASE_URL` pointing to your backend API URL.

## License

Released under the [MIT License](LICENSE).
