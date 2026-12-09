import { MotionConfig } from "framer-motion";
import { BodyEffectsExplorer } from "@/components/BodyEffectsExplorer";
import { CabinetView } from "@/components/CabinetView";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { HeroBanner } from "@/components/HeroBanner";
import { ScannerPanel } from "@/components/ScannerPanel";
import { SearchAndBulletins } from "@/components/SearchAndBulletins";
import { SiteFooter } from "@/components/SiteFooter";
import { type NavItemConfig, SiteHeader } from "@/components/SiteHeader";
import { VerdictReport } from "@/components/VerdictReport";
import { VoiceAssistant } from "@/components/VoiceAssistant";
import { FamilyBoxPromo, SearchBandSection, WhyCheckSidebar } from "@/components/WorkspaceExtras";
import { useVaidrikWorkspace } from "@/hooks/useVaidrikWorkspace";
import { UI_COPY } from "@/lib/i18n";

export function App() {
  const w = useVaidrikWorkspace();
  const t = UI_COPY[w.lang];

  const navItems: NavItemConfig[] = [
    { id: "scan", label: t.navCheck, mobileLabel: t.navCheckShort },
    { id: "search", label: t.navAlerts, mobileLabel: t.navAlertsShort },
    {
      id: "cabinet",
      label: t.navHomeBox,
      mobileLabel: t.navHomeBoxShort,
      badge: w.cabinet.length > 0 ? w.cabinet.length : undefined,
    },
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

          <SiteHeader
            lang={w.lang}
            tab={w.tab}
            navItems={navItems}
            onSelectLang={w.setLang}
            onSelectTab={w.setTab}
            onJumpToSearch={() => {
              w.setTab("scan");
              window.setTimeout(() => {
                document.getElementById("bd-main-search")?.focus();
              }, 40);
            }}
          />

          <main id="main-content" className="flex-1 bg-[var(--bg-canvas)]">
            {w.tab === "scan" && (
              <HeroBanner
                lang={w.lang}
                onEnterStripDetails={() => document.getElementById("strip-form")?.scrollIntoView({ behavior: "smooth" })}
                onCheckTelmaAlerts={() => {
                  w.setSearchQuery("Telma-40");
                  void w.handleSearch("Telma-40");
                  w.setTab("search");
                }}
              />
            )}

            <div className="bg-[var(--bg-subtle)] py-6 sm:py-7">
              <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
                {w.errorBanner && (
                  <div
                    role="alert"
                    className="mb-6 rounded-lg border border-[var(--status-flagged-border)] bg-[var(--status-flagged-bg)] px-4 py-3 text-sm text-[var(--status-flagged)]"
                  >
                    {w.errorBanner}
                  </div>
                )}

                {w.tab === "scan" && (
                  <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
                    <div className="flex min-w-0 flex-col gap-6 lg:col-span-7">
                      <ScannerPanel
                        lang={w.lang}
                        demos={w.demos}
                        form={w.form}
                        extractionMeta={w.extractionMeta}
                        evidenceDataUrl={w.evidenceDataUrl}
                        extracting={w.extracting}
                        verifying={w.verifying}
                        onFormChange={w.setForm}
                        onSelectDemo={w.handleSelectDemo}
                        onImageSelected={w.handleImageSelected}
                        onRunVerify={() => void w.runVerification(w.form)}
                        onOpenVoice={() => w.setVoiceOpen(true)}
                      />

                      <div id="workbench-verdict" className={w.verdict ? "scroll-mt-24" : "hidden"}>
                        <VerdictReport
                          lang={w.lang}
                          verdict={w.verdict}
                          form={w.form}
                          savingCabinet={w.savingCabinet}
                          savedToCabinet={w.savedToCabinet}
                          downloadingPdf={w.downloadingPdf}
                          onSaveToCabinet={() => void w.handleSaveToCabinet()}
                          onDownloadPdf={() => void w.handleDownloadPdf()}
                        />
                      </div>
                    </div>

                    <WhyCheckSidebar lang={w.lang} />
                  </div>
                )}

                {w.tab === "search" && (
                  <SearchAndBulletins
                    lang={w.lang}
                    query={w.searchQuery}
                    searchResult={w.searchResult}
                    bulletins={w.bulletins}
                    searching={w.searching}
                    onQueryChange={w.setSearchQuery}
                    onSearchSubmit={(q) => void w.handleSearch(q)}
                    onCheckOwnBatch={w.handleCheckOwnBatch}
                  />
                )}

                {w.tab === "cabinet" && (
                  <CabinetView
                    lang={w.lang}
                    items={w.cabinet}
                    loading={w.cabinetLoading}
                    simulating={w.simulatingRecall}
                    simulationNotice={w.simulationNotice}
                    onSimulateRecall={() => void w.handleSimulateRecall()}
                    onRemoveItem={(id) => void w.handleDeleteCabinetItem(id)}
                    onDownloadItemPdf={(item) =>
                      void w.handleDownloadPdf({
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
                      const safeDemo = w.demos.find((d) => d.id === "demo-safe");
                      w.setTab("scan");
                      if (safeDemo) {
                        void w.handleSelectDemo(safeDemo);
                      }
                    }}
                  />
                )}
              </div>
            </div>

            {w.tab === "scan" && (
              <>
                <SearchBandSection
                  lang={w.lang}
                  query={w.searchQuery}
                  onQueryChange={w.setSearchQuery}
                  onSubmitSearch={(q) => {
                    void w.handleSearch(q);
                    w.setTab("search");
                  }}
                />
                <BodyEffectsExplorer
                  lang={w.lang}
                  activeCategoryId={w.activeCategoryId}
                  onSelectCategory={w.setActiveCategoryId}
                  onPrefillSample={(sampleName, sampleSalt) => {
                    w.setForm((prev) => ({
                      ...prev,
                      medicine_name: sampleName,
                      salt_composition: sampleSalt,
                    }));
                    document.getElementById("strip-form")?.scrollIntoView({ behavior: "smooth" });
                  }}
                />
                <FamilyBoxPromo lang={w.lang} onOpenHomeBox={() => w.setTab("cabinet")} />
              </>
            )}
          </main>

          <SiteFooter lang={w.lang} onNavigateTab={w.setTab} />
          <VoiceAssistant
            lang={w.lang}
            open={w.voiceOpen}
            onOpenChange={w.setVoiceOpen}
            onVoiceResult={w.handleVoiceResult}
          />
        </div>
      </MotionConfig>
    </ErrorBoundary>
  );
}

export default App;
