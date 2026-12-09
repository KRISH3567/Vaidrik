import { ArrowRight, ShieldAlert } from "lucide-react";
import { UI_COPY, type Lang } from "@/lib/i18n";

export function WhyCheckSidebar({ lang }: { lang: Lang }) {
  const t = UI_COPY[lang];

  return (
    <div className="min-w-0 space-y-6 lg:col-span-5">
      <section className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6">
        <h3 className="font-display text-xl font-normal text-[var(--bd-navy)]">{t.whyUseTitle}</h3>
        <div className="mt-3 divide-y divide-[var(--border-hairline)] text-xs leading-relaxed text-[var(--ink-secondary)]">
          <p className="py-2.5 first:pt-0">
            <ShieldAlert className="mr-1.5 inline h-3.5 w-3.5 text-[var(--status-flagged)]" aria-hidden="true" />
            <strong className="font-semibold text-[var(--ink-primary)]">{t.whyPoint1Title}</strong>{" "}
            {t.whyPoint1Body}
          </p>
          <p className="py-2.5">
            <strong className="font-semibold text-[var(--ink-primary)]">{t.whyPoint2Title}</strong>{" "}
            {t.whyPoint2Body}
          </p>
          <p className="pt-2.5">
            <strong className="font-semibold text-[var(--ink-primary)]">{t.whyPoint3Title}</strong>{" "}
            {t.whyPoint3Body}
          </p>
        </div>
      </section>

      <section className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6">
        <h3 className="font-display text-xl font-normal text-[var(--bd-navy)]">
          {lang === "hi" ? "शिकायत व सरकारी मदद" : "Need shop refund help?"}
        </h3>
        <div className="mt-3 space-y-2.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
          <p>
            {lang === "hi"
              ? "यदि दुकानदार खराब बैच बदलने से मना करे या ज़्यादा पैसे वापस न दे, तो हमारी PDF रिपोर्ट दिखाएँ।"
              : "If a medical shop refuses to swap an unsafe batch or refund extra money, show our PDF proof."}
          </p>
          <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3.5 py-2.5">
            <p className="font-semibold text-[var(--bd-navy)]">
              {lang === "hi" ? "राष्ट्रीय उपभोक्ता हेल्पलाइन (टोल-फ्री)" : "National Consumer Helpline (Toll-Free)"}
            </p>
            <p className="font-mono-code mt-0.5 text-base font-bold text-[var(--bd-blue)]">1915</p>
          </div>
        </div>
      </section>
    </div>
  );
}

interface SearchBandSectionProps {
  lang: Lang;
  query: string;
  onQueryChange: (val: string) => void;
  onSubmitSearch: (val: string) => void;
}

export function SearchBandSection({ lang, query, onQueryChange, onSubmitSearch }: SearchBandSectionProps) {
  const t = UI_COPY[lang];

  return (
    <section aria-label="Search recalled medicines" className="border-y border-[var(--border-hairline)] bg-[#EEF2FA] px-4 py-5 sm:px-6">
      <form
        className="mx-auto flex max-w-3xl flex-col items-stretch gap-2.5 sm:flex-row sm:items-center"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmitSearch(query);
        }}
      >
        <label htmlFor="bd-main-search" className="shrink-0 text-sm font-medium text-[var(--bd-navy)]">
          {t.findMedicineLabel}
        </label>
        <input
          id="bd-main-search"
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder={t.findMedicinePlaceholder}
          className="h-12 flex-1 rounded-md border border-[var(--border-strong)] bg-white px-4 text-base text-[var(--bd-navy)] placeholder:text-[var(--ink-muted)] focus:border-[var(--bd-blue)] focus-visible:outline-2 focus-visible:outline-[var(--bd-blue)]"
        />
        <button
          type="submit"
          className="pressable inline-flex h-12 min-w-[128px] items-center justify-center rounded-md bg-[var(--bd-navy)] px-6 text-sm font-medium text-white hover:bg-[#0B125C] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--bd-blue)]"
        >
          {t.searchButton}
        </button>
      </form>
    </section>
  );
}

export function FamilyBoxPromo({ lang, onOpenHomeBox }: { lang: Lang; onOpenHomeBox: () => void }) {
  const t = UI_COPY[lang];

  return (
    <section className="border-t border-[var(--border-hairline)] bg-[#EEF2FA] px-4 py-10 sm:px-6">
      <div className="mx-auto grid max-w-5xl grid-cols-1 items-center overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-white shadow-[var(--shadow-card)] md:grid-cols-12">
        <div className="p-6 sm:p-8 md:col-span-6">
          <h2 className="font-display text-2xl font-normal text-[var(--bd-navy)] sm:text-3xl">
            {t.familyBoxHeading}
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]">{t.familyBoxBody}</p>
          <button
            type="button"
            onClick={onOpenHomeBox}
            className="pressable mt-5 inline-flex min-h-11 items-center gap-2 rounded-md bg-[var(--bd-blue)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--bd-blue-hover)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--bd-blue)]"
          >
            {t.openHomeBox}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="md:col-span-6">
          <img
            src="/images/family-box.jpg"
            width={1376}
            height={768}
            alt="Indian family smiling together at a sunlit table beside a tidy home medicine organizer box"
            className="h-full min-h-[240px] max-h-[320px] w-full object-cover object-top"
          />
        </div>
      </div>
    </section>
  );
}
