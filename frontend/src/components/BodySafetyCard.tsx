import { motion } from "framer-motion";
import { Activity, Clock } from "lucide-react";
import type { BodyEffectProfile } from "@/lib/bodyEffects";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { toneBadgeClass } from "@/lib/verdictShare";

interface BodySafetyCardProps {
  lang: Lang;
  bodyEffect: BodyEffectProfile;
  reduceMotion: boolean | null;
}

export function BodySafetyCard({ lang, bodyEffect, reduceMotion }: BodySafetyCardProps) {
  const safetyItems = [
    bodyEffect.safetyAdvice.alcohol,
    bodyEffect.safetyAdvice.pregnancy,
    bodyEffect.safetyAdvice.liver,
    bodyEffect.safetyAdvice.kidney,
  ];

  return (
    <section
      aria-label="How this medicine affects your body"
      lang={lang === "hi" ? "hi" : undefined}
      className="mt-4 space-y-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-[var(--bd-navy)]">
          <Activity className="h-4 w-4 text-[var(--bd-blue)]" aria-hidden="true" />
          <span>
            {lang === "hi"
              ? `शरीर पर असर — ${bodyEffect.groupTitleHi}`
              : `How this affects your body — ${bodyEffect.groupTitleEn}`}
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded border border-[var(--border-hairline)] bg-white px-2.5 py-1 text-xs font-medium text-[var(--bd-navy)]">
          <Clock className="h-3.5 w-3.5 text-[var(--bd-blue)]" aria-hidden="true" />
          {lang === "hi" ? bodyEffect.foodTimingHi : bodyEffect.foodTimingEn}
        </span>
      </div>

      <dl className="grid grid-cols-1 gap-2.5 text-xs leading-relaxed text-[var(--ink-secondary)] sm:grid-cols-2">
        <div>
          <dt className="font-semibold text-[var(--ink-primary)]">
            {lang === "hi" ? "क्या काम करती है" : "What it helps"}
          </dt>
          <dd>{lang === "hi" ? bodyEffect.helpsWithHi : bodyEffect.helpsWithEn}</dd>
        </div>
        <div>
          <dt className="font-semibold text-[var(--ink-primary)]">
            {lang === "hi" ? "आम असर और सावधानी" : "Body effects & care"}
          </dt>
          <dd>{lang === "hi" ? bodyEffect.bodyEffectsHi : bodyEffect.bodyEffectsEn}</dd>
        </div>
      </dl>

      <div className="grid grid-cols-1 gap-2 border-t border-[var(--border-hairline)] pt-3 sm:grid-cols-2">
        {safetyItems.map((item, idx) => (
          <motion.div
            key={item.topicEn}
            initial={reduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, delay: idx * 0.04, ease: [0.23, 1, 0.32, 1] }}
            className="rounded border border-[var(--border-hairline)] bg-white p-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--bd-navy)]">
                {lang === "hi" ? item.topicHi : item.topicEn}
              </span>
              <span className={cn("rounded border px-2 py-0.5 text-[11px] font-semibold", toneBadgeClass(item.tone))}>
                {lang === "hi" ? item.badgeHi : item.badgeEn}
              </span>
            </div>
            <p className="mt-1 text-xs leading-snug text-[var(--ink-secondary)]">
              {lang === "hi" ? item.noteHi : item.noteEn}
            </p>
          </motion.div>
        ))}
      </div>

      <div className="rounded border border-[var(--status-flagged-border)] bg-[var(--status-flagged-bg)] px-3.5 py-2.5 text-xs">
        <p className="font-semibold text-[var(--status-flagged)]">
          {lang === "hi" ? "दवा रोककर तुरंत डॉक्टर को दिखाएँ अगर:" : "Stop & see a doctor right away if:"}
        </p>
        <p className="mt-0.5 text-[var(--ink-primary)]">
          {lang === "hi" ? bodyEffect.urgentHelpHi : bodyEffect.urgentHelpEn}
        </p>
      </div>
    </section>
  );
}
