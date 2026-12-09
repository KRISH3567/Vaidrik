import { useEffect, useRef, useState } from "react";
import { ArrowRight, CheckCircle2, Search, ShieldAlert, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UI_COPY, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { BulletinItem, SearchAlertRow, SearchResponse } from "@/types";

export interface SearchAndBulletinsProps {
  lang: Lang;
  query: string;
  searchResult: SearchResponse | null;
  bulletins: BulletinItem[];
  searching: boolean;
  onQueryChange: (q: string) => void;
  onSearchSubmit: (q: string) => void;
  onCheckOwnBatch: (alertRow: SearchAlertRow) => void;
}

const QUICK_MOLECULES = ["Dolo-650", "Telma-40", "Augmentin", "Azithral", "Atorva"];

function getBulletinTag(source: string, lang: Lang): { label: string; className: string } {
  if (/spurious/i.test(source)) {
    return {
      label: lang === "hi" ? "नकली चेतावनी" : "Fake Batch Alert",
      className: "border-[var(--trust-blue-border)] bg-[#F0F9FF] text-[#0369A1]",
    };
  }
  if (/nppa/i.test(source)) {
    return {
      label: lang === "hi" ? "सरकारी दाम नियम" : "Govt Price Cap",
      className: "border-[var(--status-caution-border)] bg-[#FFFBEB] text-[#B45309]",
    };
  }
  return {
    label: lang === "hi" ? "सरकारी लैब अलर्ट" : "Lab Safety Alert",
    className: "border-[var(--status-flagged-border)] bg-[#FEF2F2] text-[#B91C1C]",
  };
}

export function SearchAndBulletins({
  lang,
  query,
  searchResult,
  bulletins,
  searching,
  onQueryChange,
  onSearchSubmit,
  onCheckOwnBatch,
}: SearchAndBulletinsProps) {
  const t = UI_COPY[lang];
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [audioNoticeId, setAudioNoticeId] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  function clearTimer() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  useEffect(() => {
    return () => {
      clearTimer();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function speakText(id: string, text: string) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setAudioNoticeId(id);
      return;
    }
    if (speakingId === id) {
      clearTimer();
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }

    clearTimer();
    setAudioNoticeId(null);
    window.speechSynthesis.cancel();

    let started = false;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === "hi" ? "hi-IN" : "en-IN";
    u.rate = 0.94;
    u.onstart = () => {
      started = true;
      clearTimer();
    };
    u.onend = () => {
      clearTimer();
      setSpeakingId(null);
      if (!started) {
        setAudioNoticeId(id);
      }
    };
    u.onerror = () => {
      clearTimer();
      setSpeakingId(null);
      setAudioNoticeId(id);
    };
    setSpeakingId(id);
    window.speechSynthesis.speak(u);

    timerRef.current = window.setTimeout(() => {
      if (!started && !window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
        setSpeakingId(null);
        setAudioNoticeId(id);
      }
    }, 650);
  }

  return (
    <div className="space-y-6">
      {/* Instant Medicine Name Search */}
      <section className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-hairline)] pb-3.5">
          <h2 className="font-display text-2xl font-normal text-[var(--ink-primary)]">
            {t.searchTabTitle}
          </h2>
          <span className="text-xs text-[var(--ink-muted)]">{t.searchTabHint}</span>
        </div>

        <form
          className="mt-4 flex flex-col gap-2 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            onSearchSubmit(query);
          }}
        >
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder={t.searchTabPlaceholder}
            aria-label="Search medicine or main ingredient"
            className="min-h-11 flex-1 rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--trust-blue)] focus-visible:outline-2 focus-visible:outline-[var(--trust-blue)]"
          />
          <Button type="submit" size="md" variant="primary" disabled={searching}>
            <Search className="h-4 w-4" />
            {searching ? t.searchingButton : t.searchTabButton}
          </Button>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-[var(--ink-muted)]">{t.quickLookup}</span>
          {QUICK_MOLECULES.map((name) => {
            const active = query.trim().toLowerCase() === name.toLowerCase();
            return (
              <button
                key={name}
                type="button"
                onClick={() => {
                  onQueryChange(name);
                  onSearchSubmit(name);
                }}
                className={cn(
                  "pressable min-h-9 cursor-pointer rounded-lg border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--trust-blue)]",
                  active
                    ? "border-[var(--trust-blue)] bg-[var(--trust-blue-bg)] text-[var(--trust-blue)]"
                    : "border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--ink-primary)] hover:border-[var(--trust-blue)] hover:text-[var(--trust-blue)]"
                )}
              >
                {name}
              </button>
            );
          })}
        </div>

        {searchResult && (
          <div className="mt-4 space-y-3">
            <div
              className={cn(
                "flex items-start gap-3 rounded-xl border p-3.5",
                searchResult.has_flagged_batches
                  ? "border-[var(--status-caution-border)] bg-[var(--status-caution-bg)]"
                  : "border-[var(--status-safe-border)] bg-[var(--status-safe-bg)]"
              )}
            >
              {searchResult.has_flagged_batches ? (
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[var(--status-caution)]" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--status-safe)]" />
              )}
              <div>
                <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[var(--ink-primary)]">
                  <span
                    className={
                      searchResult.verdict_badge === "YES"
                        ? "rounded bg-[var(--status-flagged)] px-2 py-0.5 text-[11px] font-semibold text-white"
                        : "rounded bg-[var(--status-safe)] px-2 py-0.5 text-[11px] font-semibold text-white"
                    }
                  >
                    {searchResult.verdict_badge === "YES"
                      ? lang === "hi"
                        ? "चेतावनी मिली"
                        : "Warning Found"
                      : lang === "hi"
                      ? "सूची में नहीं"
                      : "Not in Alert List"}
                  </span>
                  <span>{searchResult.summary.replace(/^(YES|NO|WARNING FOUND)\s*[—-]\s*/i, "")}</span>
                </p>
                <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                  {searchResult.batch_scope_notice}{" "}
                  {lang === "hi"
                    ? "पत्ते के पीछे छपा अपना बैच नंबर और EXP तारीख भी जरूर देखें।"
                    : "Always check the exact Batch No. and expiry date on your strip too."}
                </p>
              </div>
            </div>

            {searchResult.alerts.length > 0 && (
              <div className="divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)]">
                {searchResult.alerts.map((row) => (
                  <div key={row.alert_id} className="py-3.5 first:pt-3 last:pb-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-[var(--ink-primary)]">
                          {row.medicine_name}{" "}
                          <span className="font-mono-code ml-1 rounded border border-[var(--status-flagged-border)] bg-[var(--status-flagged-bg)] px-2 py-0.5 text-xs font-semibold text-[var(--status-flagged)]">
                            {lang === "hi" ? `बैच ${row.batch_number}` : `Batch ${row.batch_number}`}
                          </span>
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                          {row.salt_composition} | {row.manufacturer} | {row.cdsco_list_month}
                        </p>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => onCheckOwnBatch(row)}>
                        {t.checkMyStrip} <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                    <p className="mt-2 max-w-[72ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
                      {row.plain_english_summary}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Curated 2026 Govt Bulletins */}
      <section className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-hairline)] pb-3.5">
          <h2 className="font-display text-2xl font-normal text-[var(--ink-primary)]">
            {t.alertsTabTitle}
          </h2>
          <span className="text-xs text-[var(--ink-muted)]">{t.alertsTabHint}</span>
        </div>

        <div className="divide-y divide-[var(--border-hairline)]">
          {bulletins.map((b) => {
            const tag = getBulletinTag(b.source, lang);
            return (
              <article key={b.bulletin_id} className="py-4 first:pt-4 last:pb-1">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold",
                          tag.className
                        )}
                      >
                        {tag.label}
                      </span>
                      <span className="text-xs text-[var(--ink-muted)]">
                        {b.source} | {b.published_date}
                      </span>
                    </div>
                    <h3 className="font-display mt-1.5 text-lg font-medium text-[var(--ink-primary)]">{b.title}</h3>
                  </div>
                  {typeof window !== "undefined" && "speechSynthesis" in window && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => speakText(b.bulletin_id, `${b.title}. ${b.plain_english_summary}`)}
                      aria-pressed={speakingId === b.bulletin_id}
                    >
                      {speakingId === b.bulletin_id ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                      {speakingId === b.bulletin_id ? t.stopAudio : t.listen}
                    </Button>
                  )}
                </div>
                <p className="mt-2 max-w-[72ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {b.plain_english_summary}
                </p>
                {audioNoticeId === b.bulletin_id && (
                  <p role="status" className="mt-1.5 text-xs text-[var(--status-caution)]">
                    {lang === "hi" ? "आवाज़ इस ब्राउज़र में उपलब्ध नहीं है।" : "Voice reading does not work on this browser."}
                  </p>
                )}
                <p className="mt-2 font-mono-code text-xs text-[var(--ink-muted)]">{b.official_note}</p>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
