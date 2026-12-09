import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { LabProof, PriceForensics } from "@/types";

export function PriceForensicsCard({
  lang,
  priceForensics,
}: {
  lang: Lang;
  priceForensics: PriceForensics;
}) {
  const ceilingPerTablet = priceForensics.ceiling_per_unit
    ? priceForensics.ceiling_per_unit * (1 + (priceForensics.gst_percent || 0) / 100)
    : null;
  const paidPerTablet =
    priceForensics.mrp_printed != null && (priceForensics.units_evaluated || 0) > 0
      ? priceForensics.mrp_printed / priceForensics.units_evaluated
      : null;

  return (
    <div className="py-3 text-sm">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-medium text-[var(--ink-secondary)]">
          {lang === "hi" ? "सरकारी सही दाम जाँच" : "Govt fair price check"}
        </span>
        {!priceForensics.nppa_matched || priceForensics.legal_max_mrp === null ? (
          <span className="text-[var(--ink-secondary)]">
            {lang === "hi"
              ? "इस दवा का तय सरकारी दाम सूची में नहीं"
              : "No fixed govt price set for this medicine"}
          </span>
        ) : (
          <span className="text-xs text-[var(--ink-muted)]">
            {priceForensics.units_evaluated}{" "}
            {lang === "hi" ? "गोली + टैक्स" : `units + ${priceForensics.gst_percent}% tax`}
          </span>
        )}
      </div>

      {priceForensics.nppa_matched && priceForensics.legal_max_mrp !== null && (
        <dl className="mt-2 divide-y divide-[var(--border-hairline)] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/55 px-3">
          <div className="flex items-baseline justify-between gap-3 py-2">
            <dt className="text-[var(--ink-secondary)]">
              {lang === "hi" ? "सरकारी अधिकतम दाम (पूरा पैक)" : "Max govt price (pack)"}
            </dt>
            <dd className="font-mono-code tabular-nums font-semibold text-[var(--ink-primary)]">
              ₹{priceForensics.legal_max_mrp.toFixed(2)}
              {ceilingPerTablet !== null && (
                <span className="ml-2 text-xs font-normal text-[var(--ink-muted)]">
                  (₹{ceilingPerTablet.toFixed(2)}/{lang === "hi" ? "गोली" : "pill"})
                </span>
              )}
            </dd>
          </div>
          {priceForensics.mrp_printed !== null && (
            <div className="flex items-baseline justify-between gap-3 py-2">
              <dt className="text-[var(--ink-secondary)]">
                {lang === "hi" ? "आपने दिया / छपा दाम" : "Printed MRP / Paid"}
              </dt>
              <dd
                className={cn(
                  "font-mono-code tabular-nums font-semibold",
                  priceForensics.overcharge_detected ? "text-[var(--status-flagged)]" : "text-[var(--status-safe)]"
                )}
              >
                ₹{priceForensics.mrp_printed.toFixed(2)}
                {paidPerTablet !== null && (
                  <span className="ml-1.5 text-xs font-normal text-[var(--ink-muted)]">
                    (₹{paidPerTablet.toFixed(2)}/{lang === "hi" ? "गोली" : "pill"})
                  </span>
                )}
                {priceForensics.overcharge_detected && priceForensics.overcharge_amount !== null
                  ? ` (+₹${priceForensics.overcharge_amount.toFixed(2)} extra)`
                  : lang === "hi"
                    ? " (सही दाम)"
                    : " (Fair price)"}
              </dd>
            </div>
          )}
        </dl>
      )}
    </div>
  );
}

export function LabProofDrawer({
  lang,
  alert,
  open,
  reduceMotion,
  onToggle,
}: {
  lang: Lang;
  alert: LabProof;
  open: boolean;
  reduceMotion: boolean | null;
  onToggle: () => void;
}) {
  return (
    <div className="mt-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/50">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex min-h-11 w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-sm font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-subtle)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
      >
        <span>
          {lang === "hi"
            ? `सरकारी लैब जाँच प्रमाण (${alert.alert_id})`
            : `Official Govt Lab Report (${alert.alert_id})`}
        </span>
        <ChevronDown
          className={cn("h-4 w-4 text-[var(--ink-muted)] transition-transform", open && "rotate-180")}
          aria-hidden="true"
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            className="overflow-hidden"
          >
            <div className="space-y-1.5 border-t border-[var(--border-hairline)] px-3.5 py-3 text-xs leading-relaxed text-[var(--ink-secondary)]">
              <p>
                <strong className="text-[var(--ink-primary)]">Testing Lab:</strong> {alert.lab_name}
              </p>
              <p>
                <strong className="text-[var(--ink-primary)]">Govt Safety List:</strong> {alert.cdsco_list_month}
              </p>
              <p>
                <strong className="text-[var(--ink-primary)]">Govt Order Ref:</strong>{" "}
                <span className="font-mono-code text-[var(--ink-primary)]">{alert.gazette_ref}</span>
              </p>
              <p>
                <strong className="text-[var(--ink-primary)]">Lab Finding:</strong> {alert.technical_reason}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
