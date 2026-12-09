import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { FoilGuideIllustration } from "@/components/FoilGuideIllustration";
import { UI_COPY, type Lang } from "@/lib/i18n";

interface HeroBannerProps {
  lang: Lang;
  onEnterStripDetails: () => void;
  onCheckTelmaAlerts: () => void;
}

export function HeroBanner({ lang, onEnterStripDetails, onCheckTelmaAlerts }: HeroBannerProps) {
  const t = UI_COPY[lang];

  return (
    <>
      <section className="border-b-2 border-[var(--bd-orange)] bg-[var(--bd-navy)] text-white">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:py-12">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: [0.23, 1, 0.32, 1] }}
            className="lg:col-span-6"
          >
            <h1 className="font-display max-w-[16ch] text-[2.15rem] font-medium leading-[1.12] tracking-[-0.02em] text-white sm:text-[2.75rem]">
              {t.heroTitleStart}{" "}
              <span className="block italic text-[#C5D1FF]">{t.heroTitleAccent}</span>
            </h1>
            <p className="mt-3.5 max-w-[46ch] text-sm leading-relaxed text-white/90 sm:text-base">
              {t.heroLead}
            </p>

            <div className="mt-5 divide-y divide-white/15 border-y border-white/15 text-xs leading-relaxed text-white/85 sm:text-sm">
              <p className="py-2.5">
                <strong className="font-semibold text-white">{t.heroPoint1Label}</strong> {t.heroPoint1Body}
              </p>
              <p className="py-2.5">
                <strong className="font-semibold text-white">{t.heroPoint2Label}</strong> {t.heroPoint2Body}
              </p>
              <p className="py-2.5">
                <strong className="font-semibold text-white">{t.heroPoint3Label}</strong> {t.heroPoint3Body}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onEnterStripDetails}
                className="pressable inline-flex min-h-11 items-center gap-2 rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-[var(--bd-navy)] hover:bg-[#F1F4FA] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {t.enterStripDetails}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onCheckTelmaAlerts}
                className="pressable inline-flex min-h-11 items-center gap-2 rounded-md border border-white/35 bg-transparent px-4 py-2.5 text-sm font-medium text-white hover:bg-white/10 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {t.checkTelmaAlerts}
              </button>
            </div>
          </motion.div>

          <div className="lg:col-span-6">
            <FoilGuideIllustration lang={lang} />
          </div>
        </div>
      </section>

      <section aria-label="Three simple strip check steps" className="border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] py-3">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
          <h2 className="font-display shrink-0 text-sm font-medium text-[var(--bd-navy)] sm:text-base">
            {t.stepsHeading}
          </h2>

          <ol className="grid grid-cols-3 divide-x divide-[var(--border-hairline)] overflow-hidden rounded-md border border-[var(--border-hairline)] bg-white shadow-[var(--shadow-card)] lg:flex lg:items-center">
            <li className="flex items-center gap-1.5 px-2 py-1.5 sm:gap-2 sm:px-3">
              <span className="tabular-nums inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-[var(--bd-blue)] text-[11px] font-bold text-white">
                1
              </span>
              <span className="text-[11px] font-medium leading-tight text-[var(--bd-navy)] sm:text-xs lg:whitespace-nowrap">
                {t.step1Title}
              </span>
            </li>

            <li className="flex items-center gap-1.5 px-2 py-1.5 sm:gap-2 sm:px-3">
              <span className="tabular-nums inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-[var(--bd-navy)] text-[11px] font-bold text-white">
                2
              </span>
              <span className="text-[11px] font-medium leading-tight text-[var(--bd-navy)] sm:text-xs lg:whitespace-nowrap">
                {t.step2Title}
              </span>
            </li>

            <li className="flex items-center gap-1.5 px-2 py-1.5 sm:gap-2 sm:px-3">
              <span className="tabular-nums inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-[var(--bd-orange)] text-[11px] font-bold text-white">
                3
              </span>
              <span className="text-[11px] font-medium leading-tight text-[var(--bd-navy)] sm:text-xs lg:whitespace-nowrap">
                {t.step3Title}
              </span>
            </li>
          </ol>
        </div>
      </section>
    </>
  );
}
