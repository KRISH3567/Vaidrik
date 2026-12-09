/** Glare-character substitution map for common aluminum blister misreads. */
export const GLARE_SWAPS: Record<string, string> = {
  "0": "O",
  O: "0",
  "1": "I",
  I: "1",
  L: "1",
  "5": "S",
  S: "5",
  "8": "B",
  B: "8",
};

export interface AmbiguousCharPosition {
  ch: string;
  idx: number;
  swap: string;
}

export function findAmbiguousBatchChars(batchNumber: string): AmbiguousCharPosition[] {
  return batchNumber
    .split("")
    .map((ch, idx) => ({ ch, idx, swap: GLARE_SWAPS[ch] || "" }))
    .filter((item) => item.swap !== "");
}

export function makeCompactDataUrl(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const src = typeof reader.result === "string" ? reader.result : "";
      const img = new Image();
      img.onload = () => {
        const maxSide = 720;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () => resolve(src);
      img.src = src;
    };
    reader.onerror = () => resolve("");
    reader.readAsDataURL(file);
  });
}
