import type {
  BulletinItem,
  CabinetItem,
  DemoPreset,
  SearchResponse,
  StripExtractionResult,
  VerifyRequest,
  VerifyResponse,
  VoiceAssistResponse,
} from "@/types";

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");
const DEVICE_KEY = "batchproof_device_id";
const DEFAULT_TIMEOUT_MS = 25000;

async function fetchWithTimeout(
  url: string,
  init?: RequestInit,
  timeoutMs: number = DEFAULT_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new Error("Request timed out — please check your connection and try again.");
    }
    throw err;
  } finally {
    window.clearTimeout(timer);
  }
}

export function getDeviceId(): string {
  try {
    const existing = window.localStorage.getItem(DEVICE_KEY);
    if (existing && existing.length >= 6) return existing;
    const generated =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? `bp-${crypto.randomUUID().slice(0, 12)}`
        : `bp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    window.localStorage.setItem(DEVICE_KEY, generated);
    return generated;
  } catch {
    return "bp-session-device";
  }
}

async function parseJsonOrThrow<T>(resp: Response): Promise<T> {
  if (!resp.ok) {
    let message = `Request failed (${resp.status})`;
    try {
      const errBody = await resp.json();
      if (errBody?.detail?.error?.message) message = errBody.detail.error.message;
      else if (typeof errBody?.detail === "string") message = errBody.detail;
    } catch {
      // keep default HTTP status message
    }
    throw new Error(message);
  }
  return (await resp.json()) as T;
}

export async function fetchDemos(): Promise<DemoPreset[]> {
  const resp = await fetchWithTimeout(`${API_BASE}/api/demos`);
  const data = await parseJsonOrThrow<{ demos: DemoPreset[] }>(resp);
  return data.demos;
}

export async function extractStripImage(file: File): Promise<StripExtractionResult> {
  const form = new FormData();
  form.append("file", file);
  const resp = await fetchWithTimeout(`${API_BASE}/api/extract`, { method: "POST", body: form }, 30000);
  return parseJsonOrThrow<StripExtractionResult>(resp);
}

export async function verifyMedicineBatch(payload: VerifyRequest): Promise<VerifyResponse> {
  const resp = await fetchWithTimeout(`${API_BASE}/api/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<VerifyResponse>(resp);
}

export async function sendVoiceTranscript(transcript: string, lang: "en" | "hi"): Promise<VoiceAssistResponse> {
  const resp = await fetchWithTimeout(`${API_BASE}/api/voice-assist`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ transcript, lang }),
  }, 30000);
  return parseJsonOrThrow<VoiceAssistResponse>(resp);
}

export async function sendVoiceAudio(audioBlob: Blob, lang: "en" | "hi"): Promise<VoiceAssistResponse> {
  const form = new FormData();
  const ext = audioBlob.type.includes("mp4") ? "m4a" : audioBlob.type.includes("ogg") ? "ogg" : "webm";
  form.append("file", audioBlob, `voice.${ext}`);
  const resp = await fetchWithTimeout(`${API_BASE}/api/voice-audio?lang=${encodeURIComponent(lang)}`, {
    method: "POST",
    body: form,
  }, 30000);
  return parseJsonOrThrow<VoiceAssistResponse>(resp);
}

export async function searchMedicines(query: string): Promise<SearchResponse> {
  const resp = await fetchWithTimeout(`${API_BASE}/api/search?q=${encodeURIComponent(query)}`);
  return parseJsonOrThrow<SearchResponse>(resp);
}

export async function fetchBulletins(): Promise<BulletinItem[]> {
  const resp = await fetchWithTimeout(`${API_BASE}/api/bulletins`);
  const data = await parseJsonOrThrow<{ bulletins: BulletinItem[] }>(resp);
  return data.bulletins;
}

export async function fetchCabinet(deviceId: string): Promise<CabinetItem[]> {
  const resp = await fetchWithTimeout(`${API_BASE}/api/cabinet?device_id=${encodeURIComponent(deviceId)}`);
  const data = await parseJsonOrThrow<{ items: CabinetItem[] }>(resp);
  return data.items;
}

export async function saveToCabinet(payload: {
  device_id: string;
  medicine_name: string;
  salt_composition: string;
  manufacturer: string;
  batch_number: string;
  expiry_date: string;
  mrp_printed: number | null;
  units: number;
}): Promise<{ id: number; status: string; headline: string }> {
  const resp = await fetchWithTimeout(`${API_BASE}/api/cabinet`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow(resp);
}

export async function deleteCabinetItem(itemId: number, deviceId: string): Promise<void> {
  const resp = await fetchWithTimeout(`${API_BASE}/api/cabinet/${itemId}?device_id=${encodeURIComponent(deviceId)}`, {
    method: "DELETE",
  });
  await parseJsonOrThrow(resp);
}

export async function simulateCabinetRecall(deviceId: string): Promise<{
  simulated_alert_id: string;
  simulated_batch: string;
  flagged_cabinet_items: number;
  items: CabinetItem[];
}> {
  const resp = await fetchWithTimeout(`${API_BASE}/api/cabinet/simulate-recall?device_id=${encodeURIComponent(deviceId)}`, {
    method: "POST",
  });
  return parseJsonOrThrow(resp);
}

export async function downloadReportPdf(payload: {
  medicine_name: string;
  salt_composition: string;
  manufacturer: string;
  batch_number: string;
  expiry_date: string;
  mrp_printed: number | null;
  units: number;
  evidence_image_data_url?: string | null;
}): Promise<void> {
  const resp = await fetchWithTimeout(`${API_BASE}/api/report/pdf`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }, 30000);
  if (!resp.ok) {
    throw new Error(`Could not generate PDF (${resp.status})`);
  }
  const blob = await resp.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Vaidrik_${payload.batch_number || "Report"}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
