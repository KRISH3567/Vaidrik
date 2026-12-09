export interface MedicineCategoryItem {
  id: string;
  labelEn: string;
  labelHi: string;
  organsEn: string;
  organsHi: string;
  commonBrands: string[];
  summaryEn: string;
  summaryHi: string;
  foodTipEn: string;
  foodTipHi: string;
  safetyCalloutEn: string;
  safetyCalloutHi: string;
  sampleName: string;
  sampleSalt: string;
}

export const MEDICINE_CATEGORIES: MedicineCategoryItem[] = [
  {
    id: "fever-pain",
    labelEn: "Fever & Pain",
    labelHi: "बुखार और दर्द",
    organsEn: "Liver & Stomach",
    organsHi: "लिवर और पेट",
    commonBrands: ["Dolo-650", "Crocin", "Calpol", "Combiflam"],
    summaryEn:
      "Cools fever and eases headache or body ache. Taking more than needed, or combining two pain strips, can harm your liver or irritate your stomach.",
    summaryHi:
      "बुखार कम करती है और सिर व बदन दर्द घटाती है। तय मात्रा से ज़्यादा या दो दर्द की गोलियाँ साथ लेने से लिवर और पेट को नुकसान हो सकता है।",
    foodTipEn: "Best taken after light food with water (especially pain mixtures like Combiflam).",
    foodTipHi: "हल्के खाने के बाद पानी के साथ लेना सबसे सुरक्षित है (खासकर Combiflam जैसी दवा)।",
    safetyCalloutEn: "Never take with alcohol. Do not mix two medicines that both contain Paracetamol.",
    safetyCalloutHi: "शराब के साथ बिल्कुल न लें। पैरासिटामोल वाली दो अलग दवाइयाँ एक साथ न खाएँ।",
    sampleName: "Dolo-650",
    sampleSalt: "Paracetamol 650 mg",
  },
  {
    id: "bp-heart",
    labelEn: "BP & Heart",
    labelHi: "बीपी और दिल",
    organsEn: "Heart, Kidneys & Muscles",
    organsHi: "दिल, किडनी और मांसपेशियाँ",
    commonBrands: ["Telma-40", "Atorva 20", "Amlokind", "Ecosprin"],
    summaryEn:
      "Relaxes blood vessels, controls high BP, and lowers fat in blood. Can cause mild dizziness when standing fast or tired leg muscles at first.",
    summaryHi:
      "नसों को आराम देकर बीपी काबू रखती है और खून में चर्बी (कोलेस्ट्रॉल) कम करती है। शुरू में हल्का चक्कर या पैरों में कमजोरी लग सकती है।",
    foodTipEn: "Take at the same time daily. Do not stop suddenly on your own.",
    foodTipHi: "रोज़ एक ही समय पर लें। अपने मन से अचानक दवा बंद न करें।",
    safetyCalloutEn: "STRICTLY UNSAFE IN PREGNANCY for Telmisartan & Atorvastatin: tell doctor right away.",
    safetyCalloutHi: "गर्भावस्था में Telmisartan व Atorvastatin खतरनाक हो सकती हैं, तुरंत डॉक्टर से बात करें।",
    sampleName: "Telma-40",
    sampleSalt: "Telmisartan 40 mg",
  },
  {
    id: "sugar-stomach",
    labelEn: "Sugar & Gas",
    labelHi: "शुगर और गैस",
    organsEn: "Blood Sugar & Stomach",
    organsHi: "ब्लड शुगर और पेट",
    commonBrands: ["Glycomet-500 SR", "Pan-D", "Omez", "Eno / Antacid"],
    summaryEn:
      "Sugar tablets steady daily blood glucose; gas capsules calm sour acid before meals. Damaged slow-release pills can drop sugar too fast.",
    summaryHi:
      "शुगर की गोली दिन भर शुगर संतुलित रखती है और गैस कैप्सूल जलन शांत करते हैं। खराब बैच शुगर को अचानक बहुत गिरा सकता है।",
    foodTipEn: "Pan-D / Omez goes empty stomach before breakfast; Glycomet goes with meals.",
    foodTipHi: "Pan-D / Omez सुबह खाली पेट लें; Glycomet (शुगर) खाने के साथ लें।",
    safetyCalloutEn: "Watch for sudden sweating or shaking (low sugar warning with Metformin).",
    safetyCalloutHi: "अचानक पसीना, घबराहट या कंपकंपी आए तो शुगर कम होने का संकेत हो सकता है।",
    sampleName: "Glycomet-500 SR",
    sampleSalt: "Metformin Hydrochloride 500 mg SR",
  },
  {
    id: "infection-bones",
    labelEn: "Infection & Strength",
    labelHi: "संक्रमण और हड्डियाँ",
    organsEn: "Gut, Immunity & Bones",
    organsHi: "पेट, रोग प्रतिरोधक क्षमता व हड्डी",
    commonBrands: ["Augmentin 625", "Azithral-500", "Shelcal 500"],
    summaryEn:
      "Antibiotics kill throat, chest, and urine germs; Calcium builds weak bones. Fake or weak antibiotics let the illness grow worse.",
    summaryHi:
      "एंटीबायोटिक गले, सीने व पेशाब के कीटाणु खत्म करती है और कैल्शियम हड्डी मजबूत करती है। नकली दवा संक्रमण ठीक नहीं करती।",
    foodTipEn: "Finish the full days prescribed by your doctor; take Calcium after lunch/dinner.",
    foodTipHi: "डॉक्टर ने जितने दिन कहा है उतना पूरा कोर्स करें; कैल्शियम खाने के बाद लें।",
    safetyCalloutEn: "Stop immediately and get help if skin rash, itching, or face swelling starts.",
    safetyCalloutHi: "शरीर पर लाल दाने, खुजली या चेहरे पर सूजन आए तो तुरंत दवा रोककर डॉक्टर दिखाएँ।",
    sampleName: "Augmentin 625 Duo",
    sampleSalt: "Amoxycillin 500 mg + Clavulanic Acid 125 mg",
  },
];

export const VOICE_CATEGORY_HINT_MAP: Record<string, string> = {
  "fever-pain": "fever-pain",
  "bp-heart": "bp-heart",
  "sugar-stomach": "sugar-stomach",
  "sugar-gas": "sugar-stomach",
  "infection-bones": "infection-bones",
  "infection-strength": "infection-bones",
};
