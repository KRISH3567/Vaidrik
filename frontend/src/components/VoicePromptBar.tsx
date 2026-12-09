import type { RefObject } from "react";
import { Loader2, Mic, MicOff, Send } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Lang } from "@/lib/i18n";

interface VoicePromptBarProps {
  lang: Lang;
  busy: boolean;
  listening: boolean;
  speaking: boolean;
  recordingAudio: boolean;
  inputText: string;
  inputRef: RefObject<HTMLInputElement | null>;
  onInputChange: (next: string) => void;
  onToggleListening: () => void;
  onSubmitText: (query: string) => void;
}

export function VoicePromptBar({
  lang,
  busy,
  listening,
  speaking,
  recordingAudio,
  inputText,
  inputRef,
  onInputChange,
  onToggleListening,
  onSubmitText,
}: VoicePromptBarProps) {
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

  const statusText = busy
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
        : "Tap mic to speak, or type below";

  return (
    <>
      <div className="flex items-center gap-3 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-inset)] p-3">
        <button
          type="button"
          onClick={onToggleListening}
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
            "pressable relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#044ED7]",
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
            <p className="text-xs font-bold text-[#060A3D]">{statusText}</p>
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
            {lang === "hi" ? 'उदाहरण: "Dolo 650 बैच DLP2604A चेक करें"' : 'Example: "Check Dolo-650 batch DLP2604A"'}
          </p>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmitText(inputText);
        }}
        className="flex items-center gap-2"
      >
        <input
          ref={inputRef}
          type="text"
          value={inputText}
          onChange={(e) => onInputChange(e.target.value)}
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
              onClick={() => onSubmitText(prompt)}
              className="pressable rounded border border-[var(--border-hairline)] bg-[var(--bg-inset)] px-2.5 py-1.5 text-left text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[#044ED7] hover:bg-white cursor-pointer disabled:opacity-50"
            >
              “{prompt}”
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
