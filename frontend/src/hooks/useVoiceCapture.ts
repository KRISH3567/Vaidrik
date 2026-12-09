import { useCallback, useEffect, useRef, useState } from "react";
import { sendVoiceAudio } from "@/lib/api";
import type { Lang } from "@/lib/i18n";
import type { VoiceAssistResponse } from "@/types";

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

interface UseVoiceCaptureOptions {
  lang: Lang;
  onTranscript: (transcript: string) => Promise<void>;
  onAudioResult: (res: VoiceAssistResponse) => void;
  onBeforeListen: () => void;
  onFocusInput: () => void;
}

export function useVoiceCapture({
  lang,
  onTranscript,
  onAudioResult,
  onBeforeListen,
  onFocusInput,
}: UseVoiceCaptureOptions) {
  const [listening, setListening] = useState(false);
  const [recordingAudio, setRecordingAudio] = useState(false);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [captureError, setCaptureError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecLike | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const stopAudioRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    setRecordingAudio(false);
    setListening(false);
  }, []);

  const startMediaFallback = useCallback(async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setCaptureError(
        lang === "hi"
          ? "इस ब्राउज़र में लाइव माइक उपलब्ध नहीं है — नीचे टाइप करें या तुरंत उदाहरण चुनें।"
          : "Live mic is unavailable in this browser — type a question or tap an example below."
      );
      onFocusInput();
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
        setUploadingAudio(true);
        try {
          const res = await sendVoiceAudio(blob, lang);
          setCaptureError(null);
          onAudioResult(res);
        } catch (err) {
          setCaptureError(err instanceof Error ? err.message : "Audio check failed.");
        } finally {
          setUploadingAudio(false);
        }
      };

      recorder.start();
      setRecordingAudio(true);
      setListening(true);
      setCaptureError(null);
    } catch {
      setListening(false);
      setRecordingAudio(false);
      setCaptureError(
        lang === "hi"
          ? "माइक की अनुमति नहीं मिली। आप नीचे दवा और बैच टाइप कर सकते हैं।"
          : "Mic access was blocked. You can still type your medicine and batch below."
      );
      onFocusInput();
    }
  }, [lang, onAudioResult, onFocusInput]);

  const toggleListening = useCallback(() => {
    onBeforeListen();
    setCaptureError(null);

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
          void onTranscript(spokenWords);
        }
      };
      rec.onerror = (ev) => {
        setListening(false);
        if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
          setCaptureError(
            lang === "hi"
              ? "माइक की अनुमति बंद है — नीचे टाइप करें या उदाहरण दबाएँ।"
              : "Mic permission is blocked — type your question or tap an example below."
          );
        } else {
          void startMediaFallback();
        }
      };
      rec.onend = () => setListening(false);

      setListening(true);
      rec.start();
    } catch {
      void startMediaFallback();
    }
  }, [lang, listening, onBeforeListen, onTranscript, recordingAudio, startMediaFallback, stopAudioRecording]);

  return {
    listening,
    recordingAudio,
    uploadingAudio,
    captureError,
    setCaptureError,
    toggleListening,
  };
}
