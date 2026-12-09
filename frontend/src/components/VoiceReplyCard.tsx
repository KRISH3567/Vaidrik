import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Sparkles, Volume2, VolumeX } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import type { VoiceAssistResponse } from "@/types";

interface VoiceReplyCardProps {
  lang: Lang;
  result: VoiceAssistResponse | null;
  speaking: boolean;
  ease: [number, number, number, number];
  onSpeak: (text: string) => void;
  onStopSpeaking: () => void;
  onMobileClose: () => void;
}

export function VoiceReplyCard({
  lang,
  result,
  speaking,
  ease,
  onSpeak,
  onStopSpeaking,
  onMobileClose,
}: VoiceReplyCardProps) {
  return (
    <div aria-live="polite" aria-atomic="true">
      <AnimatePresence mode="wait">
        {result && (
          <motion.div
            key={`${result.intent}-${result.transcript}-${result.action_label}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease }}
            className="rounded-md border border-[#D4DCF4] bg-[#F4F7FF] p-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded bg-[#060A3D] px-2 py-0.5 text-[11px] font-bold text-white">
                <Sparkles className="h-3 w-3 text-[#FF6E00]" />
                {result.action_label}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                  {result.source === "gemini" ? "Gemini Voice" : "Smart Voice"}
                </span>
                <button
                  type="button"
                  onClick={() => (speaking ? onStopSpeaking() : onSpeak(result.spoken_reply))}
                  className="pressable inline-flex items-center gap-1 rounded border border-[#C6D2F0] bg-white px-2 py-0.5 text-[11px] font-semibold text-[#060A3D] hover:bg-[#EDF2FF] cursor-pointer"
                >
                  {speaking ? (
                    <>
                      <VolumeX className="h-3 w-3" />
                      {lang === "hi" ? "रोकें" : "Stop"}
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-3 w-3" />
                      {lang === "hi" ? "सुनें" : "Speak"}
                    </>
                  )}
                </button>
              </div>
            </div>

            {result.transcript && (
              <p className="mt-1.5 text-[11px] text-[var(--ink-muted)]">
                {lang === "hi" ? "आपने पूछा: " : "Heard: "}
                <span className="font-medium text-[var(--ink-secondary)]">“{result.transcript}”</span>
              </p>
            )}

            <p lang={lang === "hi" ? "hi" : undefined} className="mt-1 text-sm font-medium leading-relaxed text-[#060A3D]">
              {result.spoken_reply}
            </p>

            {result.verdict && (
              <a
                href="#workbench-verdict"
                onClick={onMobileClose}
                className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#044ED7] hover:underline"
              >
                {lang === "hi" ? "नीचे पूरी रिपोर्ट देखें" : "View full report on page"}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
