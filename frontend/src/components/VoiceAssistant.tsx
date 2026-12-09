import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Mic, MicOff, Send, Volume2, VolumeX, X } from "lucide-react";
import { VaidrikMark } from "@/components/BatchProofMark";
import { VoiceReplyCard } from "@/components/VoiceReplyCard";
import { useVoiceCapture } from "@/hooks/useVoiceCapture";
import { sendVoiceTranscript } from "@/lib/api";
import { speakBilingual, stopSpeech } from "@/lib/speech";
import { cn } from "@/lib/utils";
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

  const inputRef = useRef<HTMLInputElement | null>(null);
  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const wasOpenRef = useRef(false);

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

  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") onOpenChange(false);
      };
      window.addEventListener("keydown", onKeyDown);
      return () => {
        window.clearTimeout(timer);
        window.removeEventListener("keydown", onKeyDown);
      };
    }
    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      launcherRef.current?.focus();
    }
    return undefined;
  }, [open, onOpenChange]);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, [stopSpeaking]);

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

  const focusInput = useCallback(() => {
    inputRef.current?.focus();
  }, []);

  const {
    listening,
    recordingAudio,
    uploadingAudio,
    captureError,
    setCaptureError,
    toggleListening,
  } = useVoiceCapture({
    lang,
    onTranscript: submitTranscript,
    onAudioResult: handleCompletedResponse,
    onBeforeListen: () => {
      stopSpeaking();
      setStatusError(null);
    },
    onFocusInput: focusInput,
  });

  const busy = processing || uploadingAudio;
  const activeError = statusError || captureError;

  const quickPrompts =
    lang === "hi"
      ? [
          "Check Dolo-650 batch DLP2604A 15 tablets Rs 33.76",
          "Check Atorva 20 batch ZYD9941K 15 tablets Rs 210",
          "क्या पैरासिटामोल लिवर के लिए सुरक्षित है?",
        ]
      : [
          "Check Dolo-650 batch DLP2604A 15 tablets Rs 33.76",
          "Check Atorva 20 batch ZYD9941K 15 tablets Rs 210",
          "Is paracetamol safe for my liver?",
        ];

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2.5 sm:bottom-5 sm:right-5">
      <AnimatePresence>
        {open && (
          <motion.section
            id="vaidrik-voice-panel"
            role="dialog"
            aria-label={lang === "hi" ? "वैद्रिक वॉइस एजेंट" : "Vaidrik Voice Agent"}
            style={{ transformOrigin: "bottom right" }}
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.22, ease: EASE_OUT }}
            className="flex max-h-[calc(100dvh-6.25rem)] w-[min(calc(100vw-2rem),384px)] flex-col overflow-hidden rounded-lg border border-[var(--border-strong)] bg-white shadow-[0_18px_46px_-14px_rgba(6,10,61,0.28)]"
          >
            {/* Header */}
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
                  onClick={() => onOpenChange(false)}
                  aria-label={lang === "hi" ? "वॉइस पैनल बंद करें" : "Close voice assistant"}
                  className="inline-flex h-8 w-8 items-center justify-center rounded text-[#C8D0F0] transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {/* Mic capture bar */}
              <div className="flex items-center gap-3 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-inset)] p-3">
                <button
                  type="button"
                  onClick={toggleListening}
                  disabled={busy}
                  aria-pressed={listening}
                  aria-label={
                    listening
                      ? lang === "hi"
                        ? "सुनना रोकें"
                        : "Stop listening"
                      : lang === "hi"
                        ? "माइक चालू करें"
                        : "Start listening"
                  }
                  className={cn(
                    "pressable relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white transition-colors cursor-pointer disabled:opacity-60",
                    listening ? "bg-[#C93B17]" : "bg-[#044ED7] hover:bg-[#060A3D]"
                  )}
                >
                  {busy ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : listening ? (
                    <MicOff className="h-5 w-5" />
                  ) : (
                    <Mic className="h-5 w-5" />
                  )}
                  {listening && (
                    <span
                      aria-hidden="true"
                      className="vaidrik-pulse-ring pointer-events-none absolute inset-0 rounded-full border-2 border-[#FF6E00]"
                    />
                  )}
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-[#060A3D]">
                      {busy
                        ? lang === "hi"
                          ? "वैद्रिक जाँच रहा है..."
                          : "Checking safety & price..."
                        : listening
                          ? recordingAudio
                            ? lang === "hi"
                              ? "ऑडियो रिकॉर्ड हो रहा है — भेजने के लिए दबाएँ"
                              : "Recording audio — tap mic to send"
                            : lang === "hi"
                              ? "अभी सुन रहा हूँ — बोलिए..."
                              : "Listening now — speak clearly..."
                          : lang === "hi"
                            ? "माइक दबाकर बोलें या नीचे लिखें"
                            : "Tap mic to speak, or type below"}
                    </p>
                    {(listening || speaking) && (
                      <span className="vaidrik-eq" aria-hidden="true">
                        <span />
                        <span />
                        <span />
                        <span />
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[11px] text-[var(--ink-secondary)]">
                    {lang === "hi"
                      ? 'उदाहरण: "Dolo 650 बैच DLP2604A चेक करें"'
                      : 'Example: "Check Dolo-650 batch DLP2604A"'}
                  </p>
                </div>
              </div>

              {/* Typed voice command form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void submitTranscript(inputText);
                }}
                className="flex items-center gap-2"
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={inputText}
                  onChange={(e) => {
                    setInputText(e.target.value);
                    if (captureError) setCaptureError(null);
                  }}
                  placeholder={
                    lang === "hi"
                      ? "जैसे: Atorva 20 बैच ZYD9941K 210 रुपये"
                      : "e.g. Check Atorva 20 batch ZYD9941K Rs 210"
                  }
                  aria-label={lang === "hi" ? "वॉइस या टेक्स्ट सवाल लिखें" : "Type a medicine or body question"}
                  className="h-11 min-w-0 flex-1 rounded-md border border-[var(--border-strong)] bg-white px-3 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[#044ED7] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={busy || !inputText.trim()}
                  aria-label={lang === "hi" ? "भेजें" : "Ask Vaidrik"}
                  className="pressable inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#044ED7] text-white transition-colors hover:bg-[#060A3D] disabled:opacity-45 cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>

              {/* Quick 1-tap voice chips */}
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                  {lang === "hi" ? "त्वरित आवाज़ सवाल" : "Try saying"}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {quickPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      disabled={busy}
                      onClick={() => void submitTranscript(prompt)}
                      className="pressable rounded border border-[var(--border-hairline)] bg-[var(--bg-inset)] px-2.5 py-1.5 text-left text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[#044ED7] hover:bg-white cursor-pointer disabled:opacity-50"
                    >
                      “{prompt}”
                    </button>
                  ))}
                </div>
              </div>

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
                  if (window.innerWidth < 640) onOpenChange(false);
                }}
              />
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Floating Launcher Pill */}
      <motion.button
        ref={launcherRef}
        type="button"
        onClick={() => onOpenChange(!open)}
        aria-expanded={open}
        aria-controls="vaidrik-voice-panel"
        aria-label={open ? (lang === "hi" ? "वॉइस एजेंट बंद करें" : "Close Vaidrik Voice Agent") : lang === "hi" ? "वॉइस एजेंट खोलें" : "Open Vaidrik Voice Agent"}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.96 }}
        transition={{ duration: 0.16, ease: EASE_OUT }}
        className={cn(
          "relative flex min-h-12 items-center gap-2.5 rounded-full border px-4 py-2.5 text-sm font-bold shadow-[0_12px_28px_-8px_rgba(6,10,61,0.42)] transition-colors cursor-pointer",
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
    </div>
  );
}
