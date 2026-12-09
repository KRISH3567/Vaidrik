export type Lang = "en" | "hi";

export interface UiCopy {
  navCheck: string;
  navCheckShort: string;
  navAlerts: string;
  navAlertsShort: string;
  navHomeBox: string;
  navHomeBoxShort: string;
  heroTitleStart: string;
  heroTitleAccent: string;
  heroLead: string;
  heroPoint1Label: string;
  heroPoint1Body: string;
  heroPoint2Label: string;
  heroPoint2Body: string;
  heroPoint3Label: string;
  heroPoint3Body: string;
  enterStripDetails: string;
  checkTelmaAlerts: string;
  slipHeader: string;
  slipScopeBadge: string;
  slipNoticeBadge: string;
  slipCheckedBatch: string;
  slipBodyHeading: string;
  slipBodySummary: string;
  slipPriceLabel: string;
  slipFooterHint: string;
  stepsHeading: string;
  step1Title: string;
  step1Sub: string;
  step2Title: string;
  step2Sub: string;
  step3Title: string;
  step3Sub: string;
  photoSectionTitle: string;
  photoSectionBody: string;
  goToStripForm: string;
  findMedicineLabel: string;
  findMedicinePlaceholder: string;
  searchButton: string;
  whyUseTitle: string;
  whyPoint1Title: string;
  whyPoint1Body: string;
  whyPoint2Title: string;
  whyPoint2Body: string;
  whyPoint3Title: string;
  whyPoint3Body: string;
  bodySectionHeading: string;
  bodySectionSub: string;
  familyBoxHeading: string;
  familyBoxBody: string;
  openHomeBox: string;
  footerTagline: string;
  footerDisclaimer: string;
  formTitle: string;
  formRequiredHint: string;
  dropTitle: string;
  dropSub: string;
  takePhoto: string;
  readingPhoto: string;
  pickGallery: string;
  quickSampleLabel: string;
  fieldMedicine: string;
  fieldIngredient: string;
  fieldBatch: string;
  fieldExpiry: string;
  fieldPrice: string;
  fieldUnits: string;
  fieldTaxToggleShow: string;
  fieldTaxToggleHide: string;
  fieldTaxLabel: string;
  glareHint: string;
  checkSafetyButton: string;
  checkingNow: string;
  tipsHeading: string;
  tipsLightTag: string;
  tipsLightBody: string;
  tipsBatchTag: string;
  tipsBatchBody: string;
  tipsPriceTag: string;
  tipsPriceBody: string;
  searchTabTitle: string;
  searchTabHint: string;
  searchTabPlaceholder: string;
  searchTabButton: string;
  searchingButton: string;
  quickLookup: string;
  checkMyStrip: string;
  alertsTabTitle: string;
  alertsTabHint: string;
  cabinetTitle: string;
  cabinetSub: string;
  cabinetCheckUpdates: string;
  cabinetCheckingUpdates: string;
  cabinetEmptyTitle: string;
  cabinetEmptyBody: string;
  cabinetTrySafe: string;
  shareWhatsApp: string;
  copiedNotice: string;
  downloadChemistProof: string;
  downloadSafeSlip: string;
  saveToHomeBox: string;
  savedInHomeBox: string;
  savingText: string;
  listen: string;
  stopAudio: string;
}

export const UI_COPY: Record<Lang, UiCopy> = {
  en: {
    navCheck: "Check Strip",
    navCheckShort: "Check",
    navAlerts: "Unsafe List",
    navAlertsShort: "Alerts",
    navHomeBox: "My Home Box",
    navHomeBoxShort: "Box",
    heroTitleStart: "Check Indian medicine",
    heroTitleAccent: "safety and fair prices.",
    heroLead:
      "Many people eat pills without knowing how they affect their body. Check your strip here to avoid bad batches, learn organ safety, and see India's max legal price.",
    heroPoint1Label: "How it affects your body:",
    heroPoint1Body: "See stomach, liver, kidney, pregnancy, and blood pressure safety before swallowing.",
    heroPoint2Label: "Unsafe or fake strips:",
    heroPoint2Body: "Spot batches that failed govt lab tests before anyone at home eats them.",
    heroPoint3Label: "Max govt price:",
    heroPoint3Body: "See legal MRP per tablet so shops never charge extra money.",
    enterStripDetails: "Enter Strip Details",
    checkTelmaAlerts: "Check Telma-40 Alerts",
    slipHeader: "Sample strip report",
    slipScopeBadge: "2026 Govt Rules",
    slipNoticeBadge: "Batch Alert",
    slipCheckedBatch: "Checked Batch GLN8052T",
    slipBodyHeading: "How it affects your body",
    slipBodySummary:
      "Lowers blood pressure and guards kidneys. Unsafe during pregnancy. Ask doctor before stopping.",
    slipPriceLabel: "Max govt price (15 pills incl. tax)",
    slipFooterHint: "Scroll down to enter your own strip details or check any Indian medicine.",
    stepsHeading: "Check any medicine strip in 3 simple steps",
    step1Title: "Take or pick photo",
    step1Sub: "Or type details from your strip below.",
    step2Title: "Check batch, body and price",
    step2Sub: "See lab warnings, organ safety and max MRP.",
    step3Title: "Get safe answer and proof",
    step3Sub: "Share on WhatsApp, print PDF or save to Home Box.",
    photoSectionTitle: "Check every strip before you pay",
    photoSectionBody:
      "Check the Batch No., how the pills act on your body, and India's fair top price at any medical shop.",
    goToStripForm: "Check My Medicine",
    findMedicineLabel: "Find medicine",
    findMedicinePlaceholder: "Medicine name e.g. Dolo-650",
    searchButton: "Search",
    whyUseTitle: "Why check here?",
    whyPoint1Title: "Protect your family:",
    whyPoint1Body: "Avoid weak, expired, or fake batches at home.",
    whyPoint2Title: "Never overpay:",
    whyPoint2Body: "Compare printed MRP against max govt price per tablet.",
    whyPoint3Title: "Clear body warnings:",
    whyPoint3Body: "See pregnancy, liver, kidney, and food timing tips at a glance.",
    bodySectionHeading: "How common medicines affect your body",
    bodySectionSub: "Tap a health need below to see body effects, food timing, and warnings.",
    familyBoxHeading: "Keep your family box safe",
    familyBoxBody:
      "Save strips you keep at home once. We check new govt warnings every month and tell you if a saved batch turns unsafe.",
    openHomeBox: "Open My Home Box",
    footerTagline: "Free safety, body effect, and govt price check for Indian families.",
    footerDisclaimer:
      "Official batch and govt price check only, not a doctor prescription. Always ask a doctor or medical shop before stopping regular medicine.",
    formTitle: "Type strip details",
    formRequiredHint: "* Must fill",
    dropTitle: "Add a strip or bill photo",
    dropSub: "Helps fill the boxes below for you",
    takePhoto: "Take Photo",
    readingPhoto: "Reading photo...",
    pickGallery: "Choose Gallery",
    quickSampleLabel: "Try example:",
    fieldMedicine: "Medicine name *",
    fieldIngredient: "Main ingredient (small letters on strip, optional)",
    fieldBatch: "Batch No. / B.No. * (printed on back edge)",
    fieldExpiry: "Expiry date",
    fieldPrice: "Printed MRP or Paid (₹)",
    fieldUnits: "How many in pack?",
    fieldTaxToggleShow: "+ Tax % (12% default)",
    fieldTaxToggleHide: "Hide tax box",
    fieldTaxLabel: "Govt tax (%)",
    glareHint: "Hard to read shiny letters? Tap to fix:",
    checkSafetyButton: "Check Safety & Fair Price",
    checkingNow: "Checking now...",
    tipsHeading: "Where to look on your strip",
    tipsLightTag: "Light",
    tipsLightBody: "Tilt away from bright light so 0 vs O and 1 vs I are clear.",
    tipsBatchTag: "Batch",
    tipsBatchBody: "Only that exact Batch No. is unsafe, not every strip of that name.",
    tipsPriceTag: "Price",
    tipsPriceBody: "Many daily medicines have a max legal price fixed by the govt.",
    searchTabTitle: "Check if a medicine has batch warnings",
    searchTabHint: "No photo needed",
    searchTabPlaceholder: "Type brand or ingredient (e.g. Dolo-650, Telma-40, Azithral)",
    searchTabButton: "Check Name",
    searchingButton: "Checking...",
    quickLookup: "Popular checks:",
    checkMyStrip: "Check my strip",
    alertsTabTitle: "Recent 2026 medicine safety & price alerts",
    alertsTabHint: "Simple family notices",
    cabinetTitle: "My Home Medicine Box",
    cabinetSub: "Save strips kept at home. Check here anytime for new batch alerts.",
    cabinetCheckUpdates: "Check Monthly Updates",
    cabinetCheckingUpdates: "Checking...",
    cabinetEmptyTitle: "Save home medicines once. Catch new warnings early.",
    cabinetEmptyBody:
      "Check any strip first and tap Save to Home Box. If a new govt notice flags that batch next month, it turns red here.",
    cabinetTrySafe: "Try Sample Safe Strip",
    shareWhatsApp: "Share on WhatsApp",
    copiedNotice: "Copied warning summary to paste in WhatsApp.",
    downloadChemistProof: "Download Chemist Proof (PDF)",
    downloadSafeSlip: "Save Check Slip (PDF)",
    saveToHomeBox: "Save to Home Box",
    savedInHomeBox: "Saved in Home Box",
    savingText: "Saving...",
    listen: "Listen",
    stopAudio: "Stop Voice",
  },
  hi: {
    navCheck: "दवा जाँचें",
    navCheckShort: "जाँचें",
    navAlerts: "चेतावनी सूची",
    navAlertsShort: "चेतावनी",
    navHomeBox: "मेरी दवा पेटी",
    navHomeBoxShort: "पेटी",
    heroTitleStart: "भारतीय दवा की",
    heroTitleAccent: "सुरक्षा और सही दाम जाँचें।",
    heroLead:
      "कई लोग बिना जाने दवा खा लेते हैं कि वह शरीर पर क्या असर करती है। दवा खाने से पहले खराब बैच, शरीर पर असर और सरकारी अधिकतम दाम यहाँ जाँचें।",
    heroPoint1Label: "शरीर पर असर:",
    heroPoint1Body: "पेट, लिवर, किडनी, गर्भावस्था और बीपी पर असर पहले ही समझें।",
    heroPoint2Label: "खराब या नकली बैच:",
    heroPoint2Body: "सरकारी लैब जाँच में फेल हुए बैच को तुरंत पहचानें।",
    heroPoint3Label: "सरकारी अधिकतम दाम:",
    heroPoint3Body: "हर गोली का तय सरकारी दाम देखें ताकि दुकानदार ज़्यादा पैसे न ले।",
    enterStripDetails: "दवा की जानकारी भरें",
    checkTelmaAlerts: "Telma-40 चेतावनी देखें",
    slipHeader: "नमूना दवा रिपोर्ट",
    slipScopeBadge: "2026 सरकारी नियम",
    slipNoticeBadge: "बैच चेतावनी",
    slipCheckedBatch: "जाँचा गया बैच GLN8052T",
    slipBodyHeading: "यह शरीर पर क्या असर करती है",
    slipBodySummary:
      "रक्तचाप कम करती है और किडनी की रक्षा करती है। गर्भावस्था में असुरक्षित। डॉक्टर से पूछे बिना बंद न करें।",
    slipPriceLabel: "सरकारी अधिकतम दाम (15 गोली + टैक्स)",
    slipFooterHint: "नीचे अपनी दवा का नाम और बैच नंबर डालकर तुरंत जाँच करें।",
    stepsHeading: "3 आसान कदमों में कोई भी दवा पत्ता जाँचें",
    step1Title: "फोटो खींचें या चुनें",
    step1Sub: "या नीचे पत्ते पर लिखा विवरण खुद भरें।",
    step2Title: "बैच, शरीर असर और दाम जाँचें",
    step2Sub: "लैब चेतावनी, अंग सुरक्षा और अधिकतम MRP देखें।",
    step3Title: "सही जवाब और सबूत पाएँ",
    step3Sub: "WhatsApp पर भेजें, PDF लें या घर पेटी में सेव करें।",
    photoSectionTitle: "पैसे देने से पहले हर पत्ता जाँचें",
    photoSectionBody:
      "किसी भी मेडिकल स्टोर पर बैच नंबर, शरीर पर असर और सरकारी तय दाम कुछ सेकंड में देख लें।",
    goToStripForm: "मेरी दवा जाँचें",
    findMedicineLabel: "दवा खोजें",
    findMedicinePlaceholder: "दवा का नाम जैसे Dolo-650",
    searchButton: "खोजें",
    whyUseTitle: "यहाँ जाँच क्यों करें?",
    whyPoint1Title: "परिवार की सुरक्षा:",
    whyPoint1Body: "घर में रखी खराब, नकली या एक्सपायर दवा तुरंत पहचानें।",
    whyPoint2Title: "अतिरिक्त पैसा बचाएँ:",
    whyPoint2Body: "छपे दाम और सरकारी प्रति-गोली अधिकतम दाम की तुलना करें।",
    whyPoint3Title: "सरल शरीर चेतावनी:",
    whyPoint3Body: "भोजन का समय, लिवर, किडनी और गर्भावस्था सलाह एक नज़र में पढ़ें।",
    bodySectionHeading: "रोज़ की दवाइयाँ शरीर पर क्या असर करती हैं",
    bodySectionSub: "असर, खाने का सही समय और जरूरी सावधानियाँ देखने के लिए कोई वर्ग चुनें।",
    familyBoxHeading: "अपने घर की दवा पेटी सुरक्षित रखें",
    familyBoxBody:
      "घर की दवाइयाँ एक बार सेव करें। हर महीने नई सरकारी चेतावनी आने पर हम तुरंत लाल निशान दिखाएँगे।",
    openHomeBox: "मेरी दवा पेटी खोलें",
    footerTagline: "भारतीय परिवारों के लिए मुफ्त दवा सुरक्षा, असर और सरकारी दाम जाँच।",
    footerDisclaimer:
      "यह केवल बैच सुरक्षा और सरकारी दाम की जानकारी है, डॉक्टर की सलाह नहीं। नियमित दवा बदलने से पहले डॉक्टर से पूछें।",
    formTitle: "पत्ते का विवरण भरें",
    formRequiredHint: "* भरना जरूरी",
    dropTitle: "दवा पत्ते या बिल की फोटो डालें",
    dropSub: "नीचे लिखे बॉक्स भरने में मदद करता है",
    takePhoto: "फोटो खींचें",
    readingPhoto: "फोटो पढ़ रहे हैं...",
    pickGallery: "गैलरी से चुनें",
    quickSampleLabel: "उदाहरण आज़माएँ:",
    fieldMedicine: "दवा का नाम *",
    fieldIngredient: "मुख्य तत्व / साल्ट (पत्ते पर छोटे अक्षर, वैकल्पिक)",
    fieldBatch: "बैच नंबर / B.No. * (पत्ते के किनारे छपा)",
    fieldExpiry: "अंतिम तिथि (EXP)",
    fieldPrice: "छपा MRP या दिया गया दाम (₹)",
    fieldUnits: "पत्ते में कितनी गोलियाँ?",
    fieldTaxToggleShow: "+ टैक्स % बदलें (12% सामान्य)",
    fieldTaxToggleHide: "टैक्स बॉक्स छिपाएँ",
    fieldTaxLabel: "सरकारी टैक्स (%)",
    glareHint: "चमक में अक्षर साफ न दिखें तो टैप करें:",
    checkSafetyButton: "सुरक्षा और सही दाम जाँचें",
    checkingNow: "जाँच हो रही है...",
    tipsHeading: "दवा पत्ते पर कहाँ देखें",
    tipsLightTag: "रोशनी",
    tipsLightBody: "चमक से बचाने को पत्ता थोड़ा तिरछा करें ताकि 0 / O और 1 / I साफ दिखें।",
    tipsBatchTag: "बैच",
    tipsBatchBody: "केवल वह खास बैच नंबर खराब होता है, उस नाम की हर गोली नहीं।",
    tipsPriceTag: "दाम",
    tipsPriceBody: "कई जरूरी दवाओं की अधिकतम कीमत सरकार द्वारा तय होती है।",
    searchTabTitle: "दवा के नाम से सरकारी चेतावनी खोजें",
    searchTabHint: "फोटो की जरूरत नहीं",
    searchTabPlaceholder: "दवा या साल्ट लिखें (जैसे Dolo-650, Telma-40, Azithral)",
    searchTabButton: "नाम जाँचें",
    searchingButton: "खोज रहे हैं...",
    quickLookup: "आम दवाइयाँ:",
    checkMyStrip: "मेरा पत्ता जाँचें",
    alertsTabTitle: "2026 की प्रमुख दवा सुरक्षा व कीमत सूचनाएँ",
    alertsTabHint: "सरल भाषा में",
    cabinetTitle: "मेरी घर की दवा पेटी",
    cabinetSub: "घर की दवाइयाँ सेव रखें। नई चेतावनी आने पर तुरंत पता चलेगा।",
    cabinetCheckUpdates: "मासिक अपडेट जाँचें",
    cabinetCheckingUpdates: "जाँच रहे हैं...",
    cabinetEmptyTitle: "घर की दवा सेव करें। नई चेतावनी समय पर जानें।",
    cabinetEmptyBody:
      "पहले कोई भी दवा जाँचें और सेव करें। अगले महीने उस बैच पर सरकारी रोक लगने पर यहाँ लाल चेतावनी दिखेगी।",
    cabinetTrySafe: "सुरक्षित नमूना आज़माएँ",
    shareWhatsApp: "WhatsApp पर भेजें",
    copiedNotice: "रिपोर्ट संदेश कॉपी हो गया, WhatsApp में पेस्ट करें।",
    downloadChemistProof: "दुकान सबूत डाउनलोड (PDF)",
    downloadSafeSlip: "जाँच पर्ची सेव करें (PDF)",
    saveToHomeBox: "दवा पेटी में सेव करें",
    savedInHomeBox: "दवा पेटी में सेव",
    savingText: "सेव हो रहा है...",
    listen: "सुनें",
    stopAudio: "आवाज़ रोकें",
  },
};
