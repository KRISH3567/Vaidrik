import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  FileDown,
  IndianRupee,
  Loader2,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Volume2,
  VolumeX,
} from "lucide-react";
import { BodySafetyCard } from "@/components/BodySafetyCard";
import { LabProofDrawer, PriceForensicsCard } from "@/components/PriceForensicsCard";
import { Button } from "@/components/ui/button";
import { getBodyEffectProfile } from "@/lib/bodyEffects";
import { UI_COPY, type Lang } from "@/lib/i18n";
import { isSpeechSupported, speakBilingual, stopSpeech } from "@/lib/speech";
import { cn } from "@/lib/utils";
import { buildWhatsAppSummary } from "@/lib/verdictShare";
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
  const speechCancelRef = useRef<(() => void) | null>(null);
  const reduceMotion = useReducedMotion();

  function clearSpeechTimer() {
    speechCancelRef.current?.();
    speechCancelRef.current = null;
  }

  useEffect(() => {
    setProofOpen(false);
    setAudioNotice(null);
    setShareNotice(null);
    clearSpeechTimer();
    stopSpeech();
    setSpeaking(false);
  }, [verdict]);

  useEffect(() => {
    return () => {
      clearSpeechTimer();
      stopSpeech();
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
    if (!isSpeechSupported()) {
      setAudioNotice(
        lang === "hi" ? "इस फ़ोन पर आवाज़ उपलब्ध नहीं है।" : "Voice reading does not work on this browser."
      );
      return;
    }
    if (speaking) {
      clearSpeechTimer();
      stopSpeech();
      setSpeaking(false);
      return;
    }

    setAudioNotice(null);
    clearSpeechTimer();
    const spokenText =
      lang === "hi"
        ? `${form.medicine_name}. ${isBatchUnsafe ? "सावधान, यह बैच सुरक्षित नहीं है। यह गोली न खाएँ।" : isOverchargeOnly ? "बैच सुरक्षित है, लेकिन दुकानदार ने ज़्यादा पैसे लिए हैं।" : "इस बैच पर कोई सरकारी चेतावनी नहीं मिली।"} ${bodyEffect.helpsWithHi} ${bodyEffect.careWarningHi}`
        : `${verdict?.headline}. ${verdict?.plain_english_reason} ${bodyEffect.helpsWithEn} ${bodyEffect.careWarningEn}`;

    setSpeaking(true);
    speechCancelRef.current = speakBilingual(spokenText, lang, {
      rate: 0.94,
      startTimeoutMs: 650,
      onEnd: () => setSpeaking(false),
      onUnsupported: () =>
        setAudioNotice(
          lang === "hi" ? "इस ब्राउज़र में आवाज़ बंद है।" : "Voice reading does not work on this browser."
        ),
    });
  }

  function handleWhatsAppShare() {
    if (!verdict) return;
    const shareText = buildWhatsAppSummary(lang, form, verdict, isBatchUnsafe, isOverchargeOnly);
    const encoded = encodeURIComponent(shareText);
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(shareText).catch(() => undefined);
    }
    window.open(`https://wa.me/?text=${encoded}`, "_blank", "noopener,noreferrer");
    setShareNotice(t.copiedNotice);
  }

  const speechSupported = isSpeechSupported();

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
            <PriceForensicsCard lang={lang} priceForensics={verdict.price_forensics} />
          )}
        </div>

        <BodySafetyCard lang={lang} bodyEffect={bodyEffect} reduceMotion={reduceMotion} />

        {verdict.matched_alert && (
          <LabProofDrawer
            lang={lang}
            alert={verdict.matched_alert}
            open={proofOpen}
            reduceMotion={reduceMotion}
            onToggle={() => setProofOpen((v) => !v)}
          />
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
