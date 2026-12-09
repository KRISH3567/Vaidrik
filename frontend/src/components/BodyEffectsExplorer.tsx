import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { MEDICINE_CATEGORIES, type MedicineCategoryItem } from "@/lib/bodyEffects";
import { UI_COPY, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface BodyEffectsExplorerProps {
  lang: Lang;
  activeCategoryId: string;
  onSelectCategory: (id: string) => void;
  onPrefillSample: (sampleName: string, sampleSalt: string) => void;
}

export function BodyEffectsExplorer({
  lang,
  activeCategoryId,
  onSelectCategory,
  onPrefillSample,
}: BodyEffectsExplorerProps) {
  const t = UI_COPY[lang];
  const activeCategory: MedicineCategoryItem =
    MEDICINE_CATEGORIES.find((c) => c.id === activeCategoryId) ?? MEDICINE_CATEGORIES[0];

  return (
    <section id="body-guide" aria-label="How daily medicines affect your body" className="bg-[var(--bg-canvas)] py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-2xl font-normal text-[var(--bd-navy)] sm:text-3xl">
            {t.bodySectionHeading}
          </h2>
          <p className="max-w-[54ch] text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
            {t.bodySectionSub}
          </p>
        </div>

        <div role="tablist" aria-label="Health category selector" className="mt-5 flex flex-wrap gap-2">
          {MEDICINE_CATEGORIES.map((cat) => {
            const active = cat.id === activeCategory.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectCategory(cat.id)}
                className={cn(
                  "pressable min-h-11 cursor-pointer rounded-md border px-4 py-2 text-sm font-medium transition-colors",
                  active
                    ? "border-[var(--bd-navy)] bg-[var(--bd-navy)] text-white"
                    : "border-[var(--border-strong)] bg-white text-[var(--bd-navy)] hover:bg-[var(--bg-subtle)]"
                )}
              >
                {lang === "hi" ? cat.labelHi : cat.labelEn}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className="mt-4 grid grid-cols-1 gap-6 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-5 sm:p-6 lg:grid-cols-12"
          >
            <div className="space-y-2.5 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-xl font-normal text-[var(--bd-navy)]">
                  {lang === "hi" ? activeCategory.labelHi : activeCategory.labelEn}
                </h3>
                <span className="rounded border border-[var(--border-hairline)] bg-white px-2.5 py-0.5 text-xs font-medium text-[var(--bd-blue)]">
                  {lang === "hi" ? activeCategory.organsHi : activeCategory.organsEn}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-[var(--ink-primary)]">
                {lang === "hi" ? activeCategory.summaryHi : activeCategory.summaryEn}
              </p>
              <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                <strong className="text-[var(--bd-navy)]">
                  {lang === "hi" ? "कैसे और कब लें:" : "How to take:"}
                </strong>{" "}
                {lang === "hi" ? activeCategory.foodTipHi : activeCategory.foodTipEn}
              </p>
            </div>

            <div className="flex flex-col justify-between gap-4 rounded-md border border-[var(--border-hairline)] bg-white p-4 lg:col-span-5">
              <div>
                <p className="text-xs font-semibold text-[var(--status-flagged)]">
                  {lang === "hi" ? "जरूरी सावधानी" : "Important rule"}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--ink-primary)]">
                  {lang === "hi" ? activeCategory.safetyCalloutHi : activeCategory.safetyCalloutEn}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {activeCategory.commonBrands.map((brand) => (
                    <span
                      key={brand}
                      className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--bd-navy)]"
                    >
                      {brand}
                    </span>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onPrefillSample(activeCategory.sampleName, activeCategory.sampleSalt)}
                className="pressable inline-flex min-h-11 w-fit items-center gap-2 rounded-md border border-[var(--bd-blue)] bg-white px-4 py-2 text-xs font-semibold text-[var(--bd-blue)] hover:bg-[var(--bd-blue-tint)] cursor-pointer"
              >
                {lang === "hi" ? `${activeCategory.sampleName} फॉर्म में भरें` : `Fill ${activeCategory.sampleName} in form`}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
