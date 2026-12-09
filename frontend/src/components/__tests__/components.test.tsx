// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ScannerPanel } from "@/components/ScannerPanel";
import { VerdictReport } from "@/components/VerdictReport";
import { VoiceAssistant } from "@/components/VoiceAssistant";
import type { VerifyRequest, VerifyResponse } from "@/types";

afterEach(() => {
  cleanup();
});

const SAMPLE_FORM: VerifyRequest = {
  medicine_name: "Dolo-650",
  salt_composition: "Paracetamol 650 mg",
  manufacturer: "Micro Labs Ltd",
  batch_number: "DLP26O4A",
  expiry_date: "08/2028",
  mrp_printed: 33.76,
  units: 15,
  gst_percent: 12,
};

const SAMPLE_VERDICT: VerifyResponse = {
  status: "Flagged Batch / Overcharge",
  headline: "Failed Govt Lab Test: Do not take batch DLP2604A",
  plain_english_reason: "Dissolution test failure in September 2026 CDSCO NSQ list.",
  batch_scope_notice: "Applies strictly to batch DLP2604A.",
  disclaimer: "Check with your doctor.",
  match_type: "exact",
  normalized_batch_input: "DLP2604A",
  expiry_status: "valid",
  expiry_message: "Expiry date Aug 2028 is not expired.",
  matched_alert: {
    alert_id: "CDSCO-NSQ-2026-09-014",
    cdsco_list_month: "September 2026",
    lab_name: "Central Drugs Laboratory, Kolkata",
    gazette_ref: "CDSCO/NSQ/2026-09/Item-14",
    failure_category: "Dissolution Failure",
    technical_reason: "Failed IP dissolution test.",
    manufacturer: "Micro Labs Ltd",
    batch_number: "DLP2604A",
    alert_type: "NSQ",
  },
  other_flagged_batches: [],
  price_forensics: {
    nppa_matched: true,
    formulation_label: "Paracetamol 650 mg",
    notification_ref: "SO 1234",
    ceiling_per_unit: 2.01,
    gst_percent: 12,
    units_evaluated: 15,
    legal_max_mrp: 33.77,
    mrp_printed: 33.76,
    overcharge_amount: 0,
    overcharge_percent: 0,
    overcharge_detected: false,
  },
  next_steps: ["Do not eat pills from this exact batch."],
};

describe("Vaidrik UI components and dialog accessibility", () => {
  it("supports batch glare character swap, GST disclosure, and verification submit", () => {
    const onFormChange = vi.fn();
    const onRunVerify = vi.fn();

    render(
      <ScannerPanel
        lang="en"
        demos={[]}
        form={SAMPLE_FORM}
        extractionMeta={null}
        evidenceDataUrl={null}
        extracting={false}
        verifying={false}
        onFormChange={onFormChange}
        onSelectDemo={vi.fn()}
        onImageSelected={vi.fn()}
        onRunVerify={onRunVerify}
      />
    );

    const glareButton = screen.getByTitle("Replace O with 0");
    fireEvent.click(glareButton);
    expect(onFormChange).toHaveBeenCalledWith(expect.objectContaining({ batch_number: "DLP2604A" }));

    fireEvent.click(screen.getByRole("button", { name: /\+ Tax %/i }));
    expect(screen.getByLabelText(/Govt tax/i)).toBeTruthy();

    const submitBtn = screen.getByRole("button", { name: /check safety/i });
    const formEl = submitBtn.closest("form");
    expect(formEl).toBeTruthy();
    fireEvent.submit(formEl!);
    expect(onRunVerify).toHaveBeenCalledTimes(1);
  });

  it("renders bilingual unsafe verdict details and proof action buttons", () => {
    const onSaveToCabinet = vi.fn();
    const onDownloadPdf = vi.fn();

    render(
      <VerdictReport
        lang="hi"
        verdict={SAMPLE_VERDICT}
        form={{ ...SAMPLE_FORM, batch_number: "DLP2604A" }}
        savingCabinet={false}
        savedToCabinet={false}
        downloadingPdf={false}
        onSaveToCabinet={onSaveToCabinet}
        onDownloadPdf={onDownloadPdf}
      />
    );

    expect(screen.getByText("असुरक्षित — न खाएँ")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /दवा पेटी में सेव करें/i }));
    fireEvent.click(screen.getByRole("button", { name: /दुकान सबूत डाउनलोड/i }));
    expect(onSaveToCabinet).toHaveBeenCalledTimes(1);
    expect(onDownloadPdf).toHaveBeenCalledTimes(1);
  });

  it("enforces modal aria semantics, Tab/Shift+Tab focus wrap, and Escape close in VoiceAssistant", () => {
    const onOpenChange = vi.fn();
    render(
      <VoiceAssistant
        lang="en"
        open={true}
        onOpenChange={onOpenChange}
        onVoiceResult={vi.fn()}
      />
    );

    const dialog = screen.getByRole("dialog", { name: "Vaidrik Voice Agent" });
    expect(dialog.getAttribute("aria-modal")).toBe("true");

    const focusables = Array.from(
      dialog.querySelectorAll<HTMLElement>("button:not([disabled]), input:not([disabled])")
    );
    expect(focusables.length).toBeGreaterThanOrEqual(4);

    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    last.focus();
    expect(document.activeElement).toBe(last);
    fireEvent.keyDown(window, { key: "Tab" });
    expect(document.activeElement).toBe(first);

    first.focus();
    fireEvent.keyDown(window, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(last);

    fireEvent.keyDown(window, { key: "Escape" });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
