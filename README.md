# Vaidrik — Indian Medicine Safety, Body Impact & Fair-MRP Verification

Bilingual (**English / हिंदी**) mobile-first progressive web app built for Indian families and pharmacy buyers to check embossed medicine strips and pharmacy bills in seconds:

1. **Batch Safety (CDSCO NSQ / Spurious Match):** Matches embossed batch numbers—including foil-glare lookalikes (`0/O`, `1/I/L`, `5/S`, `8/B`)—against Central Drugs Standard Control Organisation alerts, with Grade 3–4 plain-language explanations and explicit **batch-specific scope**.
2. **Statutory Fair Price (NPPA DPCO Ceiling):** Computes `Legal Max MRP = Ceiling Price × Units × (1 + GST)` to flag overcharging on scheduled formulations and produce evidence for **Consumer Helpline 1915**.
3. **Body Impact & Home Medicine Box:** Plain-language organ/stomach/food-timing safety guides and a persistent watchlist that re-checks saved strips against new monthly regulatory notices.
4. **Printable Grievance PDF (`PyMuPDF`):** Generates an A4 return and regulatory proof sheet (`Vaidrik_<batch>.pdf`) with lab references, ceiling-price math, and optional photo evidence.

## Tech Stack
- **Backend:** Python 3.12, FastAPI, SQLite, `google-genai` SDK (`gemini-4-hydrogen` primary + `gemini-3.5-flash-lite` fallback + offline sample/manual assist when `GEMINI_API_KEY` is unset), `PyMuPDF` (`pymupdf`), Pillow.
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide icons, Framer Motion, self-hosted `Newsreader Variable` and `Plus Jakarta Sans Variable`, PWA Web App Manifest + custom **Vaidrik** branding kit (`branding/`).

## Local Setup

```powershell
# 1. Backend dependencies & local API + SPA server (from repo root)
pip install -r backend/requirements.txt
uvicorn main:app --app-dir backend --host 127.0.0.1 --port 8008

# 2. Frontend dev server (optional hot reload, port 5173)
cd frontend
npm ci
npm run dev
```

Copy `.env.example` to `.env` if you want to enable Gemini photo extraction (`GEMINI_API_KEY`); without a key, Vaidrik still runs deterministically for manual entry, named test samples, and instant strip presets (`Dolo-650`, `Atorva 20`, `Glycomet-500 SR`).

## Verification

```powershell
# Backend unit & API tests
python -m unittest discover -s backend/tests -v

# Frontend TypeScript check & production build
cd frontend
npm run lint
npm run build
```

## Deployment
- **Single-container Cloud Run / Docker (`Dockerfile`):** Builds `frontend/dist` and serves both `/api/*` and SPA routes from FastAPI on `$PORT`.
- **Split Vercel + Render:** Deploy `frontend/` with `frontend/vercel.json` (set `VITE_API_BASE_URL` to your Render API URL) and deploy `backend/` using `render.yaml`.
