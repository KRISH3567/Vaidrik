import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { VaidrikMark } from "@/components/BatchProofMark";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export type ActiveTab = "scan" | "search" | "cabinet";

export interface NavItemConfig {
  id: ActiveTab;
  label: string;
  mobileLabel: string;
  badge?: number;
}

interface SiteHeaderProps {
  lang: Lang;
  tab: ActiveTab;
  navItems: NavItemConfig[];
  onSelectLang: (lang: Lang) => void;
  onSelectTab: (tab: ActiveTab) => void;
  onJumpToSearch: () => void;
}

export function SiteHeader({
  lang,
  tab,
  navItems,
  onSelectLang,
  onSelectTab,
  onJumpToSearch,
}: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-7">
          <button
            type="button"
            onClick={() => {
              onSelectTab("scan");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            aria-label="Vaidrik home"
            className="inline-flex min-h-11 shrink-0 items-center gap-2 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--bd-blue)]"
          >
            <VaidrikMark className="h-8 w-8 shrink-0" />
            <span className="font-display hidden min-[375px]:inline whitespace-nowrap text-lg font-bold leading-none text-[var(--bd-blue)] sm:text-xl">
              Vaidrik
            </span>
          </button>

          <nav aria-label="Primary workspace views" className="flex h-[72px] items-stretch gap-2.5 sm:gap-6">
            {navItems.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative inline-flex h-[72px] shrink-0 items-center gap-1 border-b-[3px] border-transparent text-xs font-medium whitespace-nowrap transition-colors cursor-pointer sm:gap-1.5 sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--bd-blue)]",
                    active
                      ? "text-[var(--bd-navy)] font-semibold"
                      : "text-[var(--ink-secondary)] md:hover:border-[var(--bd-orange)] hover:text-[var(--bd-navy)]"
                  )}
                >
                  <span className="hidden sm:inline">{item.label}</span>
                  <span className="sm:hidden">{item.mobileLabel}</span>
                  {item.badge !== undefined && (
                    <span className="font-mono-code tabular-nums rounded bg-[var(--bd-blue)] px-1.5 py-0.5 text-[11px] font-bold text-white">
                      {item.badge}
                    </span>
                  )}
                  {active && (
                    <motion.span
                      layoutId="vaidrik-nav-bar"
                      transition={{ type: "spring", stiffness: 460, damping: 36 }}
                      aria-hidden="true"
                      className="pointer-events-none absolute right-0 -bottom-[3px] left-0 h-[3px] bg-[var(--bd-orange)]"
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <div
            role="group"
            aria-label="Language"
            className="inline-flex h-11 items-center rounded border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-0.5 text-xs font-semibold"
          >
            <button
              type="button"
              lang="en"
              aria-pressed={lang === "en"}
              onClick={() => onSelectLang("en")}
              className={cn(
                "h-full cursor-pointer rounded-sm px-2.5 transition-colors",
                lang === "en" ? "bg-[var(--bd-navy)] text-white" : "text-[var(--ink-secondary)] hover:text-[var(--bd-navy)]"
              )}
            >
              EN
            </button>
            <button
              type="button"
              lang="hi"
              aria-pressed={lang === "hi"}
              onClick={() => onSelectLang("hi")}
              className={cn(
                "h-full cursor-pointer rounded-sm px-2.5 transition-colors",
                lang === "hi" ? "bg-[var(--bd-navy)] text-white" : "text-[var(--ink-secondary)] hover:text-[var(--bd-navy)]"
              )}
            >
              हिं
            </button>
          </div>

          <button
            type="button"
            aria-label="Jump to medicine search"
            onClick={onJumpToSearch}
            className="hidden h-11 w-11 shrink-0 items-center justify-center rounded border border-[var(--bd-navy)] bg-white text-[var(--bd-navy)] hover:bg-[var(--bg-subtle)] cursor-pointer sm:inline-flex focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--bd-blue)]"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
