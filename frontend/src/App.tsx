import { useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowRight, Search, ShieldAlert } from "lucide-react";
import { VaidrikMark } from "@/components/BatchProofMark";
import { CabinetView } from "@/components/CabinetView";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { FoilGuideIllustration } from "@/components/FoilGuideIllustration";
import { ScannerPanel } from "@/components/ScannerPanel";
import { SearchAndBulletins } from "@/components/SearchAndBulletins";
import { VerdictReport } from "@/components/VerdictReport";
import { VoiceAssistant } from "@/components/VoiceAssistant";
import { MEDICINE_CATEGORIES } from "@/lib/bodyEffects";
import { UI_COPY, type Lang } from "@/lib/i18n";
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
import { cn } from "@/lib/utils";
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

type ActiveTab = "scan" | "search" | "cabinet";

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

export function App() {
  const [deviceId] = useState<string>(() => getDeviceId());
  const [lang, setLang] = useState<Lang>("en");
  const [tab, setTab] = useState<ActiveTab>("scan");
  const [voiceOpen, setVoiceOpen] = useState<boolean>(false);
  const [activeCategoryId, setActiveCategoryId] = useState<string>(MEDICINE_CATEGORIES[0].id);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const t = UI_COPY[lang];
  const activeCategory = MEDICINE_CATEGORIES.find((c) => c.id === activeCategoryId) ?? MEDICINE_CATEGORIES[0];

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
        document.getElementById("workbench-verdict")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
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
        setExtractionMeta(res.extraction);
        setForm({
          medicine_name: res.extraction.medicine_name,
          salt_composition: res.extraction.salt_composition,
          manufacturer: res.extraction.manufacturer,
          batch_number: res.extraction.batch_number,
          expiry_date: res.extraction.expiry_date,
          mrp_printed: res.extraction.mrp_printed,
          units: res.extraction.units || 10,
          gst_percent: res.extraction.gst_percent ?? 12,
        });
        setSavedToCabinet(false);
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

  const navItems: Array<{ id: ActiveTab; label: string; mobileLabel: string; badge?: number }> = [
    { id: "scan", label: t.navCheck, mobileLabel: t.navCheckShort },
    { id: "search", label: t.navAlerts, mobileLabel: t.navAlertsShort },
    { id: "cabinet", label: t.navHomeBox, mobileLabel: t.navHomeBoxShort, badge: cabinet.length > 0 ? cabinet.length : undefined },
  ];

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-[var(--bd-navy)] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white focus:outline-2 focus:outline-[var(--bd-orange)]"
        >
          Skip to main content
        </a>

        {/* BD India Signature Pure White Header with Orange Hover/Active Bar & Boxed Search */}
        <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-7">
              <button
                type="button"
                onClick={() => {
                  setTab("scan");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="inline-flex min-h-11 shrink-0 items-center gap-2 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--bd-blue)]"
              >
                <VaidrikMark className="h-8 w-8 shrink-0" />
                <span className="font-display hidden min-[375px]:inline whitespace-nowrap text-lg font-bold leading-none text-[var(--bd-blue)] sm:text-xl">
                  Vaidrik
                </span>
              </button>

              <nav aria-label="Primary workspace views" className="flex h-[72px] items-stretch gap-2.5 sm:gap-6">
                {navItems.map((item) => {
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTab(item.id)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative inline-flex h-[72px] shrink-0 items-center gap-1 border-b-[3px] border-transparent text-xs font-medium whitespace-nowrap transition-colors cursor-pointer sm:gap-1.5 sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--bd-blue)]",
                        active
                          ? "text-[var(--bd-navy)] font-semibold"
                          : "text-[var(--ink-secondary)] md:hover:border-[var(--bd-orange)] hover:text-[var(--bd-navy)]"
                      )}
                    >
                      <span className="hidden sm:inline">{item.label}</span>
                      <span className="sm:hidden">{item.mobileLabel}</span>
                      {item.badge !== undefined && (
                        <span className="font-mono-code tabular-nums rounded bg-[var(--bd-blue)] px-1.5 py-0.5 text-[11px] font-bold text-white">
                          {item.badge}
                        </span>
                      )}
                      {active && (
                        <motion.span
                          layoutId="vaidrik-nav-bar"
                          transition={{ type: "spring", stiffness: 460, damping: 36 }}
                          aria-hidden="true"
                          className="pointer-events-none absolute right-0 -bottom-[3px] left-0 h-[3px] bg-[var(--bd-orange)]"
                        />
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <div
                role="group"
                aria-label="Language"
                className="inline-flex h-11 items-center rounded border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-0.5 text-xs font-semibold"
              >
                <button
                  type="button"
                  onClick={() => setLang("en")}
                  className={cn(
                    "h-full cursor-pointer rounded-sm px-2.5 transition-colors",
                    lang === "en" ? "bg-[var(--bd-navy)] text-white" : "text-[var(--ink-secondary)] hover:text-[var(--bd-navy)]"
                  )}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLang("hi")}
                  className={cn(
                    "h-full cursor-pointer rounded-sm px-2.5 transition-colors",
                    lang === "hi" ? "bg-[var(--bd-navy)] text-white" : "text-[var(--ink-secondary)] hover:text-[var(--bd-navy)]"
                  )}
                >
                  हिं
                </button>
              </div>

              <button
                type="button"
                aria-label="Jump to medicine search"
                onClick={() => {
                  setTab("scan");
                  window.setTimeout(() => {
                    document.getElementById("bd-main-search")?.focus();
                  }, 40);
                }}
                className="hidden h-11 w-11 shrink-0 items-center justify-center rounded border border-[var(--bd-navy)] bg-white text-[var(--bd-navy)] hover:bg-[var(--bg-subtle)] cursor-pointer sm:inline-flex focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--bd-blue)]"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </header>

        <main id="main-content" className="flex-1 bg-[var(--bg-canvas)]">
          {/* Editorial Navy Hero + Interactive Specimen */}
          {tab === "scan" && (
            <>
              <section className="border-b-2 border-[var(--bd-orange)] bg-[var(--bd-navy)] text-white">
                <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:py-12">
                  {/* Left: Editorial Display Copy + Why-to-Check */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.32, ease: [0.23, 1, 0.32, 1] }}
                    className="lg:col-span-6"
                  >
                    <h1 className="font-display max-w-[16ch] text-[2.15rem] font-medium leading-[1.12] tracking-[-0.02em] text-white sm:text-[2.75rem]">
                      {t.heroTitleStart}{" "}
                      <span className="block italic text-[#C5D1FF]">{t.heroTitleAccent}</span>
                    </h1>
                    <p className="mt-3.5 max-w-[46ch] text-sm leading-relaxed text-white/90 sm:text-base">
                      {t.heroLead}
                    </p>

                    <div className="mt-5 divide-y divide-white/15 border-y border-white/15 text-xs leading-relaxed text-white/85 sm:text-sm">
                      <p className="py-2.5">
                        <strong className="font-semibold text-white">{t.heroPoint1Label}</strong> {t.heroPoint1Body}
                      </p>
                      <p className="py-2.5">
                        <strong className="font-semibold text-white">{t.heroPoint2Label}</strong> {t.heroPoint2Body}
                      </p>
                      <p className="py-2.5">
                        <strong className="font-semibold text-white">{t.heroPoint3Label}</strong> {t.heroPoint3Body}
                      </p>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => document.getElementById("strip-form")?.scrollIntoView({ behavior: "smooth" })}
                        className="pressable inline-flex min-h-11 items-center gap-2 rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-[var(--bd-navy)] hover:bg-[#F1F4FA] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                      >
                        {t.enterStripDetails}
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery("Telma-40");
                          void handleSearch("Telma-40");
                          setTab("search");
                        }}
                        className="pressable inline-flex min-h-11 items-center gap-2 rounded-md border border-white/35 bg-transparent px-4 py-2.5 text-sm font-medium text-white hover:bg-white/10 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                      >
                        {t.checkTelmaAlerts}
                      </button>
                    </div>
                  </motion.div>

                  {/* Right: Real Back-Edge Strip Guide ("Where to look on your strip") */}
                  <div className="lg:col-span-6">
                    <FoilGuideIllustration lang={lang} />
                  </div>
                </div>
              </section>

              {/* Compact Single-Line Linear 3-Step Strip Bar — Immediately Above Workbench */}
              <section aria-label="Three simple strip check steps" className="border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] py-3">
                <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
                  <h2 className="font-display shrink-0 text-sm font-medium text-[var(--bd-navy)] sm:text-base">
                    {t.stepsHeading}
                  </h2>

                  <ol className="grid grid-cols-3 divide-x divide-[var(--border-hairline)] overflow-hidden rounded-md border border-[var(--border-hairline)] bg-white shadow-[var(--shadow-card)] lg:flex lg:items-center">
                    <li className="flex items-center gap-1.5 px-2 py-1.5 sm:gap-2 sm:px-3">
                      <span className="tabular-nums inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-[var(--bd-blue)] text-[11px] font-bold text-white">
                        1
                      </span>
                      <span className="text-[11px] font-medium leading-tight text-[var(--bd-navy)] sm:text-xs lg:whitespace-nowrap">
                        {t.step1Title}
                      </span>
                    </li>

                    <li className="flex items-center gap-1.5 px-2 py-1.5 sm:gap-2 sm:px-3">
                      <span className="tabular-nums inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-[var(--bd-navy)] text-[11px] font-bold text-white">
                        2
                      </span>
                      <span className="text-[11px] font-medium leading-tight text-[var(--bd-navy)] sm:text-xs lg:whitespace-nowrap">
                        {t.step2Title}
                      </span>
                    </li>

                    <li className="flex items-center gap-1.5 px-2 py-1.5 sm:gap-2 sm:px-3">
                      <span className="tabular-nums inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-[var(--bd-orange)] text-[11px] font-bold text-white">
                        3
                      </span>
                      <span className="text-[11px] font-medium leading-tight text-[var(--bd-navy)] sm:text-xs lg:whitespace-nowrap">
                        {t.step3Title}
                      </span>
                    </li>
                  </ol>
                </div>
              </section>
            </>
          )}

          {/* Workbench & Active Workspace Views (Immediately After Linear 3 Steps on Scan Tab) */}
          <div className="bg-[var(--bg-subtle)] py-6 sm:py-7">
            <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
              {errorBanner && (
                <div
                  role="alert"
                  className="mb-6 rounded-lg border border-[var(--status-flagged-border)] bg-[var(--status-flagged-bg)] px-4 py-3 text-sm text-[var(--status-flagged)]"
                >
                  {errorBanner}
                </div>
              )}

              {tab === "scan" && (
                <>
                  <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
                    <div className="flex min-w-0 flex-col gap-6 lg:col-span-7">
                      <ScannerPanel
                        lang={lang}
                        demos={demos}
                        form={form}
                        extractionMeta={extractionMeta}
                        evidenceDataUrl={evidenceDataUrl}
                        extracting={extracting}
                        verifying={verifying}
                        onFormChange={setForm}
                        onSelectDemo={handleSelectDemo}
                        onImageSelected={handleImageSelected}
                        onRunVerify={() => void runVerification(form)}
                        onOpenVoice={() => setVoiceOpen(true)}
                      />

                      <div id="workbench-verdict" className={verdict ? "scroll-mt-24" : "hidden"}>
                        <VerdictReport
                          lang={lang}
                          verdict={verdict}
                          form={form}
                          savingCabinet={savingCabinet}
                          savedToCabinet={savedToCabinet}
                          downloadingPdf={downloadingPdf}
                          onSaveToCabinet={() => void handleSaveToCabinet()}
                          onDownloadPdf={() => void handleDownloadPdf()}
                        />
                      </div>
                    </div>

                    <div className="min-w-0 space-y-6 lg:col-span-5">
                      <section className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6">
                        <h3 className="font-display text-xl font-normal text-[var(--bd-navy)]">
                          {t.whyUseTitle}
                        </h3>
                        <div className="mt-3 divide-y divide-[var(--border-hairline)] text-xs leading-relaxed text-[var(--ink-secondary)]">
                          <p className="py-2.5 first:pt-0">
                            <ShieldAlert className="mr-1.5 inline h-3.5 w-3.5 text-[var(--status-flagged)]" aria-hidden="true" />
                            <strong className="font-semibold text-[var(--ink-primary)]">{t.whyPoint1Title}</strong>{" "}
                            {t.whyPoint1Body}
                          </p>
                          <p className="py-2.5">
                            <strong className="font-semibold text-[var(--ink-primary)]">{t.whyPoint2Title}</strong>{" "}
                            {t.whyPoint2Body}
                          </p>
                          <p className="pt-2.5">
                            <strong className="font-semibold text-[var(--ink-primary)]">{t.whyPoint3Title}</strong>{" "}
                            {t.whyPoint3Body}
                          </p>
                        </div>
                      </section>

                      <section className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6">
                        <h3 className="font-display text-xl font-normal text-[var(--bd-navy)]">
                          {lang === "hi" ? "शिकायत व सरकारी मदद" : "Need shop refund help?"}
                        </h3>
                        <div className="mt-3 space-y-2.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                          <p>
                            {lang === "hi"
                              ? "यदि दुकानदार खराब बैच बदलने से मना करे या ज़्यादा पैसे वापस न दे, तो हमारी PDF रिपोर्ट दिखाएँ।"
                              : "If a medical shop refuses to swap an unsafe batch or refund extra money, show our PDF proof."}
                          </p>
                          <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3.5 py-2.5">
                            <p className="font-semibold text-[var(--bd-navy)]">
                              {lang === "hi" ? "राष्ट्रीय उपभोक्ता हेल्पलाइन (टोल-फ्री)" : "National Consumer Helpline (Toll-Free)"}
                            </p>
                            <p className="font-mono-code mt-0.5 text-base font-bold text-[var(--bd-blue)]">
                              1915
                            </p>
                          </div>
                        </div>
                      </section>
                    </div>
                  </div>
                </>
              )}

              {tab === "search" && (
                <SearchAndBulletins
                  lang={lang}
                  query={searchQuery}
                  searchResult={searchResult}
                  bulletins={bulletins}
                  searching={searching}
                  onQueryChange={setSearchQuery}
                  onSearchSubmit={(q) => void handleSearch(q)}
                  onCheckOwnBatch={handleCheckOwnBatch}
                />
              )}

              {tab === "cabinet" && (
                <CabinetView
                  lang={lang}
                  items={cabinet}
                  loading={cabinetLoading}
                  simulating={simulatingRecall}
                  simulationNotice={simulationNotice}
                  onSimulateRecall={() => void handleSimulateRecall()}
                  onRemoveItem={(id) => void handleDeleteCabinetItem(id)}
                  onDownloadItemPdf={(item) =>
                    void handleDownloadPdf({
                      medicine_name: item.medicine_name,
                      salt_composition: item.salt_composition,
                      manufacturer: item.manufacturer,
                      batch_number: item.batch_number,
                      expiry_date: item.expiry_date,
                      mrp_printed: item.mrp_printed,
                      units: item.units,
                      gst_percent: 12,
                    })
                  }
                  onUseSafeDemo={() => {
                    const safeDemo = demos.find((d) => d.id === "demo-safe");
                    setTab("scan");
                    if (safeDemo) {
                      void handleSelectDemo(safeDemo);
                    }
                  }}
                />
              )}
            </div>
          </div>

          {/* Calm Editorial Search Bar + Interactive Body Effects Explorer + Family Box */}
          {tab === "scan" && (
            <>
              <section aria-label="Search recalled medicines" className="border-y border-[var(--border-hairline)] bg-[#EEF2FA] px-4 py-5 sm:px-6">
                <form
                  className="mx-auto flex max-w-3xl flex-col items-stretch gap-2.5 sm:flex-row sm:items-center"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleSearch(searchQuery);
                    setTab("search");
                  }}
                >
                  <label
                    htmlFor="bd-main-search"
                    className="shrink-0 text-sm font-medium text-[var(--bd-navy)]"
                  >
                    {t.findMedicineLabel}
                  </label>
                  <input
                    id="bd-main-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.findMedicinePlaceholder}
                    className="h-12 flex-1 rounded-md border border-[var(--border-strong)] bg-white px-4 text-base text-[var(--bd-navy)] placeholder:text-[var(--ink-muted)] focus:border-[var(--bd-blue)] focus-visible:outline-2 focus-visible:outline-[var(--bd-blue)]"
                  />
                  <button
                    type="submit"
                    className="pressable inline-flex h-12 min-w-[128px] items-center justify-center rounded-md bg-[var(--bd-navy)] px-6 text-sm font-medium text-white hover:bg-[#0B125C] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--bd-blue)]"
                  >
                    {t.searchButton}
                  </button>
                </form>
              </section>

              <section id="body-guide" aria-label="How daily medicines affect your body" className="bg-[var(--bg-canvas)] py-10">
                <div className="mx-auto max-w-6xl px-4 sm:px-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="font-display text-2xl font-normal text-[var(--bd-navy)] sm:text-3xl">
                      {t.bodySectionHeading}
                    </h2>
                    <p className="max-w-[54ch] text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
                      {t.bodySectionSub}
                    </p>
                  </div>

                  {/* Interactive Symptom Filter Tabs */}
                  <div role="tablist" aria-label="Health category selector" className="mt-5 flex flex-wrap gap-2">
                    {MEDICINE_CATEGORIES.map((cat) => {
                      const active = cat.id === activeCategory.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setActiveCategoryId(cat.id)}
                          className={cn(
                            "pressable min-h-11 cursor-pointer rounded-md border px-4 py-2 text-sm font-medium transition-colors",
                            active
                              ? "border-[var(--bd-navy)] bg-[var(--bd-navy)] text-white"
                              : "border-[var(--border-strong)] bg-white text-[var(--bd-navy)] hover:bg-[var(--bg-subtle)]"
                          )}
                        >
                          {lang === "hi" ? cat.labelHi : cat.labelEn}
                        </button>
                      );
                    })}
                  </div>

                  {/* Selected Category Detail Card */}
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeCategory.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                      className="mt-4 grid grid-cols-1 gap-6 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-5 sm:p-6 lg:grid-cols-12"
                    >
                    <div className="space-y-2.5 lg:col-span-7">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-xl font-normal text-[var(--bd-navy)]">
                          {lang === "hi" ? activeCategory.labelHi : activeCategory.labelEn}
                        </h3>
                        <span className="rounded bg-white px-2.5 py-0.5 text-xs font-medium text-[var(--bd-blue)] border border-[var(--border-hairline)]">
                          {lang === "hi" ? activeCategory.organsHi : activeCategory.organsEn}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed text-[var(--ink-primary)]">
                        {lang === "hi" ? activeCategory.summaryHi : activeCategory.summaryEn}
                      </p>
                      <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                        <strong className="text-[var(--bd-navy)]">
                          {lang === "hi" ? "कैसे और कब लें:" : "How to take:"}
                        </strong>{" "}
                        {lang === "hi" ? activeCategory.foodTipHi : activeCategory.foodTipEn}
                      </p>
                    </div>

                    <div className="flex flex-col justify-between gap-4 rounded-md border border-[var(--border-hairline)] bg-white p-4 lg:col-span-5">
                      <div>
                        <p className="text-xs font-semibold text-[var(--status-flagged)]">
                          {lang === "hi" ? "जरूरी सावधानी" : "Important rule"}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[var(--ink-primary)]">
                          {lang === "hi" ? activeCategory.safetyCalloutHi : activeCategory.safetyCalloutEn}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {activeCategory.commonBrands.map((brand) => (
                            <span
                              key={brand}
                              className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--bd-navy)]"
                            >
                              {brand}
                            </span>
                          ))}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setForm((prev) => ({
                            ...prev,
                            medicine_name: activeCategory.sampleName,
                            salt_composition: activeCategory.sampleSalt,
                          }));
                          document.getElementById("strip-form")?.scrollIntoView({ behavior: "smooth" });
                        }}
                        className="pressable inline-flex min-h-11 w-fit items-center gap-2 rounded-md border border-[var(--bd-blue)] bg-white px-4 py-2 text-xs font-semibold text-[var(--bd-blue)] hover:bg-[var(--bd-blue-tint)] cursor-pointer"
                      >
                        {lang === "hi"
                          ? `${activeCategory.sampleName} फॉर्म में भरें`
                          : `Fill ${activeCategory.sampleName} in form`}
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </motion.div>
                  </AnimatePresence>
                </div>
              </section>

              <section className="border-t border-[var(--border-hairline)] bg-[#EEF2FA] px-4 py-10 sm:px-6">
                <div className="mx-auto grid max-w-5xl grid-cols-1 items-center overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-white shadow-[var(--shadow-card)] md:grid-cols-12">
                  <div className="p-6 sm:p-8 md:col-span-6">
                    <h2 className="font-display text-2xl font-normal text-[var(--bd-navy)] sm:text-3xl">
                      {t.familyBoxHeading}
                    </h2>
                    <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                      {t.familyBoxBody}
                    </p>
                    <button
                      type="button"
                      onClick={() => setTab("cabinet")}
                      className="pressable mt-5 inline-flex min-h-11 items-center gap-2 rounded-md bg-[var(--bd-blue)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--bd-blue-hover)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--bd-blue)]"
                    >
                      {t.openHomeBox}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="md:col-span-6">
                    <img
                      src="/images/family-box.jpg"
                      width={1376}
                      height={768}
                      alt="Indian family smiling together at a sunlit table beside a tidy home medicine organizer box"
                      className="h-full min-h-[240px] max-h-[320px] w-full object-cover object-top"
                    />
                  </div>
                </div>
              </section>
            </>
          )}
        </main>

        <footer className="border-t-2 border-[var(--bd-orange)] bg-[var(--bd-navy)] text-white">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3">
              <VaidrikMark className="h-8 w-8 shrink-0" inverted />
              <div>
                <p className="font-display text-base font-medium text-white">Vaidrik India</p>
                <p className="text-xs text-white/75">{t.footerTagline}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <button
                type="button"
                onClick={() => {
                  setTab("scan");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="inline-flex min-h-11 items-center text-white underline underline-offset-4 hover:text-[#C5D1FF] cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
              >
                {t.navCheck}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab("search");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="inline-flex min-h-11 items-center text-white underline underline-offset-4 hover:text-[#C5D1FF] cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
              >
                {t.navAlerts}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab("cabinet");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="inline-flex min-h-11 items-center text-white underline underline-offset-4 hover:text-[#C5D1FF] cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
              >
                {t.navHomeBox}
              </button>
            </div>
          </div>

          <div className="border-t border-white/15 bg-[var(--bd-deep-navy)] px-4 py-4 pb-20 sm:px-6 sm:pb-16">
            <p className="mx-auto max-w-6xl text-xs leading-relaxed text-white/75">
              {t.footerDisclaimer}
            </p>
          </div>
        </footer>
        <VoiceAssistant
          lang={lang}
          open={voiceOpen}
          onOpenChange={setVoiceOpen}
          onVoiceResult={handleVoiceResult}
        />
      </div>
      </MotionConfig>
    </ErrorBoundary>
  );
}

export default App;
