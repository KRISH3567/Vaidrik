import { useState } from "react";
import { BellRing, FileDown, ShieldAlert, ShieldCheck, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UI_COPY, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { CabinetItem, VerdictStatus } from "@/types";

export interface CabinetViewProps {
  lang: Lang;
  items: CabinetItem[];
  loading: boolean;
  simulating: boolean;
  simulationNotice: string | null;
  onSimulateRecall: () => void;
  onRemoveItem: (id: number) => void;
  onDownloadItemPdf: (item: CabinetItem) => void;
  onUseSafeDemo: () => void;
}

function getStatusBadgeStyle(status: VerdictStatus): string {
  if (status === "Flagged Batch / Overcharge") {
    return "border-[var(--status-flagged-border)] bg-[var(--status-flagged-bg)] text-[var(--status-flagged)]";
  }
  if (status === "Check Needed") {
    return "border-[var(--status-caution-border)] bg-[var(--status-caution-bg)] text-[var(--status-caution)]";
  }
  return "border-[var(--status-safe-border)] bg-[var(--status-safe-bg)] text-[var(--status-safe)]";
}

export function CabinetView({
  lang,
  items,
  loading,
  simulating,
  simulationNotice,
  onSimulateRecall,
  onRemoveItem,
  onDownloadItemPdf,
  onUseSafeDemo,
}: CabinetViewProps) {
  const t = UI_COPY[lang];
  const [confirmRemoveId, setConfirmRemoveId] = useState<number | null>(null);

  return (
    <section className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6">
      <div className="flex flex-col gap-3 border-b border-[var(--border-hairline)] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-normal text-[var(--ink-primary)]">
            {t.cabinetTitle}
          </h2>
          <p className="mt-0.5 text-sm text-[var(--ink-secondary)]">{t.cabinetSub}</p>
        </div>
        <Button variant="outline" size="md" onClick={onSimulateRecall} disabled={simulating}>
          <BellRing className="h-4 w-4" />
          {simulating ? t.cabinetCheckingUpdates : t.cabinetCheckUpdates}
        </Button>
      </div>

      {simulationNotice && (
        <div className="mt-4 rounded-xl border border-[var(--status-caution-border)] bg-[var(--status-caution-bg)] px-4 py-3 text-sm text-[var(--ink-primary)]">
          {simulationNotice}
        </div>
      )}

      {loading ? (
        <p className="py-8 text-center text-sm text-[var(--ink-muted)]">
          {lang === "hi" ? "आपकी दवा पेटी खुल रही है..." : "Opening your saved medicines..."}
        </p>
      ) : items.length === 0 ? (
        <div className="mt-5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-5 sm:p-6">
          <h3 className="font-display text-xl font-normal text-[var(--ink-primary)]">
            {t.cabinetEmptyTitle}
          </h3>
          <p className="mt-2 max-w-[56ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
            {t.cabinetEmptyBody}
          </p>
          <Button className="mt-4" variant="primary" size="md" onClick={onUseSafeDemo}>
            {t.cabinetTrySafe}
          </Button>
        </div>
      ) : (
        <div className="mt-2 divide-y divide-[var(--border-hairline)]">
          {items.map((item) => {
            const flagged = item.live_status !== "No Alert Found";
            const confirming = confirmRemoveId === item.id;
            return (
              <div key={item.id} className="py-4 first:pt-4 last:pb-1">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-lg font-medium text-[var(--ink-primary)]">
                        {item.medicine_name}
                      </h3>
                      <span className="font-mono-code rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2 py-0.5 text-xs text-[var(--ink-secondary)]">
                        {lang === "hi" ? `बैच ${item.batch_number}` : `Batch ${item.batch_number}`}
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-semibold",
                          getStatusBadgeStyle(item.live_status)
                        )}
                      >
                        {flagged ? <ShieldAlert className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
                        {item.live_status}
                      </span>
                    </div>
                    <p className="tabular-nums mt-1 text-xs text-[var(--ink-muted)]">
                      {item.salt_composition || "Main ingredient not listed"} | Exp: {item.expiry_date || "N/A"}
                      {item.mrp_printed !== null ? ` | MRP ₹${item.mrp_printed.toFixed(2)}` : ""}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => onDownloadItemPdf(item)}>
                      <FileDown className="h-4 w-4" />
                      {lang === "hi" ? "पर्ची PDF" : "PDF Slip"}
                    </Button>
                    {confirming ? (
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => {
                          setConfirmRemoveId(null);
                          onRemoveItem(item.id);
                        }}
                      >
                        {lang === "hi" ? "पक्का हटाएँ" : "Remove now"}
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Remove ${item.medicine_name} from Home Box`}
                        onClick={() => setConfirmRemoveId(item.id)}
                      >
                        <Trash2 className="h-4 w-4 text-[var(--status-flagged)]" />
                      </Button>
                    )}
                  </div>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">{item.live_headline}</p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
