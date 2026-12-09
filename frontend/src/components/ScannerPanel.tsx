import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Camera, Loader2, Mic, ShieldCheck, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UI_COPY, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { DemoPreset, StripExtractionResult, VerifyRequest } from "@/types";

export interface ScannerPanelProps {
  lang: Lang;
  demos: DemoPreset[];
  form: VerifyRequest;
  extractionMeta: StripExtractionResult | null;
  evidenceDataUrl: string | null;
  extracting: boolean;
  verifying: boolean;
  onFormChange: (next: VerifyRequest) => void;
  onSelectDemo: (preset: DemoPreset) => void;
  onImageSelected: (file: File, previewDataUrl: string) => void;
  onRunVerify: () => void;
  onOpenVoice?: () => void;
}

const GLARE_SWAPS: Record<string, string> = {
  "0": "O",
  O: "0",
  "1": "I",
  I: "1",
  L: "1",
  "5": "S",
  S: "5",
  "8": "B",
  B: "8",
};

function makeCompactDataUrl(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const src = typeof reader.result === "string" ? reader.result : "";
      const img = new Image();
      img.onload = () => {
        const maxSide = 720;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () => resolve(src);
      img.src = src;
    };
    reader.onerror = () => resolve("");
    reader.readAsDataURL(file);
  });
}

const INPUT_CLASS =
  "min-h-11 w-full rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--bd-blue)] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[var(--bd-blue)]";

export function ScannerPanel({
  lang,
  demos,
  form,
  extractionMeta,
  evidenceDataUrl,
  extracting,
  verifying,
  onFormChange,
  onSelectDemo,
  onImageSelected,
  onRunVerify,
  onOpenVoice,
}: ScannerPanelProps) {
  const t = UI_COPY[lang];
  const cameraRef = useRef<HTMLInputElement | null>(null);
  const uploadRef = useRef<HTMLInputElement | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [showTax, setShowTax] = useState(false);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    const preview = await makeCompactDataUrl(file);
    onImageSelected(file, preview);
  }

  function swapCharAt(index: number) {
    const chars = form.batch_number.split("");
    const current = chars[index]?.toUpperCase();
    if (!current || !GLARE_SWAPS[current]) return;
    chars[index] = GLARE_SWAPS[current];
    onFormChange({ ...form, batch_number: chars.join("") });
  }

  function needsFieldReview(name: string): boolean {
    if (!extractionMeta?.fields) return false;
    return extractionMeta.fields.some((f) => f.field === name && f.needs_review);
  }

  const ambiguousPositions = form.batch_number
    .split("")
    .map((ch, idx) => ({ ch, idx, swap: GLARE_SWAPS[ch.toUpperCase()] }))
    .filter((entry) => Boolean(entry.swap));

  return (
    <section
      id="strip-form"
      aria-label="Medicine strip verification workbench"
      className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      {/* Photo Drop Box */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          void handleFile(e.dataTransfer.files?.[0]);
        }}
        className={cn(
          "relative overflow-hidden rounded border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)] px-4 py-4 transition-colors",
          dragOver && "border-[var(--bd-blue)] bg-[var(--bd-blue-tint)]"
        )}
      >
        {extracting && (
          <div
            aria-hidden="true"
            className="vaidrik-scan-beam pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-[#044ED7]/0 via-[#044ED7]/18 to-[#044ED7]/0"
          />
        )}
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          hidden
          tabIndex={-1}
          aria-hidden="true"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />
        <input
          ref={uploadRef}
          type="file"
          accept="image/*"
          hidden
          tabIndex={-1}
          aria-hidden="true"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-[var(--ink-primary)]">{t.dropTitle}</p>
            <p className="mt-0.5 text-xs text-[var(--ink-muted)]">{t.dropSub}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => cameraRef.current?.click()}
              disabled={extracting}
              size="sm"
              variant="primary"
            >
              {extracting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Camera className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {extracting ? t.readingPhoto : t.takePhoto}
            </Button>
            <Button
              variant="outline"
              onClick={() => uploadRef.current?.click()}
              disabled={extracting}
              size="sm"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              {t.pickGallery}
            </Button>
            {onOpenVoice && (
              <Button
                variant="outline"
                onClick={onOpenVoice}
                disabled={extracting}
                size="sm"
                aria-label={lang === "hi" ? "आवाज़ से जानकारी बोलें" : "Speak strip details using Voice Agent"}
              >
                <Mic className="h-3.5 w-3.5 text-[var(--bd-orange)]" aria-hidden="true" />
                {lang === "hi" ? "बोलें" : "Speak"}
              </Button>
            )}
          </div>
        </div>

        {evidenceDataUrl && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            className="mt-3 flex items-center gap-3 border-t border-[var(--border-hairline)] pt-3"
          >
            <img
              src={evidenceDataUrl}
              alt="Attached strip or shop bill photo"
              className="photo-clean h-14 w-20 shrink-0 rounded border border-[var(--border-hairline)] object-cover"
            />
            <div className="text-xs text-[var(--ink-secondary)]">
              <p className="font-semibold text-[var(--ink-primary)]">
                {lang === "hi" ? "फोटो सेव हो गई — नीचे विवरण देखें" : "Photo saved for your slip"}
              </p>
              <p>{lang === "hi" ? "जाँच से पहले नाम और बैच नंबर मिला लें।" : "Make sure the name and Batch No. below match your strip."}</p>
            </div>
          </motion.div>
        )}
      </div>

      {/* Strip Details Form */}
      <form
        className="mt-5 space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          onRunVerify();
        }}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
          <h2 className="font-display text-2xl font-normal text-[var(--ink-primary)]">
            {t.formTitle}
          </h2>
          <span className="text-xs font-medium text-[var(--ink-muted)]">{t.formRequiredHint}</span>
        </div>

        {/* Quiet 1-Tap Quick-Try Sample Strip Selector */}
        {demos.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-[var(--ink-muted)]">{t.quickSampleLabel}</span>
            {demos.map((demo) => (
              <button
                key={demo.id}
                type="button"
                onClick={() => onSelectDemo(demo)}
                className="pressable min-h-8 cursor-pointer rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--bd-navy)] hover:border-[var(--bd-blue)] hover:text-[var(--bd-blue)] focus-visible:outline-2 focus-visible:outline-[var(--bd-blue)]"
              >
                {demo.extraction.medicine_name}
              </button>
            ))}
          </div>
        )}

        {extractionMeta && extractionMeta.confidence_notes.length > 0 && (
          <div
            role="status"
            className="rounded-lg border border-[var(--status-caution-border)] bg-[var(--status-caution-bg)] px-3.5 py-2 text-xs text-[var(--ink-primary)]"
          >
            {extractionMeta.confidence_notes[0]}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 flex items-center justify-between gap-2 text-xs font-medium text-[var(--ink-secondary)]">
              <span>{t.fieldMedicine}</span>
              {needsFieldReview("medicine_name") && (
                <span className="text-[11px] font-semibold text-[var(--status-caution)]">
                  {lang === "hi" ? "कृपया भरें" : "Double-check"}
                </span>
              )}
            </span>
            <input
              type="text"
              required
              value={form.medicine_name}
              onChange={(e) => onFormChange({ ...form, medicine_name: e.target.value })}
              placeholder="e.g. Dolo-650"
              className={cn(INPUT_CLASS, needsFieldReview("medicine_name") && "border-[var(--status-caution)] bg-[var(--status-caution-bg)]/40")}
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-[var(--ink-secondary)]">
              {t.fieldIngredient}
            </span>
            <input
              type="text"
              value={form.salt_composition}
              onChange={(e) => onFormChange({ ...form, salt_composition: e.target.value })}
              placeholder="e.g. Paracetamol 650 mg"
              className={INPUT_CLASS}
            />
          </label>
        </div>

        <div>
          <label className="block">
            <span className="mb-1.5 flex items-center justify-between gap-2 text-xs font-medium text-[var(--ink-secondary)]">
              <span>{t.fieldBatch}</span>
              {needsFieldReview("batch_number") && (
                <span className="text-[11px] font-semibold text-[var(--status-caution)]">
                  {lang === "hi" ? "अक्षर मिलाएँ" : "Check characters"}
                </span>
              )}
            </span>
            <input
              type="text"
              required
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="characters"
              value={form.batch_number}
              onChange={(e) => onFormChange({ ...form, batch_number: e.target.value.toUpperCase() })}
              placeholder="e.g. DLP2604A"
              className={cn(
                INPUT_CLASS,
                "font-mono-code font-medium uppercase tracking-wider",
                needsFieldReview("batch_number") && "border-[var(--status-caution)] bg-[var(--status-caution-bg)]/40"
              )}
            />
          </label>

          {ambiguousPositions.length > 0 && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-[var(--ink-muted)]">{t.glareHint}</span>
              {ambiguousPositions.map(({ ch, idx, swap }) => (
                <button
                  key={`${idx}-${ch}`}
                  type="button"
                  onClick={() => swapCharAt(idx)}
                  title={`Replace ${ch} with ${swap}`}
                  className="pressable font-mono-code inline-flex min-h-8 items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--accent-primary)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
                >
                  <span>{ch}</span>
                  <ArrowRight className="h-3 w-3 text-[var(--status-caution)]" aria-hidden="true" />
                  <span>{swap}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-[var(--ink-secondary)]">
              {t.fieldExpiry}
            </span>
            <input
              type="text"
              value={form.expiry_date}
              onChange={(e) => onFormChange({ ...form, expiry_date: e.target.value })}
              placeholder="MM/YYYY"
              className={cn(INPUT_CLASS, "font-mono-code tabular-nums")}
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-[var(--ink-secondary)]">
              {t.fieldPrice}
            </span>
            <input
              type="number"
              step="0.01"
              min="0"
              value={form.mrp_printed ?? ""}
              onChange={(e) =>
                onFormChange({
                  ...form,
                  mrp_printed: e.target.value === "" ? null : Number(e.target.value),
                })
              }
              placeholder="e.g. 210"
              className={cn(INPUT_CLASS, "font-mono-code tabular-nums")}
            />
          </label>

          <div>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-[var(--ink-secondary)]">
                {t.fieldUnits}
              </span>
              <input
                type="number"
                min="1"
                max="500"
                value={form.units}
                onChange={(e) => onFormChange({ ...form, units: Math.max(1, Number(e.target.value) || 1) })}
                className={cn(INPUT_CLASS, "font-mono-code tabular-nums")}
              />
            </label>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {[10, 15, 1].map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => onFormChange({ ...form, units: cnt })}
                  className={cn(
                    "cursor-pointer rounded border px-2 py-0.5 text-[11px] font-medium transition-colors",
                    form.units === cnt
                      ? "border-[var(--bd-blue)] bg-[var(--bd-blue-tint)] text-[var(--bd-blue)]"
                      : "border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]"
                  )}
                >
                  {cnt === 1 ? (lang === "hi" ? "1 बोतल" : "1 bottle") : `${cnt} pills`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Progressive disclosure for GST % so average buyers aren't confused */}
        <div>
          <button
            type="button"
            onClick={() => setShowTax((v) => !v)}
            className="cursor-pointer text-xs font-medium text-[var(--ink-muted)] underline underline-offset-4 hover:text-[var(--ink-primary)]"
          >
            {showTax ? t.fieldTaxToggleHide : t.fieldTaxToggleShow}
          </button>

          {showTax && (
            <label className="mt-2 block max-w-[160px]">
              <span className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
                {t.fieldTaxLabel}
              </span>
              <input
                type="number"
                min="0"
                max="28"
                step="1"
                value={form.gst_percent}
                onChange={(e) => onFormChange({ ...form, gst_percent: Number(e.target.value) || 0 })}
                className={cn(INPUT_CLASS, "font-mono-code tabular-nums")}
              />
            </label>
          )}
        </div>

        <Button type="submit" variant="primary" size="lg" className="w-full" disabled={verifying}>
          {verifying ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          )}
          {verifying ? t.checkingNow : t.checkSafetyButton}
        </Button>
      </form>
    </section>
  );
}
