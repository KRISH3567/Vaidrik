import { motion } from "framer-motion";
import { UI_COPY, type Lang } from "@/lib/i18n";

interface FoilGuideIllustrationProps {
  lang: Lang;
}

export function FoilGuideIllustration({ lang }: FoilGuideIllustrationProps) {
  const t = UI_COPY[lang];

  return (
    <motion.aside
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.36, delay: 0.06, ease: [0.23, 1, 0.32, 1] }}
      aria-label="Where to look on your medicine strip"
      className="rounded-lg border border-white/15 bg-[var(--bg-surface)] p-5 text-[var(--ink-primary)] shadow-[0_20px_48px_-16px_rgba(2,5,43,0.65)] sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
        <h2 className="font-display text-xl font-medium text-[var(--bd-navy)]">
          {t.tipsHeading}
        </h2>
        <span className="text-xs font-medium text-[var(--ink-muted)]">
          {lang === "hi" ? "पत्ते का पिछला हिस्सा देखें" : "Check back foil margin"}
        </span>
      </div>

      {/* Real Strip Macro Photo Showing B.No., EXP, and M.R.P. */}
      <div className="mt-3.5 overflow-hidden rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
        <img
          src="/images/strip-back-guide.jpg"
          width={1376}
          height={768}
          alt="Back aluminum foil edge of an Indian medicine tablet strip printed with B.No. DL2604A, EXP 08/2028, and M.R.P. Rs. 33.76"
          className="photo-clean aspect-[16/9] w-full object-cover object-center"
        />
        <div className="grid grid-cols-3 divide-x divide-[var(--border-hairline)] border-t border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-center text-[11px]">
          <div className="px-2 py-2">
            <span className="font-bold text-[var(--status-flagged)]">1. B.No.</span>
            <p className="font-mono-code font-semibold text-[var(--bd-navy)]">DL2604A</p>
          </div>
          <div className="px-2 py-2">
            <span className="font-bold text-[var(--bd-blue)]">2. EXP</span>
            <p className="font-mono-code font-semibold text-[var(--bd-navy)]">08/2028</p>
          </div>
          <div className="px-2 py-2">
            <span className="font-bold text-[var(--status-caution)]">3. M.R.P.</span>
            <p className="font-mono-code font-semibold text-[var(--bd-navy)]">Rs. 33.76</p>
          </div>
        </div>
      </div>

      <div className="mt-3.5 divide-y divide-[var(--border-hairline)] text-xs leading-relaxed text-[var(--ink-secondary)]">
        <div className="flex items-baseline gap-3 py-2.5 first:pt-0">
          <span className="w-16 shrink-0 rounded bg-[var(--bg-subtle)] px-2 py-0.5 text-center text-[11px] font-medium text-[var(--ink-primary)]">
            {t.tipsLightTag}
          </span>
          <p>{t.tipsLightBody}</p>
        </div>

        <div className="flex items-baseline gap-3 py-2.5">
          <span className="w-16 shrink-0 rounded bg-[var(--status-flagged-bg)] px-2 py-0.5 text-center text-[11px] font-medium text-[var(--status-flagged)]">
            {t.tipsBatchTag}
          </span>
          <p>{t.tipsBatchBody}</p>
        </div>

        <div className="flex items-baseline gap-3 pt-2.5">
          <span className="w-16 shrink-0 rounded bg-[var(--status-caution-bg)] px-2 py-0.5 text-center text-[11px] font-medium text-[var(--status-caution)]">
            {t.tipsPriceTag}
          </span>
          <p>{t.tipsPriceBody}</p>
        </div>
      </div>
    </motion.aside>
  );
}
