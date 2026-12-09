export type VerdictStatus = "No Alert Found" | "Check Needed" | "Flagged Batch / Overcharge";

export interface FieldConfidence {
  field: string;
  value: string;
  confidence: number;
  needs_review: boolean;
  ambiguous_chars: string[];
}

export interface StripExtractionResult {
  source: "gemini" | "offline_fallback" | "demo_preset";
  model_used: string;
  medicine_name: string;
  salt_composition: string;
  manufacturer: string;
  batch_number: string;
  expiry_date: string;
  mrp_printed: number | null;
  units: number;
  gst_percent: number;
  pack_type: string;
  confidence_notes: string[];
  fields: FieldConfidence[];
}

export interface DemoPreset {
  id: string;
  label: string;
  tag: string;
  summary: string;
  extraction: StripExtractionResult;
}

export interface VerifyRequest {
  medicine_name: string;
  salt_composition: string;
  manufacturer: string;
  batch_number: string;
  expiry_date: string;
  mrp_printed: number | null;
  units: number;
  gst_percent: number;
}

export interface LabProof {
  alert_id: string;
  cdsco_list_month: string;
  lab_name: string;
  gazette_ref: string;
  failure_category: string;
  technical_reason: string;
  manufacturer: string;
  batch_number: string;
  alert_type: "NSQ" | "SPURIOUS";
}

export interface PriceForensics {
  nppa_matched: boolean;
  formulation_label: string;
  notification_ref: string;
  ceiling_per_unit: number | null;
  gst_percent: number;
  units_evaluated: number;
  legal_max_mrp: number | null;
  mrp_printed: number | null;
  overcharge_amount: number | null;
  overcharge_percent: number | null;
  overcharge_detected: boolean;
}

export interface VerifyResponse {
  status: VerdictStatus;
  headline: string;
  plain_english_reason: string;
  batch_scope_notice: string;
  disclaimer: string;
  match_type: "exact" | "homoglyph_normalized" | "brand_other_batches" | "none";
  normalized_batch_input: string;
  expiry_status: "valid" | "expired" | "unknown";
  expiry_message: string;
  matched_alert: LabProof | null;
  other_flagged_batches: string[];
  price_forensics: PriceForensics | null;
  next_steps: string[];
}

export interface SearchAlertRow {
  alert_id: string;
  medicine_name: string;
  salt_composition: string;
  manufacturer: string;
  batch_number: string;
  expiry_date: string;
  alert_type: "NSQ" | "SPURIOUS";
  failure_category: string;
  plain_english_summary: string;
  technical_reason: string;
  cdsco_list_month: string;
  lab_name: string;
  gazette_ref: string;
}

export interface SearchResponse {
  query: string;
  has_flagged_batches: boolean;
  verdict_badge: "YES" | "NO";
  summary: string;
  batch_scope_notice: string;
  alerts: SearchAlertRow[];
  nppa_schedules: Array<{
    formulation_label: string;
    ceiling_per_unit: number;
    gst_percent: number;
    notification_ref: string;
  }>;
}

export interface BulletinItem {
  bulletin_id: string;
  source: string;
  published_date: string;
  title: string;
  related_medicine: string;
  plain_english_summary: string;
  official_note: string;
}

export interface CabinetItem {
  id: number;
  medicine_name: string;
  salt_composition: string;
  manufacturer: string;
  batch_number: string;
  expiry_date: string;
  mrp_printed: number | null;
  units: number;
  created_at: string;
  live_status: VerdictStatus;
  live_headline: string;
  live_reason: string;
  matched_alert: LabProof | null;
}

export type VoiceIntent = "verify_strip" | "search_medicine" | "body_question" | "general_help";

export interface VoiceAssistResponse {
  source: "gemini" | "offline_fallback";
  model_used: string;
  intent: VoiceIntent;
  transcript: string;
  spoken_reply: string;
  action_label: string;
  category_hint: string;
  extraction: StripExtractionResult | null;
  verdict: VerifyResponse | null;
}
