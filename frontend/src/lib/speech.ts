import type { Lang } from "@/lib/i18n";

interface SpeakHandlers {
  rate?: number;
  startTimeoutMs?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onUnsupported?: () => void;
}

export function isSpeechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function stopSpeech(): void {
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function speakBilingual(text: string, lang: Lang, handlers: SpeakHandlers = {}): () => void {
  if (!text.trim() || !isSpeechSupported()) {
    handlers.onUnsupported?.();
    return () => undefined;
  }
  window.speechSynthesis.cancel();

  let started = false;
  let timerId: number | null = null;
  const clear = () => {
    if (timerId !== null) {
      window.clearTimeout(timerId);
      timerId = null;
    }
  };

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang === "hi" ? "hi-IN" : "en-IN";
  utterance.rate = handlers.rate ?? 0.95;

  const voices = window.speechSynthesis.getVoices();
  const preferred =
    voices.find((v) => v.lang.toLowerCase().startsWith(lang === "hi" ? "hi" : "en-in")) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(lang === "hi" ? "hi" : "en"));
  if (preferred) utterance.voice = preferred;

  utterance.onstart = () => {
    started = true;
    clear();
    handlers.onStart?.();
  };
  utterance.onend = () => {
    clear();
    handlers.onEnd?.();
    if (!started) handlers.onUnsupported?.();
  };
  utterance.onerror = () => {
    clear();
    handlers.onEnd?.();
    handlers.onUnsupported?.();
  };

  window.speechSynthesis.speak(utterance);

  if (handlers.startTimeoutMs && handlers.startTimeoutMs > 0) {
    timerId = window.setTimeout(() => {
      if (!started && !window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
        handlers.onEnd?.();
        handlers.onUnsupported?.();
      }
    }, handlers.startTimeoutMs);
  }

  return clear;
}
