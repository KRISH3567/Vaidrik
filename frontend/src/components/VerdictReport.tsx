import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  ChevronDown,
  Clock,
  FileDown,
  IndianRupee,
  Loader2,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getBodyEffectProfile, type AdviceTone } from "@/lib/bodyEffects";
import { UI_COPY, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { VerifyRequest, VerifyResponse } from "@/types";

export interface VerdictReportProps {
  lang: Lang;
  verdict: VerifyResponse | null;
  form: VerifyRequest;
  savingCabinet: boolean;
  savedToCabinet: boolean;
  downloadingPdf: boolean;
  onSaveToCabinet: () => void;
  onDownloadPdf: () => void;
}

function toneBadgeClass(tone: AdviceTone): string {
  if (tone === "unsafe") {
    return "border-[var(--status-flagged-border)] bg-[var(--status-flagged-bg)] text-[var(--status-flagged)]";
  }
  if (tone === "caution") {
    return "border-[var(--status-caution-border)] bg-[var(--status-caution-bg)] text-[var(--status-caution)]";
  }
  return "border-[var(--status-safe-border)] bg-[var(--status-safe-bg)] text-[var(--status-safe)]";
}

export function VerdictReport({
  lang,
  verdict,
  form,
  savingCabinet,
  savedToCabinet,
  downloadingPdf,
  onSaveToCabinet,
  onDownloadPdf,
}: VerdictReportProps) {
  const t = UI_COPY[lang];
  const [proofOpen, setProofOpen] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);
  const [shareNotice, setShareNotice] = useState<string | null>(null);
  const speechTimerRef = useRef<number | null>(null);
  const reduceMotion = useReducedMotion();

  function clearSpeechTimer() {
    if (speechTimerRef.current !== null) {
      window.clearTimeout(speechTimerRef.current);
      speechTimerRef.current = null;
    }
  }

  useEffect(() => {
    setProofOpen(false);
    setAudioNotice(null);
    setShareNotice(null);
    clearSpeechTimer();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
    }
  }, [verdict]);

  useEffect(() => {
    return () => {
      clearSpeechTimer();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  if (!verdict) return null;

  const isBatchUnsafe = verdict.matched_alert !== null && verdict.match_type === "exact";
  const isOverchargeOnly =
    verdict.status === "Flagged Batch / Overcharge" &&
    !isBatchUnsafe &&
    Boolean(verdict.price_forensics?.overcharge_detected);
  const bodyEffect = getBodyEffectProfile(form.medicine_name, form.salt_composition, verdict.status);

  function toggleListen() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setAudioNotice(
        lang === "hi" ? "इस फ़ोन पर आवाज़ उपलब्ध नहीं है।" : "Voice reading does not work on this browser."
      );
      return;
    }
    if (speaking) {
      clearSpeechTimer();
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    setAudioNotice(null);
    clearSpeechTimer();
    window.speechSynthesis.cancel();

    let started = false;
    const spokenText =
      lang === "hi"
        ? `${form.medicine_name}. ${isBatchUnsafe ? "सावधान, यह बैच सुरक्षित नहीं है। यह गोली न खाएँ।" : isOverchargeOnly ? "बैच सुरक्षित है, लेकिन दुकानदार ने ज़्यादा पैसे लिए हैं।" : "इस बैच पर कोई सरकारी चेतावनी नहीं मिली।"} ${bodyEffect.helpsWithHi} ${bodyEffect.careWarningHi}`
        : `${verdict?.headline}. ${verdict?.plain_english_reason} ${bodyEffect.helpsWithEn} ${bodyEffect.careWarningEn}`;

    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = lang === "hi" ? "hi-IN" : "en-IN";
    utterance.rate = 0.94;
    utterance.onstart = () => {
      started = true;
      clearSpeechTimer();
    };
    utterance.onend = () => {
      clearSpeechTimer();
      setSpeaking(false);
      if (!started) {
        setAudioNotice(
          lang === "hi" ? "इस ब्राउज़र में आवाज़ बंद है।" : "Voice reading does not work on this browser."
        );
      }
    };
    utterance.onerror = () => {
      clearSpeechTimer();
      setSpeaking(false);
      setAudioNotice(
        lang === "hi" ? "इस ब्राउज़र में आवाज़ बंद है।" : "Voice reading does not work on this browser."
      );
    };

    setSpeaking(true);
    window.speechSynthesis.speak(utterance);

    speechTimerRef.current = window.setTimeout(() => {
      if (!started && !window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
        setSpeaking(false);
        setAudioNotice(
          lang === "hi" ? "इस ब्राउज़र में आवाज़ बंद है।" : "Voice reading does not work on this browser."
        );
      }
    }, 650);
  }

  function handleWhatsAppShare() {
    const lineStatus = isBatchUnsafe
      ? lang === "hi"
        ? `सावधान! ${form.medicine_name} (बैच ${form.batch_number}) सरकारी जाँच में खराब निकला है — इसे न खाएँ।`
        : `WARNING: Do not take ${form.medicine_name} (Batch ${form.batch_number}). It failed govt safety tests.`
      : isOverchargeOnly && verdict?.price_forensics?.overcharge_amount
      ? lang === "hi"
        ? `${form.medicine_name} (बैच ${form.batch_number}): बैच सुरक्षित है, लेकिन तय सरकारी दाम से ₹${verdict.price_forensics.overcharge_amount.toFixed(2)} ज़्यादा लिया गया। हेल्पलाइन: 1915`
        : `${form.medicine_name} (Batch ${form.batch_number}): Batch is safe, but billed ₹${verdict.price_forensics.overcharge_amount.toFixed(2)} above govt price cap. Consumer Helpline: 1915.`
      : lang === "hi"
      ? `${form.medicine_name} (बैच ${form.batch_number}): 2026 सरकारी सूची में कोई चेतावनी नहीं मिली। (${bodyEffect.foodTimingHi})`
      : `${form.medicine_name} (Batch ${form.batch_number}): No safety warning found on 2026 govt list. (${bodyEffect.foodTimingEn})`;

    const encoded = encodeURIComponent(lineStatus);
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(lineStatus).catch(() => undefined);
    }
    window.open(`https://wa.me/?text=${encoded}`, "_blank", "noopener,noreferrer");
    setShareNotice(t.copiedNotice);
  }

  const speechSupported = typeof window !== "undefined" && "speechSynthesis" in window;

  const statusTone = isBatchUnsafe
    ? {
        cardBorder: "border-[var(--status-flagged-border)]",
        badge: "bg-[var(--status-flagged-bg)] text-[var(--status-flagged)] border-[var(--status-flagged-border)]",
        badgeText: lang === "hi" ? "असुरक्षित — न खाएँ" : "UNSAFE — Do Not Take",
        icon: <ShieldAlert className="h-5 w-5 text-[var(--status-flagged)]" aria-hidden="true" />,
        headlineColor: "text-[var(--status-flagged)]",
      }
    : isOverchargeOnly
    ? {
        cardBorder: "border-[var(--status-caution-border)]",
        badge: "bg-[var(--status-caution-bg)] text-[var(--status-caution)] border-[var(--status-caution-border)]",
        badgeText: lang === "hi" ? "सुरक्षित बैच — ज़्यादा दाम" : "Safe Batch — Overcharged",
        icon: <IndianRupee className="h-5 w-5 text-[var(--status-caution)]" aria-hidden="true" />,
        headlineColor: "text-[var(--status-caution)]",
      }
    : verdict.status === "Check Needed"
    ? {
        cardBorder: "border-[var(--status-caution-border)]",
        badge: "bg-[var(--status-caution-bg)] text-[var(--status-caution)] border-[var(--status-caution-border)]",
        badgeText: lang === "hi" ? "दोबारा जाँच जरूरी" : "Double-Check Needed",
        icon: <AlertTriangle className="h-5 w-5 text-[var(--status-caution)]" aria-hidden="true" />,
        headlineColor: "text-[var(--status-caution)]",
      }
    : {
        cardBorder: "border-[var(--status-safe-border)]",
        badge: "bg-[var(--status-safe-bg)] text-[var(--status-safe)] border-[var(--status-safe-border)]",
        badgeText: lang === "hi" ? "सुरक्षित और सही" : "Safe on Current List",
        icon: <ShieldCheck className="h-5 w-5 text-[var(--status-safe)]" aria-hidden="true" />,
        headlineColor: "text-[var(--status-safe)]",
      };

  const safetyItems = [
    bodyEffect.safetyAdvice.alcohol,
    bodyEffect.safetyAdvice.pregnancy,
    bodyEffect.safetyAdvice.liver,
    bodyEffect.safetyAdvice.kidney,
  ];

  const ceilingPerTablet = verdict.price_forensics?.ceiling_per_unit
    ? verdict.price_forensics.ceiling_per_unit * (1 + (verdict.price_forensics.gst_percent || 0) / 100)
    : null;
  const paidPerTablet =
    verdict.price_forensics?.mrp_printed != null && (verdict.price_forensics.units_evaluated || 0) > 0
      ? verdict.price_forensics.mrp_printed / verdict.price_forensics.units_evaluated
      : null;

  return (
    <AnimatePresence mode="wait">
      <motion.section
        key={`${verdict.status}-${form.batch_number}-${lang}`}
        initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        aria-live="polite"
        className={cn(
          "rounded-lg border bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6",
          statusTone.cardBorder
        )}
      >
        {/* Verdict Header */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 shrink-0">{statusTone.icon}</div>
            <div>
              <span
                className={cn(
                  "inline-block rounded-md border px-2 py-0.5 text-xs font-semibold",
                  statusTone.badge
                )}
              >
                {statusTone.badgeText}
              </span>
              <h2
                className={cn(
                  "font-display mt-1.5 text-2xl font-normal leading-snug text-balance sm:text-[1.75rem]",
                  statusTone.headlineColor
                )}
              >
                {verdict.headline}
              </h2>
            </div>
          </div>
          <span className="font-mono-code tabular-nums rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)]">
            {lang === "hi" ? `बैच ${form.batch_number}` : `Batch ${form.batch_number}`}
          </span>
        </div>

        {/* Plain Explanation + Audio */}
        <div className="border-b border-[var(--border-hairline)] py-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-[var(--ink-secondary)]">
              {lang === "hi" ? "इसका क्या मतलब है" : "What this means"}
            </h3>
            {speechSupported && (
              <Button variant="outline" size="sm" onClick={toggleListen} aria-pressed={speaking}>
                {speaking ? (
                  <VolumeX className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{speaking ? t.stopAudio : t.listen}</span>
                {speaking && (
                  <span className="vaidrik-eq text-[var(--bd-blue)]" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </span>
                )}
              </Button>
            )}
          </div>
          <p className="mt-2 max-w-[68ch] text-base leading-relaxed text-[var(--ink-primary)] text-pretty">
            {verdict.plain_english_reason}
          </p>
          {audioNotice && (
            <p role="status" className="mt-2 text-xs font-medium text-[var(--status-caution)]">
              {audioNotice}
            </p>
          )}
          <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
            {verdict.batch_scope_notice}
            {verdict.other_flagged_batches.length > 0 && (
              <>
                {" "}
                {lang === "hi" ? "इस नाम के अन्य खराब बैच: " : "Other unsafe batches of this brand: "}
                <span className="font-mono-code font-medium text-[var(--ink-primary)]">
                  {verdict.other_flagged_batches.join(", ")}
                </span>
                .
              </>
            )}
          </p>
        </div>

        {/* Expiry & Per-Tablet Fair Price Check */}
        <div className="divide-y divide-[var(--border-hairline)]">
          <div className="flex flex-wrap items-baseline justify-between gap-2 py-3 text-sm">
            <span className="font-medium text-[var(--ink-secondary)]">
              {lang === "hi" ? "अंतिम तिथि जाँच" : "Expiry check"}
            </span>
            <span className="tabular-nums font-medium text-[var(--ink-primary)]">
              {verdict.expiry_message}
            </span>
          </div>

          {verdict.price_forensics && (
            <div className="py-3 text-sm">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-medium text-[var(--ink-secondary)]">
                  {lang === "hi" ? "सरकारी सही दाम जाँच" : "Govt fair price check"}
                </span>
                {!verdict.price_forensics.nppa_matched ||
                verdict.price_forensics.legal_max_mrp === null ? (
                  <span className="text-[var(--ink-secondary)]">
                    {lang === "hi"
                      ? "इस दवा का तय सरकारी दाम सूची में नहीं"
                      : "No fixed govt price set for this medicine"}
                  </span>
                ) : (
                  <span className="text-xs text-[var(--ink-muted)]">
                    {verdict.price_forensics.units_evaluated} {lang === "hi" ? "गोली + टैक्स" : `units + ${verdict.price_forensics.gst_percent}% tax`}
                  </span>
                )}
              </div>

              {verdict.price_forensics.nppa_matched &&
                verdict.price_forensics.legal_max_mrp !== null && (
                  <dl className="mt-2 divide-y divide-[var(--border-hairline)] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/55 px-3">
                    <div className="flex items-baseline justify-between gap-3 py-2">
                      <dt className="text-[var(--ink-secondary)]">
                        {lang === "hi" ? "सरकारी अधिकतम दाम (पूरा पैक)" : "Max govt price (pack)"}
                      </dt>
                      <dd className="font-mono-code tabular-nums font-semibold text-[var(--ink-primary)]">
                        ₹{verdict.price_forensics.legal_max_mrp.toFixed(2)}
                        {ceilingPerTablet !== null && (
                          <span className="ml-2 text-xs font-normal text-[var(--ink-muted)]">
                            (₹{ceilingPerTablet.toFixed(2)}/{lang === "hi" ? "गोली" : "pill"})
                          </span>
                        )}
                      </dd>
                    </div>
                    {verdict.price_forensics.mrp_printed !== null && (
                      <div className="flex items-baseline justify-between gap-3 py-2">
                        <dt className="text-[var(--ink-secondary)]">
                          {lang === "hi" ? "आपने दिया / छपा दाम" : "Printed MRP / Paid"}
                        </dt>
                        <dd
                          className={cn(
                            "font-mono-code tabular-nums font-semibold",
                            verdict.price_forensics.overcharge_detected
                              ? "text-[var(--status-flagged)]"
                              : "text-[var(--status-safe)]"
                          )}
                        >
                          ₹{verdict.price_forensics.mrp_printed.toFixed(2)}
                          {paidPerTablet !== null && (
                            <span className="ml-1.5 text-xs font-normal text-[var(--ink-muted)]">
                              (₹{paidPerTablet.toFixed(2)}/{lang === "hi" ? "गोली" : "pill"})
                            </span>
                          )}
                          {verdict.price_forensics.overcharge_detected &&
                          verdict.price_forensics.overcharge_amount !== null
                            ? ` (+₹${verdict.price_forensics.overcharge_amount.toFixed(2)} extra)`
                            : lang === "hi"
                            ? " (सही दाम)"
                            : " (Fair price)"}
                        </dd>
                      </div>
                    )}
                  </dl>
                )}
            </div>
          )}
        </div>

        {/* Tata 1mg + NHS Hybrid Body & Organ Safety Card */}
        <section
          aria-label="How this medicine affects your body"
          className="mt-4 space-y-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--bd-navy)]">
              <Activity className="h-4 w-4 text-[var(--bd-blue)]" aria-hidden="true" />
              <span>
                {lang === "hi"
                  ? `शरीर पर असर — ${bodyEffect.groupTitleHi}`
                  : `How this affects your body — ${bodyEffect.groupTitleEn}`}
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded bg-white px-2.5 py-1 text-xs font-medium text-[var(--bd-navy)] border border-[var(--border-hairline)]">
              <Clock className="h-3.5 w-3.5 text-[var(--bd-blue)]" aria-hidden="true" />
              {lang === "hi" ? bodyEffect.foodTimingHi : bodyEffect.foodTimingEn}
            </span>
          </div>

          <dl className="grid grid-cols-1 gap-2.5 text-xs leading-relaxed text-[var(--ink-secondary)] sm:grid-cols-2">
            <div>
              <dt className="font-semibold text-[var(--ink-primary)]">
                {lang === "hi" ? "क्या काम करती है" : "What it helps"}
              </dt>
              <dd>{lang === "hi" ? bodyEffect.helpsWithHi : bodyEffect.helpsWithEn}</dd>
            </div>
            <div>
              <dt className="font-semibold text-[var(--ink-primary)]">
                {lang === "hi" ? "आम असर और सावधानी" : "Body effects & care"}
              </dt>
              <dd>{lang === "hi" ? bodyEffect.bodyEffectsHi : bodyEffect.bodyEffectsEn}</dd>
            </div>
          </dl>

          <div className="grid grid-cols-1 gap-2 border-t border-[var(--border-hairline)] pt-3 sm:grid-cols-2">
            {safetyItems.map((item, idx) => (
              <motion.div
                key={item.topicEn}
                initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: idx * 0.04, ease: [0.23, 1, 0.32, 1] }}
                className="rounded bg-white p-2.5 border border-[var(--border-hairline)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--bd-navy)]">
                    {lang === "hi" ? item.topicHi : item.topicEn}
                  </span>
                  <span className={cn("rounded border px-2 py-0.5 text-[11px] font-semibold", toneBadgeClass(item.tone))}>
                    {lang === "hi" ? item.badgeHi : item.badgeEn}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-snug text-[var(--ink-secondary)]">
                  {lang === "hi" ? item.noteHi : item.noteEn}
                </p>
              </motion.div>
            ))}
          </div>

          <div className="rounded border border-[var(--status-flagged-border)] bg-[var(--status-flagged-bg)] px-3.5 py-2.5 text-xs">
            <p className="font-semibold text-[var(--status-flagged)]">
              {lang === "hi" ? "दवा रोककर तुरंत डॉक्टर को दिखाएँ अगर:" : "Stop & see a doctor right away if:"}
            </p>
            <p className="mt-0.5 text-[var(--ink-primary)]">
              {lang === "hi" ? bodyEffect.urgentHelpHi : bodyEffect.urgentHelpEn}
            </p>
          </div>
        </section>

        {/* Official Lab Report Drawer */}
        {verdict.matched_alert && (
          <div className="mt-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/50">
            <button
              type="button"
              onClick={() => setProofOpen((v) => !v)}
              aria-expanded={proofOpen}
              className="flex min-h-11 w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-sm font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-subtle)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
            >
              <span>
                {lang === "hi"
                  ? `सरकारी लैब जाँच प्रमाण (${verdict.matched_alert.alert_id})`
                  : `Official Govt Lab Report (${verdict.matched_alert.alert_id})`}
              </span>
              <ChevronDown
                className={cn("h-4 w-4 text-[var(--ink-muted)] transition-transform", proofOpen && "rotate-180")}
                aria-hidden="true"
              />
            </button>
            <AnimatePresence initial={false}>
              {proofOpen && (
                <motion.div
                  initial={reduceMotion ? false : { opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                  transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                  className="overflow-hidden"
                >
                  <div className="space-y-1.5 border-t border-[var(--border-hairline)] px-3.5 py-3 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    <p>
                      <strong className="text-[var(--ink-primary)]">Testing Lab:</strong>{" "}
                      {verdict.matched_alert.lab_name}
                    </p>
                    <p>
                      <strong className="text-[var(--ink-primary)]">Govt Safety List:</strong>{" "}
                      {verdict.matched_alert.cdsco_list_month}
                    </p>
                    <p>
                      <strong className="text-[var(--ink-primary)]">Govt Order Ref:</strong>{" "}
                      <span className="font-mono-code text-[var(--ink-primary)]">
                        {verdict.matched_alert.gazette_ref}
                      </span>
                    </p>
                    <p>
                      <strong className="text-[var(--ink-primary)]">Lab Finding:</strong>{" "}
                      {verdict.matched_alert.technical_reason}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Next Steps + Save / PDF / WhatsApp Share */}
        {verdict.next_steps.length > 0 && (
          <div className="mt-4 divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)]">
            {verdict.next_steps.map((step) => (
              <div
                key={step}
                className="flex items-start gap-2.5 py-2.5 text-sm text-[var(--ink-secondary)]"
              >
                <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
                <span>{step}</span>
              </div>
            ))}
          </div>
        )}

        <div className="mt-5 flex flex-wrap gap-2.5">
          <Button
            variant={savedToCabinet ? "secondary" : "primary"}
            onClick={onSaveToCabinet}
            disabled={savingCabinet || savedToCabinet}
          >
            {savedToCabinet ? (
              <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
            ) : (
              <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
            )}
            {savedToCabinet ? t.savedInHomeBox : savingCabinet ? t.savingText : t.saveToHomeBox}
          </Button>
          <Button variant="outline" onClick={handleWhatsAppShare}>
            <Share2 className="h-4 w-4 text-[var(--status-safe)]" aria-hidden="true" />
            {t.shareWhatsApp}
          </Button>
          <Button variant="outline" onClick={onDownloadPdf} disabled={downloadingPdf}>
            {downloadingPdf ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <FileDown className="h-4 w-4" aria-hidden="true" />
            )}
            {isBatchUnsafe || isOverchargeOnly ? t.downloadChemistProof : t.downloadSafeSlip}
          </Button>
        </div>

        {shareNotice && (
          <p role="status" className="mt-2.5 text-xs font-medium text-[var(--status-safe)]">
            {shareNotice}
          </p>
        )}
      </motion.section>
    </AnimatePresence>
  );
}
