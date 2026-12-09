import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Volume2, VolumeX, X } from "lucide-react";
import { VaidrikMark } from "@/components/BatchProofMark";
import { VoiceLauncherButton } from "@/components/VoiceLauncherButton";
import { VoicePromptBar } from "@/components/VoicePromptBar";
import { VoiceReplyCard } from "@/components/VoiceReplyCard";
import { useDialogFocusTrap } from "@/hooks/useDialogFocusTrap";
import { useVoiceCapture } from "@/hooks/useVoiceCapture";
import { sendVoiceTranscript } from "@/lib/api";
import { speakBilingual, stopSpeech } from "@/lib/speech";
import type { Lang } from "@/lib/i18n";
import type { VoiceAssistResponse } from "@/types";

interface VoiceAssistantProps {
  lang: Lang;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onVoiceResult: (result: VoiceAssistResponse) => void;
}

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

export function VoiceAssistant({ lang, open, onOpenChange, onVoiceResult }: VoiceAssistantProps) {
  const [inputText, setInputText] = useState("");
  const [processing, setProcessing] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<VoiceAssistResponse | null>(null);

  const dialogRef = useRef<HTMLElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const launcherRef = useRef<HTMLButtonElement | null>(null);

  const stopSpeaking = useCallback(() => {
    stopSpeech();
    setSpeaking(false);
  }, []);

  const speakText = useCallback(
    (text: string) => {
      speakBilingual(text, lang, {
        rate: 0.96,
        onStart: () => setSpeaking(true),
        onEnd: () => setSpeaking(false),
        onUnsupported: () => setSpeaking(false),
      });
    },
    [lang]
  );

  const handleClose = useCallback(() => onOpenChange(false), [onOpenChange]);

  useDialogFocusTrap({
    open,
    dialogRef,
    initialFocusRef: inputRef,
    returnFocusRef: launcherRef,
    onClose: handleClose,
  });

  useEffect(() => () => stopSpeaking(), [stopSpeaking]);

  const handleCompletedResponse = useCallback(
    (res: VoiceAssistResponse) => {
      setLastResult(res);
      setStatusError(null);
      onVoiceResult(res);
      if (autoSpeak && res.spoken_reply) {
        speakText(res.spoken_reply);
      }
    },
    [autoSpeak, onVoiceResult, speakText]
  );

  const submitTranscript = useCallback(
    async (rawQuery: string) => {
      const cleaned = rawQuery.trim();
      if (!cleaned || processing) return;
      setProcessing(true);
      setStatusError(null);
      setInputText(cleaned);
      try {
        const res = await sendVoiceTranscript(cleaned, lang);
        handleCompletedResponse(res);
        setInputText("");
      } catch (err) {
        setStatusError(
          err instanceof Error
            ? err.message
            : lang === "hi"
              ? "वॉइस अनुरोध पूरा नहीं हो सका। कृपया टाइप करके फिर प्रयास करें।"
              : "Could not process voice request. Please type or try again."
        );
      } finally {
        setProcessing(false);
      }
    },
    [handleCompletedResponse, lang, processing]
  );

  const focusInput = useCallback(() => inputRef.current?.focus(), []);

  const {
    listening,
    recordingAudio,
    uploadingAudio,
    captureError,
    setCaptureError,
    toggleListening,
  } = useVoiceCapture({
    lang,
    onBeforeListen: stopSpeaking,
    onTranscript: submitTranscript,
    onAudioResult: handleCompletedResponse,
    onFocusInput: focusInput,
  });

  const busy = processing || uploadingAudio;
  const activeError = statusError || captureError;

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2.5 sm:bottom-5 sm:right-5">
      <AnimatePresence>
        {open && (
          <motion.section
            ref={dialogRef}
            id="vaidrik-voice-panel"
            role="dialog"
            aria-modal="true"
            tabIndex={-1}
            aria-label={lang === "hi" ? "वैद्रिक वॉइस एजेंट" : "Vaidrik Voice Agent"}
            style={{ transformOrigin: "bottom right" }}
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.22, ease: EASE_OUT }}
            className="flex max-h-[calc(100dvh-6.25rem)] w-[min(calc(100vw-2rem),384px)] flex-col overflow-hidden rounded-lg border border-[var(--border-strong)] bg-white shadow-[0_18px_46px_-14px_rgba(6,10,61,0.28)] focus:outline-none"
          >
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 bg-[#060A3D] px-4 py-3 text-white">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-white/10">
                  <VaidrikMark className="h-5 w-5" inverted />
                </span>
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-bold leading-tight tracking-tight">
                    <span>{lang === "hi" ? "वैद्रिक वॉइस एजेंट" : "Vaidrik Voice Agent"}</span>
                    <span className="rounded bg-[#FF6E00] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                      {lang === "hi" ? "बोलें" : "LIVE"}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#C8D0F0]">
                    {lang === "hi"
                      ? "दवा का नाम, बैच या शरीर पर असर पूछें"
                      : "Speak a strip batch, price, or body question"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    const next = !autoSpeak;
                    setAutoSpeak(next);
                    if (!next) stopSpeaking();
                  }}
                  aria-label={autoSpeak ? "Mute spoken voice replies" : "Enable spoken voice replies"}
                  title={autoSpeak ? "Auto-speak on" : "Muted"}
                  className="inline-flex h-8 w-8 items-center justify-center rounded text-[#C8D0F0] transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  {autoSpeak ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label={lang === "hi" ? "वॉइस पैनल बंद करें" : "Close voice assistant"}
                  className="inline-flex h-8 w-8 items-center justify-center rounded text-[#C8D0F0] transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              <VoicePromptBar
                lang={lang}
                busy={busy}
                listening={listening}
                speaking={speaking}
                recordingAudio={recordingAudio}
                inputText={inputText}
                inputRef={inputRef}
                onInputChange={(next) => {
                  setInputText(next);
                  if (captureError) setCaptureError(null);
                }}
                onToggleListening={toggleListening}
                onSubmitText={(q) => void submitTranscript(q)}
              />

              {activeError && (
                <div
                  role="alert"
                  className="rounded-md border border-[var(--status-caution-border)] bg-[var(--status-caution-bg)] px-3 py-2 text-xs text-[var(--status-caution)]"
                >
                  {activeError}
                </div>
              )}

              <VoiceReplyCard
                lang={lang}
                result={lastResult}
                speaking={speaking}
                ease={EASE_OUT}
                onSpeak={speakText}
                onStopSpeaking={stopSpeaking}
                onMobileClose={() => {
                  if (window.innerWidth < 640) handleClose();
                }}
              />
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      <VoiceLauncherButton
        lang={lang}
        open={open}
        listening={listening}
        speaking={speaking}
        ease={EASE_OUT}
        buttonRef={launcherRef}
        onToggle={() => onOpenChange(!open)}
      />
    </div>
  );
}
