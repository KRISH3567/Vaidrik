import { useEffect, useState } from "react";
import type { ActiveTab } from "@/components/SiteHeader";
import { MEDICINE_CATEGORIES } from "@/lib/bodyCategories";
import type { Lang } from "@/lib/i18n";
import {
  deleteCabinetItem,
  downloadReportPdf,
  extractStripImage,
  fetchBulletins,
  fetchCabinet,
  fetchDemos,
  getDeviceId,
  saveToCabinet,
  searchMedicines,
  simulateCabinetRecall,
  verifyMedicineBatch,
} from "@/lib/api";
import type {
  BulletinItem,
  CabinetItem,
  DemoPreset,
  SearchAlertRow,
  SearchResponse,
  StripExtractionResult,
  VerifyRequest,
  VerifyResponse,
  VoiceAssistResponse,
} from "@/types";

const INITIAL_FORM: VerifyRequest = {
  medicine_name: "",
  salt_composition: "",
  manufacturer: "",
  batch_number: "",
  expiry_date: "",
  mrp_printed: null,
  units: 15,
  gst_percent: 12,
};

export function useVaidrikWorkspace() {
  const [deviceId] = useState<string>(() => getDeviceId());
  const [lang, setLang] = useState<Lang>("en");
  const [tab, setTab] = useState<ActiveTab>("scan");
  const [voiceOpen, setVoiceOpen] = useState<boolean>(false);
  const [activeCategoryId, setActiveCategoryId] = useState<string>(MEDICINE_CATEGORIES[0].id);

  const [demos, setDemos] = useState<DemoPreset[]>([]);
  const [bulletins, setBulletins] = useState<BulletinItem[]>([]);
  const [cabinet, setCabinet] = useState<CabinetItem[]>([]);
  const [cabinetLoading, setCabinetLoading] = useState<boolean>(true);

  const [form, setForm] = useState<VerifyRequest>(INITIAL_FORM);
  const [extractionMeta, setExtractionMeta] = useState<StripExtractionResult | null>(null);
  const [evidenceDataUrl, setEvidenceDataUrl] = useState<string | null>(null);
  const [verdict, setVerdict] = useState<VerifyResponse | null>(null);

  const [extracting, setExtracting] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [savingCabinet, setSavingCabinet] = useState(false);
  const [savedToCabinet, setSavedToCabinet] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [simulatingRecall, setSimulatingRecall] = useState(false);
  const [simulationNotice, setSimulationNotice] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResult, setSearchResult] = useState<SearchResponse | null>(null);
  const [searching, setSearching] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    let active = true;
    Promise.all([fetchDemos(), fetchBulletins(), fetchCabinet(deviceId), searchMedicines("")])
      .then(([d, b, c, s]) => {
        if (!active) return;
        setDemos(d);
        setBulletins(b);
        setCabinet(c);
        setSearchResult(s);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setErrorBanner(err instanceof Error ? err.message : "Could not reach verification backend.");
      })
      .finally(() => {
        if (active) setCabinetLoading(false);
      });
    return () => {
      active = false;
    };
  }, [deviceId]);

  async function runVerification(payload: VerifyRequest) {
    setErrorBanner(null);
    setVerifying(true);
    setSavedToCabinet(false);
    try {
      const res = await verifyMedicineBatch(payload);
      setVerdict(res);
      window.setTimeout(() => {
        document.getElementById("workbench-verdict")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : "Verification failed.");
    } finally {
      setVerifying(false);
    }
  }

  function applyExtractionToForm(ext: StripExtractionResult) {
    const nextForm: VerifyRequest = {
      medicine_name: ext.medicine_name,
      salt_composition: ext.salt_composition,
      manufacturer: ext.manufacturer,
      batch_number: ext.batch_number,
      expiry_date: ext.expiry_date,
      mrp_printed: ext.mrp_printed,
      units: ext.units || 10,
      gst_percent: ext.gst_percent ?? 12,
    };
    setExtractionMeta(ext);
    setForm(nextForm);
    setSavedToCabinet(false);
    return nextForm;
  }

  async function handleSelectDemo(preset: DemoPreset) {
    setEvidenceDataUrl(null);
    const nextForm = applyExtractionToForm(preset.extraction);
    await runVerification(nextForm);
  }

  function handleVoiceResult(res: VoiceAssistResponse) {
    setErrorBanner(null);

    if (res.intent === "verify_strip") {
      if (res.extraction) {
        setEvidenceDataUrl(null);
        applyExtractionToForm(res.extraction);
      }
      if (res.verdict) {
        setVerdict(res.verdict);
      }
      setTab("scan");
      window.setTimeout(() => {
        document.getElementById("workbench-verdict")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 90);
      return;
    }

    if (res.intent === "search_medicine" && res.extraction?.medicine_name) {
      setSearchQuery(res.extraction.medicine_name);
      void handleSearch(res.extraction.medicine_name);
      setTab("search");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (res.intent === "body_question") {
      const hintMap: Record<string, string> = {
        "fever-pain": "fever-pain",
        "bp-heart": "bp-heart",
        "sugar-stomach": "sugar-stomach",
        "sugar-gas": "sugar-stomach",
        "infection-bones": "infection-bones",
        "infection-strength": "infection-bones",
      };
      const targetCat = hintMap[res.category_hint];
      if (targetCat && MEDICINE_CATEGORIES.some((c) => c.id === targetCat)) {
        setActiveCategoryId(targetCat);
      }
      setTab("scan");
      window.setTimeout(() => {
        document.getElementById("body-guide")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 90);
    }
  }

  async function handleImageSelected(file: File, previewDataUrl: string) {
    setErrorBanner(null);
    setEvidenceDataUrl(previewDataUrl);
    setExtracting(true);
    setVerdict(null);
    try {
      const ext = await extractStripImage(file);
      applyExtractionToForm(ext);
      setTab("scan");
      document.getElementById("strip-form")?.scrollIntoView({ behavior: "smooth" });
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : "Could not read image.");
    } finally {
      setExtracting(false);
    }
  }

  async function handleSaveToCabinet() {
    if (!form.medicine_name.trim() || !form.batch_number.trim()) return;
    setSavingCabinet(true);
    setErrorBanner(null);
    try {
      await saveToCabinet({
        device_id: deviceId,
        medicine_name: form.medicine_name,
        salt_composition: form.salt_composition,
        manufacturer: form.manufacturer,
        batch_number: form.batch_number,
        expiry_date: form.expiry_date,
        mrp_printed: form.mrp_printed,
        units: form.units,
      });
      const updated = await fetchCabinet(deviceId);
      setCabinet(updated);
      setSavedToCabinet(true);
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : "Could not save strip to cabinet.");
    } finally {
      setSavingCabinet(false);
    }
  }

  async function handleDownloadPdf(override?: VerifyRequest) {
    const target = override ?? form;
    if (!target.medicine_name.trim() || !target.batch_number.trim()) return;
    setDownloadingPdf(true);
    setErrorBanner(null);
    try {
      await downloadReportPdf({
        medicine_name: target.medicine_name,
        salt_composition: target.salt_composition,
        manufacturer: target.manufacturer,
        batch_number: target.batch_number,
        expiry_date: target.expiry_date,
        mrp_printed: target.mrp_printed,
        units: target.units,
        evidence_image_data_url: override ? null : evidenceDataUrl,
      });
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : "PDF download failed.");
    } finally {
      setDownloadingPdf(false);
    }
  }

  async function handleSearch(q: string) {
    setSearching(true);
    setErrorBanner(null);
    try {
      const res = await searchMedicines(q);
      setSearchResult(res);
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : "Search failed.");
    } finally {
      setSearching(false);
    }
  }

  async function handleSimulateRecall() {
    setSimulatingRecall(true);
    setErrorBanner(null);
    try {
      const res = await simulateCabinetRecall(deviceId);
      setCabinet(res.items);
      const updatedBulletins = await fetchBulletins();
      setBulletins(updatedBulletins);
      setSimulationNotice(
        res.flagged_cabinet_items > 0
          ? `December 2026 CDSCO notice (${res.simulated_alert_id}) arrived: ${res.flagged_cabinet_items} saved medicine strip(s) in your cabinet now show a safety alert.`
          : `Notice ${res.simulated_alert_id} (batch ${res.simulated_batch}) checked. Save the Glycomet-500 SR sample first if you would like to watch an existing item update live.`
      );
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : "Notice check failed.");
    } finally {
      setSimulatingRecall(false);
    }
  }

  async function handleDeleteCabinetItem(id: number) {
    setErrorBanner(null);
    try {
      await deleteCabinetItem(id, deviceId);
      setCabinet((prev) => prev.filter((item) => item.id !== id));
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : "Could not remove item.");
    }
  }

  function handleCheckOwnBatch(row: SearchAlertRow) {
    setForm({
      medicine_name: row.medicine_name,
      salt_composition: row.salt_composition,
      manufacturer: row.manufacturer,
      batch_number: "",
      expiry_date: row.expiry_date,
      mrp_printed: null,
      units: 10,
      gst_percent: 12,
    });
    setExtractionMeta(null);
    setVerdict(null);
    setTab("scan");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return {
    lang,
    setLang,
    tab,
    setTab,
    voiceOpen,
    setVoiceOpen,
    activeCategoryId,
    setActiveCategoryId,
    demos,
    bulletins,
    cabinet,
    cabinetLoading,
    form,
    setForm,
    extractionMeta,
    evidenceDataUrl,
    verdict,
    extracting,
    verifying,
    savingCabinet,
    savedToCabinet,
    downloadingPdf,
    simulatingRecall,
    simulationNotice,
    searchQuery,
    setSearchQuery,
    searchResult,
    searching,
    errorBanner,
    runVerification,
    handleSelectDemo,
    handleVoiceResult,
    handleImageSelected,
    handleSaveToCabinet,
    handleDownloadPdf,
    handleSearch,
    handleSimulateRecall,
    handleDeleteCabinetItem,
    handleCheckOwnBatch,
  };
}
