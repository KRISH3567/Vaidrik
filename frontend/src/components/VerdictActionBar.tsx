import { ArrowRight, BookmarkCheck, BookmarkPlus, FileDown, Loader2, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UI_COPY, type Lang } from "@/lib/i18n";

interface VerdictActionBarProps {
  lang: Lang;
  nextSteps: string[];
  isBatchUnsafe: boolean;
  isOverchargeOnly: boolean;
  savingCabinet: boolean;
  savedToCabinet: boolean;
  downloadingPdf: boolean;
  shareNotice: string | null;
  onSaveToCabinet: () => void;
  onWhatsAppShare: () => void;
  onDownloadPdf: () => void;
}

export function VerdictActionBar({
  lang,
  nextSteps,
  isBatchUnsafe,
  isOverchargeOnly,
  savingCabinet,
  savedToCabinet,
  downloadingPdf,
  shareNotice,
  onSaveToCabinet,
  onWhatsAppShare,
  onDownloadPdf,
}: VerdictActionBarProps) {
  const t = UI_COPY[lang];

  return (
    <>
      {nextSteps.length > 0 && (
        <div className="mt-4 divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)]">
          {nextSteps.map((step) => (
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
        <Button variant="outline" onClick={onWhatsAppShare}>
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
    </>
  );
}
