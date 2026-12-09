import type { AdviceTone, BodyEffectProfile } from "@/lib/bodyEffects";
import type { Lang } from "@/lib/i18n";
import type { VerifyRequest, VerifyResponse } from "@/types";

export function buildSpokenVerdictSummary(
  lang: Lang,
  form: VerifyRequest,
  verdict: VerifyResponse,
  bodyEffect: BodyEffectProfile,
  isBatchUnsafe: boolean,
  isOverchargeOnly: boolean
): string {
  if (lang === "hi") {
    const statusLine = isBatchUnsafe
      ? "सावधान, यह बैच सुरक्षित नहीं है। यह गोली न खाएँ।"
      : isOverchargeOnly
        ? "बैच सुरक्षित है, लेकिन दुकानदार ने ज़्यादा पैसे लिए हैं।"
        : "इस बैच पर कोई सरकारी चेतावनी नहीं मिली।";
    return `${form.medicine_name}. ${statusLine} ${bodyEffect.helpsWithHi} ${bodyEffect.careWarningHi}`;
  }
  return `${verdict.headline}. ${verdict.plain_english_reason} ${bodyEffect.helpsWithEn} ${bodyEffect.careWarningEn}`;
}

export function toneBadgeClass(tone: AdviceTone): string {
  if (tone === "unsafe") {
    return "border-[var(--status-flagged-border)] bg-[var(--status-flagged-bg)] text-[var(--status-flagged)]";
  }
  if (tone === "caution") {
    return "border-[var(--status-caution-border)] bg-[var(--status-caution-bg)] text-[var(--status-caution)]";
  }
  return "border-[var(--status-safe-border)] bg-[var(--status-safe-bg)] text-[var(--status-safe)]";
}

export function buildWhatsAppSummary(
  lang: Lang,
  form: VerifyRequest,
  verdict: VerifyResponse,
  isBatchUnsafe: boolean,
  isOverchargeOnly: boolean,
  shareUrl: string = typeof window !== "undefined" ? window.location.href : "https://vaidrik.onrender.com"
): string {
  const lineStatus = isBatchUnsafe
    ? lang === "hi"
      ? `सावधान! ${form.medicine_name} (बैच ${form.batch_number}) सरकारी जाँच में खराब निकला है — इसे न खाएँ।`
      : `WARNING: Do not take ${form.medicine_name} (Batch ${form.batch_number}). It failed govt safety tests.`
    : isOverchargeOnly && verdict.price_forensics?.overcharge_amount
      ? lang === "hi"
        ? `${form.medicine_name} (बैच ${form.batch_number}): बैच सुरक्षित है, लेकिन तय सरकारी दाम से ₹${verdict.price_forensics.overcharge_amount.toFixed(2)} ज़्यादा लिया गया। हेल्पलाइन: 1915`
        : `${form.medicine_name} (Batch ${form.batch_number}): Batch is safe, but ₹${verdict.price_forensics.overcharge_amount.toFixed(2)} was charged above India's legal max price. Helpline: 1915`
      : lang === "hi"
        ? `${form.medicine_name} (बैच ${form.batch_number}): कोई सरकारी चेतावनी नहीं मिली।`
        : `${form.medicine_name} (Batch ${form.batch_number}): No safety alert found on Vaidrik.`;

  return `${lineStatus}\n\n${shareUrl}`;
}
