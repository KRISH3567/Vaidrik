import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Camera, Loader2, Mic, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UI_COPY, type Lang } from "@/lib/i18n";
import { makeCompactDataUrl } from "@/lib/imagePrep";
import { cn } from "@/lib/utils";

interface StripPhotoDropboxProps {
  lang: Lang;
  evidenceDataUrl: string | null;
  extracting: boolean;
  onImageSelected: (file: File, previewDataUrl: string) => void;
  onOpenVoice?: () => void;
}

export function StripPhotoDropbox({
  lang,
  evidenceDataUrl,
  extracting,
  onImageSelected,
  onOpenVoice,
}: StripPhotoDropboxProps) {
  const t = UI_COPY[lang];
  const cameraRef = useRef<HTMLInputElement | null>(null);
  const uploadRef = useRef<HTMLInputElement | null>(null);
  const [dragOver, setDragOver] = useState(false);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    const preview = await makeCompactDataUrl(file);
    onImageSelected(file, preview);
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        void handleFile(e.dataTransfer.files?.[0]);
      }}
      className={cn(
        "relative overflow-hidden rounded border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)] px-4 py-4 transition-colors",
        dragOver && "border-[var(--bd-blue)] bg-[var(--bd-blue-tint)]"
      )}
    >
      {extracting && (
        <div
          aria-hidden="true"
          className="vaidrik-scan-beam pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-[#044ED7]/0 via-[#044ED7]/18 to-[#044ED7]/0"
        />
      )}
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => void handleFile(e.target.files?.[0])}
      />
      <input
        ref={uploadRef}
        type="file"
        accept="image/*"
        hidden
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => void handleFile(e.target.files?.[0])}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-[var(--ink-primary)]">{t.dropTitle}</p>
          <p className="mt-0.5 text-xs text-[var(--ink-muted)]">{t.dropSub}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() => cameraRef.current?.click()}
            disabled={extracting}
            size="sm"
            variant="primary"
          >
            {extracting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Camera className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {extracting ? t.readingPhoto : t.takePhoto}
          </Button>
          <Button
            variant="outline"
            onClick={() => uploadRef.current?.click()}
            disabled={extracting}
            size="sm"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            {t.pickGallery}
          </Button>
          {onOpenVoice && (
            <Button
              variant="outline"
              onClick={onOpenVoice}
              disabled={extracting}
              size="sm"
              aria-label={lang === "hi" ? "आवाज़ से जानकारी बोलें" : "Speak strip details using Voice Agent"}
            >
              <Mic className="h-3.5 w-3.5 text-[var(--bd-orange)]" aria-hidden="true" />
              {lang === "hi" ? "बोलें" : "Speak"}
            </Button>
          )}
        </div>
      </div>

      {evidenceDataUrl && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
          className="mt-3 flex items-center gap-3 border-t border-[var(--border-hairline)] pt-3"
        >
          <img
            src={evidenceDataUrl}
            alt="Attached strip or shop bill photo"
            className="photo-clean h-14 w-20 shrink-0 rounded border border-[var(--border-hairline)] object-cover"
          />
          <div className="text-xs text-[var(--ink-secondary)]">
            <p className="font-semibold text-[var(--ink-primary)]">
              {lang === "hi" ? "फोटो सेव हो गई — नीचे विवरण देखें" : "Photo saved for your slip"}
            </p>
            <p>{lang === "hi" ? "जाँच से पहले नाम और बैच नंबर मिला लें।" : "Make sure the name and Batch No. below match your strip."}</p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
