<p align="center">
  <img src="branding/vaidrik-horizontal-1200.png" alt="Vaidrik logo banner" width="400" />
</p>

<h1 align="center">Vaidrik — Check Your Medicine Strip &amp; Fair Price</h1>

<p align="center">
  <strong>Check any Indian medicine strip in simple English or Hindi. Know if your exact batch is safe, how the pills affect your body, and the legal maximum price before you pay.</strong>
</p>

<p align="center">
  <a href="https://vaidrik.onrender.com"><strong>Open Live App on Render: https://vaidrik.onrender.com</strong></a>
</p>

<p align="center">
  <img src="docs/vaidrik-preview.png" alt="Vaidrik live verification interface" width="880" />
</p>

---

## Why We Created Vaidrik (The Main Cause)

In India, millions of families buy medicine strips every day from local medical shops without a simple way to check three everyday dangers:

1. **Unsafe or Fake Medicine Batches Stay Hidden:**
   Every month, Indian government drug labs test medicine samples and find specific batches that failed safety tests or are fake. Most people never see those long government PDF lists. Even worse, when people hear news about a medicine brand, they often panic about the whole brand—when **only one exact printed Batch No.** on the strip edge is unsafe.
2. **Families Quietly Pay Extra at the Counter:**
   The Indian government sets a strict legal maximum price (ceiling MRP) for hundreds of essential fever, heart, sugar, and blood-pressure tablets. Most buyers do not know the legal price per tablet, so shops sometimes overcharge by Rs. 30 to Rs. 100+ on a single strip or bill, and buyers have no simple proof slip to ask for a refund.
3. **Shiny Foil Letters Are Hard to Read &amp; Strips Give No Body Advice:**
   On silver tablet backs, letters like `0` vs `O` or `1` vs `I` blur under bright shop lights. And a tablet strip never explains in simple words how a medicine affects your stomach, liver, or kidneys, or whether you should take it after food.

**We created Vaidrik so any parent, student, or patient can check a medicine strip in 10 seconds—with simple words anyone can trust.**

---

## What Vaidrik Helps You Do

- **Ask with Voice (EN / हिंदी):** Tap **Ask Vaidrik** or **Speak** to ask in your own voice or Hinglish (for example: *"Check Dolo-650 batch DLP2604A 15 tablets Rs 33.76"* or *"Is paracetamol safe for my liver?"*). Vaidrik fills the details, runs safety checks, and reads the answer aloud.
- **Check If Your Batch Is Safe:** Take a photo, pick a photo, or type the medicine name and **Batch No.** stamped on the silver edge. Vaidrik checks common lookalike letters (`0` vs `O`, `1` vs `I`) and warns you only if your exact batch failed a government lab test.
- **Know How It Affects Your Body:** See clear stomach, liver, kidney, blood-pressure, pregnancy, and food-timing advice in **English** or **हिंदी**.
- **Check the Fair Govt Max Price:** Enter the pack price you paid and tablet count to see if the shop charged more than the government legal limit, with **Consumer Helpline 1915** guidance.
- **Save Your Home Medicine Box:** Save strips you keep at home so Vaidrik can check them again whenever new monthly safety notices come out.
- **Download a Proof Sheet (PDF):** Get a one-page PDF proof slip showing the batch check and legal price math to show at the medical shop if you need a replacement or refund.

---

## Quick 30-Second Examples You Can Try

Open the live website at **[https://vaidrik.onrender.com](https://vaidrik.onrender.com)** and click any of the three built-in sample medicines right on the page (works in both `EN` and `हिं`):

| Sample Medicine | Batch No. | Price Shown | What Vaidrik Tells You |
| :--- | :--- | :--- | :--- |
| **Dolo-650** | `DLP2604A` | Rs. 33.76 (15 tabs) | **Unsafe Batch:** This exact batch failed a govt lab check, with steps to return it safely. |
| **Atorva 20** | `ZYD9941K` | Rs. 210.00 (15 tabs) | **Overcharged:** The batch itself is safe, but the bill is **Rs. 72.07 above** the legal max price of Rs. 137.93, with a downloadable refund PDF. |
| **Glycomet-500 SR** | `USV8120M` | Rs. 28.00 (15 tabs) | **Safe Batch:** No alert found. You can save it to **My Home Box** and test a sample monthly recall alert. |

You can also open **Unsafe List** to search any medicine name (like `Telma` or `Dolo`) without uploading a photo and read recent safety notices in plain words.

---

## How Vaidrik Works (PromptWars X Architecture)

- **Chosen Challenge Vertical:** **From Chaos to Action: The Gemini Life Bridge** — turning messy, hard-to-read Indian blister strip photos, crumpled pharmacy bills, and natural bilingual (`English` / `Hindi` / `Hinglish`) voice queries into immediate, verified, life-saving health and refund actions.
- **Two-Stage Approach & Logic (AI Extraction + Deterministic Verification):**
  1. **Messy Input Understanding (Gemini Multimodal):** Gemini reads blister strip images (`POST /api/extract`), recorded voice clips (`POST /api/voice-audio`), and natural language transcripts (`POST /api/voice-assist`) into strict structured JSON schemas (`medicine_name`, `batch_number`, `expiry_date`, `mrp_printed`, `units`, `intent`, `category_hint`).
  2. **Zero-Hallucination Safety & Price Checks (Deterministic Python Engine):** AI never invents a safety or pricing verdict. All batch matching, foil homoglyph ambiguity checks (`0/O`, `1/I`, `5/S`, `8/B`), expiry validation, and **NPPA DPCO ceiling math + 12% GST** run deterministically against local government CDSCO / NPPA SQLite tables before any alert, spoken reply, or refund PDF is shown.
- **Assumptions Made:**
  - When a blister foil prints `"INCL. OF ALL TAXES"` without an itemized GST percentage, NPPA ceiling comparison defaults to `12%` statutory retail GST unless the user enters another percentage.
  - Government NSQ (Not of Standard Quality) batch recalls apply strictly to the exact printed **Batch No.**, not every strip of that medicine brand.
  - Medical office alerts, organ safety cards, and NPPA ceilings are informational verification aids and explicitly advise consulting a doctor or registered pharmacist before stopping prescribed medicines.
  - Built-in offline sample/parser fallbacks activate automatically when no `GEMINI_API_KEY` or browser microphone hardware is available, so every flow stays testable with zero login.

```mermaid
flowchart LR
    A["Photo, Voice Clip, or Strip Text"] --> B["Gemini Structured Parse + Glare Fix (0/O, 1/I)"]
    B --> C["Deterministic CDSCO Batch + Expiry + NPPA Price Check"]
    C --> D["Plain Answer (EN / HI) + Spoken Voice + Home Box + Refund PDF"]
```

- **Simple Design:** Large readable numbers, English &amp; Hindi switch at the top, works even without an AI key using manual entry and built-in examples, and saves Home Box strips directly in your browser.

---

## For Developers: Tech Stack, Local Run &amp; Tests

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide icons, Framer Motion
- **Backend:** Python 3.12, FastAPI, SQLite, `PyMuPDF` (`pymupdf` for PDF proof sheets), Pillow, `google-genai` (`gemini-4-hydrogen` primary + `gemini-3.5-flash-lite` fallback for camera photo reading, plus offline sample/manual assist)
- **Brand Kit:** [branding/](branding/) holds the **Vaidrik** Heritage Shield SVGs and PNG channel icons (`800x800`, `1200x360`, app icons).

### Run on Your Computer

```powershell
# 1. Install Python dependencies and build the website
pip install -r backend/requirements.txt
cd frontend; npm ci; npm run build; cd ..

# 2. Start the app on http://127.0.0.1:8008
uvicorn main:app --app-dir backend --host 127.0.0.1 --port 8008
```

Copy `.env.example` to `.env` if you want live `GEMINI_API_KEY` photo scanning; without it, manual entry, built-in presets, and named sample photos (`dolo`, `atorva`, `glycomet`) work out of the box.

### Run Automated Tests

```powershell
python -m unittest discover -s backend/tests -v
cd frontend; npm test; npm run lint; npm run build
```

### Architecture Overview (Modular SOLID Layout)

- **Backend:** Split into `ports.py` (`Protocol` abstractions), `extractor.py` (`GeminiExtractor`), `fallback_parsers.py`, `verifier.py` + `nppa_forensics.py`, `security.py` (magic-byte file verification, chunked upload bounds, sliding-window rate limiter, security headers), `routes_verification.py`, and `routes_cabinet.py` (`APIRouter` + FastAPI `Depends` injection).
- **Frontend:** Split into workspace hook (`hooks/useVaidrikWorkspace.ts`), voice capture hook (`hooks/useVoiceCapture.ts`), shared utilities (`lib/speech.ts`, `lib/imagePrep.ts`, `lib/verdictShare.ts`), focused UI modules (`SiteHeader`, `HeroBanner`, `ScannerPanel`, `StripPhotoDropbox`, `VerdictReport`, `PriceForensicsCard`, `BodySafetyCard`, `VoiceAssistant`, `VoiceReplyCard`), and Vitest unit tests (`lib/__tests__/vaidrik.test.ts`).

### API Endpoints

- `GET /api/health` — Server status and database record counts
- `GET /api/demos` — Sample strip presets (`Dolo-650`, `Atorva 20`, `Glycomet-500 SR`)
- `POST /api/extract` — Reads medicine strip / bill photos (`8 MB` limit)
- `POST /api/voice-assist` — Parses spoken/typed EN/HI/Hinglish transcripts and runs batch or body safety routing
- `POST /api/voice-audio` — Accepts recorded audio clips (`webm`/`m4a`/`ogg`/`mp3`/`wav`) for Gemini multimodal transcription and verification
- `POST /api/verify` — Checks batch alerts, lookalike foil characters, expiry date, and legal max price
- `GET /api/search?q=<term>` — Quick `YES` / `NO` unsafe-batch lookup by medicine name
- `GET /api/bulletins` — Latest plain-language safety and price-cap notices
- `GET / POST / DELETE /api/cabinet` — Saves and manages **My Home Box** strips
- `POST /api/cabinet/simulate-recall` — Tests how saved strips get flagged when new monthly alerts drop
- `POST /api/report/pdf` — Generates `Vaidrik_<batch>.pdf` A4 return/refund proof sheet

## Hosting &amp; License

Includes [Dockerfile](Dockerfile), [render.yaml](render.yaml), and [frontend/vercel.json](frontend/vercel.json) so both the website and backend API can run together under one web link. Released under the [MIT License](LICENSE).
