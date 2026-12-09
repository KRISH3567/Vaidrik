import type { RefObject } from "react";
import { motion } from "framer-motion";
import { Mic, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Lang } from "@/lib/i18n";

interface VoiceLauncherButtonProps {
  lang: Lang;
  open: boolean;
  listening: boolean;
  speaking: boolean;
  ease: [number, number, number, number];
  buttonRef: RefObject<HTMLButtonElement | null>;
  onToggle: () => void;
}

export function VoiceLauncherButton({
  lang,
  open,
  listening,
  speaking,
  ease,
  buttonRef,
  onToggle,
}: VoiceLauncherButtonProps) {
  return (
    <motion.button
      ref={buttonRef}
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-controls="vaidrik-voice-panel"
      aria-label={
        open
          ? lang === "hi"
            ? "वॉइस एजेंट बंद करें"
            : "Close Vaidrik Voice Agent"
          : lang === "hi"
            ? "वॉइस एजेंट खोलें"
            : "Open Vaidrik Voice Agent"
      }
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.96 }}
      transition={{ duration: 0.16, ease }}
      className={cn(
        "relative flex min-h-12 items-center gap-2.5 rounded-full border px-4 py-2.5 text-sm font-bold shadow-[0_12px_28px_-8px_rgba(6,10,61,0.42)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#044ED7]",
        open
          ? "border-[#060A3D] bg-white text-[#060A3D] hover:bg-[#F3F6FD]"
          : "border-[#1B237E] bg-[#060A3D] text-white hover:bg-[#044ED7]"
      )}
    >
      <span
        className={cn(
          "relative flex h-7 w-7 items-center justify-center rounded-full",
          open ? "bg-[#060A3D] text-white" : "bg-[#FF6E00] text-white"
        )}
      >
        {open ? <X className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
        {listening && !open && (
          <span
            aria-hidden="true"
            className="vaidrik-pulse-ring pointer-events-none absolute inset-0 rounded-full border-2 border-[#FF6E00]"
          />
        )}
      </span>
      <span className="whitespace-nowrap">
        {lang === "hi" ? (open ? "बंद करें" : "आवाज़ से जाँचें") : open ? "Close Voice" : "Ask Vaidrik"}
      </span>
      {speaking && (
        <span className="vaidrik-eq ml-0.5" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      )}
    </motion.button>
  );
}
