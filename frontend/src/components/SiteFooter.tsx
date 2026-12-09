import { VaidrikMark } from "@/components/BatchProofMark";
import type { ActiveTab } from "@/components/SiteHeader";
import { UI_COPY, type Lang } from "@/lib/i18n";

interface SiteFooterProps {
  lang: Lang;
  onNavigateTab: (tab: ActiveTab) => void;
}

export function SiteFooter({ lang, onNavigateTab }: SiteFooterProps) {
  const t = UI_COPY[lang];

  const jumpTab = (target: ActiveTab) => {
    onNavigateTab(target);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="border-t-2 border-[var(--bd-orange)] bg-[var(--bd-navy)] text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <VaidrikMark className="h-8 w-8 shrink-0" inverted />
          <div>
            <p className="font-display text-base font-medium text-white">Vaidrik India</p>
            <p className="text-xs text-white/75">{t.footerTagline}</p>
          </div>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <button
            type="button"
            onClick={() => jumpTab("scan")}
            className="inline-flex min-h-11 items-center text-white underline underline-offset-4 hover:text-[#C5D1FF] cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
          >
            {t.navCheck}
          </button>
          <button
            type="button"
            onClick={() => jumpTab("search")}
            className="inline-flex min-h-11 items-center text-white underline underline-offset-4 hover:text-[#C5D1FF] cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
          >
            {t.navAlerts}
          </button>
          <button
            type="button"
            onClick={() => jumpTab("cabinet")}
            className="inline-flex min-h-11 items-center text-white underline underline-offset-4 hover:text-[#C5D1FF] cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
          >
            {t.navHomeBox}
          </button>
        </nav>
      </div>

      <div className="border-t border-white/15 bg-[var(--bd-deep-navy)] px-4 py-4 pb-20 sm:px-6 sm:pb-16">
        <p className="mx-auto max-w-6xl text-xs leading-relaxed text-white/75">
          {t.footerDisclaimer}
        </p>
      </div>
    </footer>
  );
}
