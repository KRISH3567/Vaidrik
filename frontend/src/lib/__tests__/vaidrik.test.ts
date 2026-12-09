import { describe, expect, it } from "vitest";
import { getBodyEffectProfile, MEDICINE_CATEGORIES } from "@/lib/bodyEffects";
import { UI_COPY } from "@/lib/i18n";
import { findAmbiguousBatchChars } from "@/lib/imagePrep";
import { buildWhatsAppSummary, toneBadgeClass } from "@/lib/verdictShare";
import type { VerifyRequest, VerifyResponse } from "@/types";

describe("Vaidrik domain utilities & bilingual parity", () => {
  it("detects glare lookalike characters O/0, I/1, S/5, B/8 on batch stamps", () => {
    const matches = findAmbiguousBatchChars("A20I5B");
    expect(matches).toEqual([
      { ch: "0", idx: 2, swap: "O" },
      { ch: "I", idx: 3, swap: "1" },
      { ch: "5", idx: 4, swap: "S" },
      { ch: "B", idx: 5, swap: "8" },
    ]);
    expect(findAmbiguousBatchChars("L")).toEqual([{ ch: "L", idx: 0, swap: "1" }]);
    expect(findAmbiguousBatchChars("XYZ")).toEqual([]);
  });

  it("maintains exact EN and HI translation key parity", () => {
    const enKeys = Object.keys(UI_COPY.en).sort();
    const hiKeys = Object.keys(UI_COPY.hi).sort();
    expect(hiKeys).toEqual(enKeys);
    for (const key of enKeys) {
      expect(String(UI_COPY.en[key as keyof typeof UI_COPY.en]).trim().length).toBeGreaterThan(0);
      expect(String(UI_COPY.hi[key as keyof typeof UI_COPY.hi]).trim().length).toBeGreaterThan(0);
    }
  });

  it("resolves accurate organ safety advice across medicines & status", () => {
    const paracetamol = getBodyEffectProfile("Dolo-650", "Paracetamol 650 mg", "Flagged Batch / Overcharge");
    expect(paracetamol.safetyAdvice.alcohol.tone).toBe("unsafe");
    expect(paracetamol.safetyAdvice.liver.tone).toBe("caution");

    const telmisartan = getBodyEffectProfile("Telma-40", "Telmisartan 40 mg", "No Alert Found");
    expect(telmisartan.safetyAdvice.pregnancy.tone).toBe("unsafe");
    expect(MEDICINE_CATEGORIES.map((c) => c.id)).toEqual([
      "fever-pain",
      "bp-heart",
      "sugar-stomach",
      "infection-bones",
    ]);
  });

  it("formats actionable WhatsApp share summaries and tone badge classes", () => {
    const req: VerifyRequest = {
      medicine_name: "Atorva 20",
      salt_composition: "Atorvastatin 20 mg",
      manufacturer: "Zydus",
      batch_number: "ZYD9941K",
      expiry_date: "11/2028",
      mrp_printed: 210,
      units: 15,
      gst_percent: 12,
    };
    const verdict: VerifyResponse = {
      status: "Flagged Batch / Overcharge",
      headline: "Safe Batch — Charged Rs. 72.07 Over Govt Price Limit",
      plain_english_reason: "Price exceeded NPPA cap.",
      batch_scope_notice: "Batch-specific notice.",
      disclaimer: "Verify with pharmacist.",
      match_type: "none",
      normalized_batch_input: "ZYD9941K",
      expiry_status: "valid",
      expiry_message: "Not expired.",
      matched_alert: null,
      other_flagged_batches: [],
      price_forensics: {
        nppa_matched: true,
        formulation_label: "Atorvastatin 20 mg",
        notification_ref: "NPPA",
        ceiling_per_unit: 8.21,
        gst_percent: 12,
        units_evaluated: 15,
        legal_max_mrp: 137.93,
        mrp_printed: 210,
        overcharge_amount: 72.07,
        overcharge_percent: 52.2,
        overcharge_detected: true,
      },
      next_steps: [],
    };
    const enMsg = buildWhatsAppSummary("en", req, verdict, false, true, "https://vaidrik.onrender.com");
    expect(enMsg).toContain("72.07");
    expect(enMsg).toContain("1915");
    expect(toneBadgeClass("unsafe")).toContain("status-flagged");
    expect(toneBadgeClass("safe")).toContain("status-safe");
  });
});
