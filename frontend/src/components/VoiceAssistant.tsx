import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Loader2, Mic, MicOff, Send, Sparkles, Volume2, VolumeX, X } from "lucide-react";
import { VaidrikMark } from "@/components/BatchProofMark";
import { sendVoiceAudio, sendVoiceTranscript } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { Lang } from "@/lib/i18n";
import type { VoiceAssistResponse } from "@/types";

interface VoiceAssistantProps {
  lang: Lang;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onVoiceResult: (result: VoiceAssistResponse) => void;
}

interface SpeechRecLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

export function VoiceAssistant({ lang, open, onOpenChange, onVoiceResult }: VoiceAssistantProps) {
  const [inputText, setInputText] = useState("");
  const [listening, setListening] = useState(false);
  const [recordingAudio, setRecordingAudio] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<VoiceAssistResponse | null>(null);

  const recognitionRef = useRef<SpeechRecLike | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const stopSpeaking = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }, []);

  const speakText = useCallback(
    (text: string) => {
      if (!text.trim() || typeof window === "undefined" || !("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang === "hi" ? "hi-IN" : "en-IN";
      utter.rate = 0.96;
      const voices = window.speechSynthesis.getVoices();
      const match =
        voices.find((v) => v.lang.toLowerCase().startsWith(lang === "hi" ? "hi" : "en-in")) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(lang === "hi" ? "hi" : "en"));
      if (match) utter.voice = match;
      utter.onstart = () => setSpeaking(true);
      utter.onend = () => setSpeaking(false);
      utter.onerror = () => setSpeaking(false);
      window.speechSynthesis.speak(utter);
    },
    [lang]
  );

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    return () => {
      stopSpeaking();
      recognitionRef.current?.stop();
      streamRef.current?.getTracks().forEach((t) => t.stop());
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

  const stopAudioRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    setRecordingAudio(false);
    setListening(false);
  }, []);

  const startMediaFallback = useCallback(async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setStatusError(
        lang === "hi"
          ? "इस ब्राउज़र में लाइव माइक उपलब्ध नहीं है — नीचे टाइप करें या तुरंत उदाहरण चुनें।"
          : "Live mic is unavailable in this browser — type a question or tap an example below."
      );
      inputRef.current?.focus();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const chunks: BlobPart[] = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        if (chunks.length === 0) return;
        const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
        setProcessing(true);
        try {
          const res = await sendVoiceAudio(blob, lang);
          handleCompletedResponse(res);
        } catch (err) {
          setStatusError(err instanceof Error ? err.message : "Audio check failed.");
        } finally {
          setProcessing(false);
        }
      };

      recorder.start();
      setRecordingAudio(true);
      setListening(true);
      setStatusError(null);
    } catch {
      setListening(false);
      setRecordingAudio(false);
      setStatusError(
        lang === "hi"
          ? "माइक की अनुमति नहीं मिली। आप नीचे दवा और बैच टाइप कर सकते हैं।"
          : "Mic access was blocked. You can still type your medicine and batch below."
      );
      inputRef.current?.focus();
    }
  }, [handleCompletedResponse, lang]);

  const toggleListening = () => {
    stopSpeaking();
    setStatusError(null);

    if (recordingAudio) {
      stopAudioRecording();
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecLike;
      webkitSpeechRecognition?: new () => SpeechRecLike;
    };
    const SpeechRecCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRecCtor) {
      void startMediaFallback();
      return;
    }

    try {
      const rec = new SpeechRecCtor();
      rec.lang = lang === "hi" ? "hi-IN" : "en-IN";
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      recognitionRef.current = rec;

      rec.onresult = (ev) => {
        const spokenWords = ev.results?.[0]?.[0]?.transcript || "";
        setListening(false);
        if (spokenWords.trim()) {
          void submitTranscript(spokenWords);
        }
      };

      rec.onerror = (ev) => {
        setListening(false);
        if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
          setStatusError(
            lang === "hi"
              ? "माइक की अनुमति बंद है — नीचे टाइप करें या उदाहरण दबाएँ।"
              : "Mic permission is blocked — type your question or tap an example below."
          );
        } else {
          void startMediaFallback();
        }
      };

      rec.onend = () => {
        setListening(false);
      };

      setListening(true);
      rec.start();
    } catch {
      void startMediaFallback();
    }
  };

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
                  disabled={processing}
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
                  {processing ? (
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
                      {processing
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
                  onChange={(e) => setInputText(e.target.value)}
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
                  disabled={processing || !inputText.trim()}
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
                      disabled={processing}
                      onClick={() => void submitTranscript(prompt)}
                      className="pressable rounded border border-[var(--border-hairline)] bg-[var(--bg-inset)] px-2.5 py-1.5 text-left text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[#044ED7] hover:bg-white cursor-pointer disabled:opacity-50"
                    >
                      “{prompt}”
                    </button>
                  ))}
                </div>
              </div>

              {statusError && (
                <div
                  role="alert"
                  className="rounded-md border border-[var(--status-caution-border)] bg-[var(--status-caution-bg)] px-3 py-2 text-xs text-[var(--status-caution)]"
                >
                  {statusError}
                </div>
              )}

              {/* Grounded reply card */}
              <AnimatePresence mode="wait">
                {lastResult && (
                  <motion.div
                    key={`${lastResult.intent}-${lastResult.transcript}-${lastResult.action_label}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2, ease: EASE_OUT }}
                    className="rounded-md border border-[#D4DCF4] bg-[#F4F7FF] p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded bg-[#060A3D] px-2 py-0.5 text-[11px] font-bold text-white">
                        <Sparkles className="h-3 w-3 text-[#FF6E00]" />
                        {lastResult.action_label}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                          {lastResult.source === "gemini" ? "Gemini Voice" : "Smart Voice"}
                        </span>
                        <button
                          type="button"
                          onClick={() => (speaking ? stopSpeaking() : speakText(lastResult.spoken_reply))}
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

                    {lastResult.transcript && (
                      <p className="mt-1.5 text-[11px] text-[var(--ink-muted)]">
                        {lang === "hi" ? "आपने पूछा: " : "Heard: "}
                        <span className="font-medium text-[var(--ink-secondary)]">“{lastResult.transcript}”</span>
                      </p>
                    )}

                    <p className="mt-1 text-sm font-medium leading-relaxed text-[#060A3D]">
                      {lastResult.spoken_reply}
                    </p>

                    {lastResult.verdict && (
                      <a
                        href="#workbench-verdict"
                        onClick={() => {
                          if (window.innerWidth < 640) onOpenChange(false);
                        }}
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
          </motion.section>
        )}
      </AnimatePresence>

      {/* Floating Launcher Pill */}
      <motion.button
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
