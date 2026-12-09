import type { VerdictStatus } from "@/types";

export type AdviceTone = "safe" | "caution" | "unsafe";

export interface SafetyBadgeItem {
  topicEn: string;
  topicHi: string;
  tone: AdviceTone;
  badgeEn: string;
  badgeHi: string;
  noteEn: string;
  noteHi: string;
}

export interface BodyEffectProfile {
  groupTitleEn: string;
  groupTitleHi: string;
  foodTimingEn: string;
  foodTimingHi: string;
  helpsWithEn: string;
  helpsWithHi: string;
  bodyEffectsEn: string;
  bodyEffectsHi: string;
  careWarningEn: string;
  careWarningHi: string;
  urgentHelpEn: string;
  urgentHelpHi: string;
  badBatchImpactEn: string;
  badBatchImpactHi: string;
  safetyAdvice: {
    alcohol: SafetyBadgeItem;
    pregnancy: SafetyBadgeItem;
    liver: SafetyBadgeItem;
    kidney: SafetyBadgeItem;
  };
}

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

const PROFILES: Array<{ match: RegExp; profile: BodyEffectProfile }> = [
  {
    match: /paracetamol|dolo|calpol|crocin|fever/i,
    profile: {
      groupTitleEn: "Fever & Pain Medicine (Paracetamol)",
      groupTitleHi: "बुखार व दर्द की दवा (पैरासिटामोल)",
      foodTimingEn: "Take with water, better after light food",
      foodTimingHi: "पानी के साथ लें, हल्के नाश्ते या खाने के बाद बेहतर",
      helpsWithEn: "Brings down high fever and eases headaches, toothache, or body pain.",
      helpsWithHi: "तेज़ बुखार उतारती है और सिर, दांत या बदन दर्द में आराम देती है।",
      bodyEffectsEn: "Usually gentle when taken properly, but too many pills strain your liver.",
      bodyEffectsHi: "सही मात्रा में सुरक्षित है, लेकिन ज़्यादा खाने पर लिवर पर बुरा असर पड़ता है।",
      careWarningEn: "Do not combine two fever or cold tablets containing paracetamol on the same day.",
      careWarningHi: "बुखार या जुकाम की दो अलग गोलियाँ एक दिन में मिलाकर न खाएँ जिनमें पैरासिटामोल हो।",
      urgentHelpEn: "Eyes or skin turn yellow, dark urine, or continuous vomiting after taking.",
      urgentHelpHi: "आँख या त्वचा पीली दिखे, पेशाब गाढ़ा हो या लगातार उल्टी आए।",
      badBatchImpactEn: "Pills from failed batches melt slowly, so high fever may not come down.",
      badBatchImpactHi: "खराब बैच की गोली पेट में धीरे घुलती है, जिससे बुखार कम नहीं होता।",
      safetyAdvice: {
        alcohol: {
          topicEn: "Alcohol",
          topicHi: "शराब",
          tone: "unsafe",
          badgeEn: "Unsafe",
          badgeHi: "असुरक्षित",
          noteEn: "Mixing alcohol with Paracetamol can seriously harm your liver.",
          noteHi: "शराब के साथ लेने से लिवर को गंभीर नुकसान हो सकता है।",
        },
        pregnancy: {
          topicEn: "Pregnancy",
          topicHi: "गर्भावस्था",
          tone: "caution",
          badgeEn: "Ask Doctor",
          badgeHi: "डॉक्टर से पूछें",
          noteEn: "Usually allowed in lowest dose for short fever; ask doctor first.",
          noteHi: "कम मात्रा में थोड़े दिन के लिए डॉक्टर की सलाह से ही लें।",
        },
        liver: {
          topicEn: "Liver",
          topicHi: "लिवर",
          tone: "caution",
          badgeEn: "Caution",
          badgeHi: "सावधानी",
          noteEn: "Do not exceed 4 tablets (650 mg) in 24 hours; avoid if liver is weak.",
          noteHi: "24 घंटे में 4 गोली से ज़्यादा न लें; लिवर बीमारी में डॉक्टर से पूछें।",
        },
        kidney: {
          topicEn: "Kidneys",
          topicHi: "किडनी",
          tone: "safe",
          badgeEn: "Usually Safe",
          badgeHi: "सामान्यतः सुरक्षित",
          noteEn: "Generally kidney-safe at normal short-term doses.",
          noteHi: "कम समय और सही मात्रा में किडनी के लिए आमतौर पर सुरक्षित।",
        },
      },
    },
  },
  {
    match: /combiflam|ibuprofen|diclofenac|voveran|pain/i,
    profile: {
      groupTitleEn: "Joint & Body Pain Relief (NSAID)",
      groupTitleHi: "तेज़ दर्द व सूजन की दवा",
      foodTimingEn: "Always take after food, never on an empty stomach",
      foodTimingHi: "हमेशा खाने के बाद लें, खाली पेट कभी न खाएँ",
      helpsWithEn: "Reduces joint swelling, tooth pain, sprain, and period pain.",
      helpsWithHi: "जोड़ों की सूजन, दांत दर्द, मोच और मांसपेशी दर्द कम करती है।",
      bodyEffectsEn: "Can burn your stomach lining or affect kidneys if taken for many days.",
      bodyEffectsHi: "कई दिनों तक लेने पर पेट में जलन, छाले या किडनी पर दबाव पड़ सकता है।",
      careWarningEn: "Avoid regular daily use without doctor advice if you have ulcer, asthma, or BP.",
      careWarningHi: "गैस अल्सर, दमा या बीपी की समस्या हो तो बिना डॉक्टर के लगातार न खाएँ।",
      urgentHelpEn: "Black sticky stool, severe stomach pain, or swollen feet.",
      urgentHelpHi: "काला मल, पेट में तेज़ जलन या पैरों में सूजन आए।",
      badBatchImpactEn: "Expired or degraded pain tablets lose strength and upset stomach faster.",
      badBatchImpactHi: "पुरानी या खराब गोली दर्द कम किए बिना पेट खराब कर सकती है।",
      safetyAdvice: {
        alcohol: {
          topicEn: "Alcohol",
          topicHi: "शराब",
          tone: "unsafe",
          badgeEn: "Unsafe",
          badgeHi: "असुरक्षित",
          noteEn: "Raises risk of stomach bleeding and acid burns.",
          noteHi: "पेट में छाले व खून आने का खतरा बढ़ाती है।",
        },
        pregnancy: {
          topicEn: "Pregnancy",
          topicHi: "गर्भावस्था",
          tone: "unsafe",
          badgeEn: "Unsafe (Late)",
          badgeHi: "असुरक्षित",
          noteEn: "Avoid especially after 5 months of pregnancy.",
          noteHi: "गर्भावस्था के आखिरी महीनों में बिल्कुल न लें।",
        },
        liver: {
          topicEn: "Liver",
          topicHi: "लिवर",
          tone: "caution",
          badgeEn: "Caution",
          badgeHi: "सावधानी",
          noteEn: "Needs lower dosing if you have chronic liver problems.",
          noteHi: "लिवर कमजोरी में डॉक्टर की सलाह से कम मात्रा लें।",
        },
        kidney: {
          topicEn: "Kidneys",
          topicHi: "किडनी",
          tone: "unsafe",
          badgeEn: "High Caution",
          badgeHi: "बहुत सावधान",
          noteEn: "Heavy or long use can strain kidneys, especially if dehydrated.",
          noteHi: "कम पानी पीने या ज़्यादा दिन खाने से किडनी को नुकसान हो सकता है।",
        },
      },
    },
  },
  {
    match: /atorvastatin|atorva|storvas|tonact|atorlip/i,
    profile: {
      groupTitleEn: "Cholesterol & Heart Guard (Atorvastatin)",
      groupTitleHi: "चर्बी (कोलेस्ट्रॉल) व दिल की दवा",
      foodTimingEn: "Usually taken once at night, with or after dinner",
      foodTimingHi: "आमतौर पर रात में खाने के बाद एक बार ली जाती है",
      helpsWithEn: "Lowers blood fat (cholesterol) to prevent heart attacks and strokes.",
      helpsWithHi: "खून में जमी चर्बी कम करके हार्ट अटैक और लकवे से बचाती है।",
      bodyEffectsEn: "Some people feel tired legs, mild muscle ache, or gas during early weeks.",
      bodyEffectsHi: "शुरू में टांगों में दर्द, थकान या हल्की गैस महसूस हो सकती है।",
      careWarningEn: "Keep taking regularly as told by your doctor: cholesterol rises quietly if stopped.",
      careWarningHi: "डॉक्टर के कहे अनुसार रोज़ लें, बंद करने पर चर्बी फिर बढ़ सकती है।",
      urgentHelpEn: "Strong unexplained muscle pain, brown/dark urine, or yellow eyes.",
      urgentHelpHi: "बिना कारण तेज़ मांसपेशी दर्द, गहरे रंग का पेशाब या पीली आँखें।",
      badBatchImpactEn: "Under-strength packs fail to control cholesterol evenly.",
      badBatchImpactHi: "कम ताकत वाला बैच कोलेस्ट्रॉल को सही काबू में नहीं रखता।",
      safetyAdvice: {
        alcohol: {
          topicEn: "Alcohol",
          topicHi: "शराब",
          tone: "caution",
          badgeEn: "Avoid Heavy Use",
          badgeHi: "कम रखें / बचें",
          noteEn: "Heavy drinking with this medicine increases liver strain.",
          noteHi: "ज़्यादा शराब के साथ लेने से लिवर पर दबाव बढ़ता है।",
        },
        pregnancy: {
          topicEn: "Pregnancy",
          topicHi: "गर्भावस्था",
          tone: "unsafe",
          badgeEn: "UNSAFE",
          badgeHi: "खतरनाक / न लें",
          noteEn: "Strictly unsafe in pregnancy: stop and call your doctor if planning or pregnant.",
          noteHi: "गर्भावस्था में बिल्कुल सुरक्षित नहीं, तुरंत डॉक्टर को बताएँ।",
        },
        liver: {
          topicEn: "Liver",
          topicHi: "लिवर",
          tone: "caution",
          badgeEn: "Caution",
          badgeHi: "सावधानी",
          noteEn: "Doctor may check simple liver blood tests before/during regular use.",
          noteHi: "लिवर रोग होने पर डॉक्टर समय-समय पर जाँच कराते हैं।",
        },
        kidney: {
          topicEn: "Kidneys",
          topicHi: "किडनी",
          tone: "safe",
          badgeEn: "Usually Safe",
          badgeHi: "सुरक्षित",
          noteEn: "Cleared mostly via liver, usually safe even with mild kidney trouble.",
          noteHi: "किडनी के लिए आमतौर पर सुरक्षित है।",
        },
      },
    },
  },
  {
    match: /metformin|glycomet|glucophage/i,
    profile: {
      groupTitleEn: "Blood Sugar Control (Metformin SR)",
      groupTitleHi: "डायबिटीज / शुगर की दवा (मेटफॉर्मिन)",
      foodTimingEn: "Always swallow whole with meals, do not crush slow-release pills",
      foodTimingHi: "हमेशा खाने के साथ साबुत निगलें, गोली तोड़ें नहीं",
      helpsWithEn: "Keeps daily blood sugar steady gently across morning and night.",
      helpsWithHi: "पूरे दिन और रात में ब्लड शुगर को धीरे-धीरे संतुलित रखती है।",
      bodyEffectsEn: "Can cause mild gas, metallic taste, or loose stomach when starting.",
      bodyEffectsHi: "शुरू के दिनों में हल्की गैस, मुंह का स्वाद बदलना या दस्त हो सकते हैं।",
      careWarningEn: "Eat regular meals and drink enough water so sugar never dips dangerously.",
      careWarningHi: "समय पर खाना और पर्याप्त पानी पिएँ ताकि शुगर अचानक नीचे न जाए।",
      urgentHelpEn: "Sudden cold sweat, shaking hands, fast breath, or severe leg drowsiness.",
      urgentHelpHi: "अचानक ठंडा पसीना, हाथ कांपना, तेज सांस या बहुत सुस्ती लगना।",
      badBatchImpactEn: "A faulty slow-release batch can dump too much medicine all at once.",
      badBatchImpactHi: "खराब बैच सारी दवा एक साथ छोड़कर शुगर अचानक गिरा सकता है।",
      safetyAdvice: {
        alcohol: {
          topicEn: "Alcohol",
          topicHi: "शराब",
          tone: "unsafe",
          badgeEn: "Unsafe",
          badgeHi: "असुरक्षित",
          noteEn: "Can cause dangerous low sugar and lactic acid build-up.",
          noteHi: "शुगर बहुत कम कर सकती है और शरीर में एसिड बढ़ा सकती है।",
        },
        pregnancy: {
          topicEn: "Pregnancy",
          topicHi: "गर्भावस्था",
          tone: "caution",
          badgeEn: "Ask Doctor",
          badgeHi: "डॉक्टर से पूछें",
          noteEn: "Many doctors adjust diabetes medicine in pregnancy; ask yours.",
          noteHi: "गर्भावस्था में शुगर की दवा डॉक्टर खुद तय करते हैं।",
        },
        liver: {
          topicEn: "Liver",
          topicHi: "लिवर",
          tone: "caution",
          badgeEn: "Caution",
          badgeHi: "सावधानी",
          noteEn: "Avoid in severe liver disease unless prescribed.",
          noteHi: "गंभीर लिवर समस्या में डॉक्टर को जरूर दिखाएँ।",
        },
        kidney: {
          topicEn: "Kidneys",
          topicHi: "किडनी",
          tone: "caution",
          badgeEn: "Kidney Check",
          badgeHi: "किडनी जाँच",
          noteEn: "Kidneys clear Metformin; yearly kidney blood check is wise.",
          noteHi: "किडनी की हालत खराब हो तो खुराक बदलनी पड़ती है।",
        },
      },
    },
  },
  {
    match: /telmisartan|telma|telmikind|telsartan|amlodipine|amlokind/i,
    profile: {
      groupTitleEn: "Blood Pressure Control (Telmisartan)",
      groupTitleHi: "उच्च रक्तचाप / बीपी की दवा",
      foodTimingEn: "Take once at the same morning or evening time daily",
      foodTimingHi: "रोज़ एक तय समय पर लें (सुबह या शाम)",
      helpsWithEn: "Relaxes blood vessels to lower high BP and protect heart & kidneys.",
      helpsWithHi: "नसों को खोलकर बीपी कम करती है और दिल व किडनी की रक्षा करती है।",
      bodyEffectsEn: "May cause mild dizziness when standing up fast while adjusting.",
      bodyEffectsHi: "तेज़ी से उठने पर हल्का चक्कर आ सकता है, धीरे उठें।",
      careWarningEn: "Stand up slowly from bed; never stop BP pills without talking to your doctor.",
      careWarningHi: "बिस्तर से आराम से उठें और डॉक्टर से पूछे बिना गोली बंद न करें।",
      urgentHelpEn: "Lip/tongue swelling, fainting, chest pain, or sudden swelling in ankles.",
      urgentHelpHi: "होंठ या जीभ सूजना, बेहोशी, सीने में दर्द या टखनों में सूजन।",
      badBatchImpactEn: "Moisture-spoiled strips lose potency and let blood pressure spike.",
      badBatchImpactHi: "नमी से खराब पत्ता पूरा असर नहीं करता जिससे बीपी बढ़ सकता है।",
      safetyAdvice: {
        alcohol: {
          topicEn: "Alcohol",
          topicHi: "शराब",
          tone: "caution",
          badgeEn: "Caution",
          badgeHi: "सावधानी",
          noteEn: "Drinking alcohol can drop blood pressure too low and cause fainting.",
          noteHi: "शराब से बीपी बहुत गिरकर चक्कर या बेहोशी आ सकती है।",
        },
        pregnancy: {
          topicEn: "Pregnancy",
          topicHi: "गर्भावस्था",
          tone: "unsafe",
          badgeEn: "UNSAFE",
          badgeHi: "खतरनाक / न लें",
          noteEn: "Strictly harmful to an unborn baby: switch safely with your doctor right away.",
          noteHi: "गर्भ में पल रहे बच्चे को नुकसान पहुँचाती है, तुरंत डॉक्टर से बदलवाएँ।",
        },
        liver: {
          topicEn: "Liver",
          topicHi: "लिवर",
          tone: "caution",
          badgeEn: "Caution",
          badgeHi: "सावधानी",
          noteEn: "Liver disease needs lower starting doses.",
          noteHi: "लिवर समस्या होने पर डॉक्टर कम खुराक देते हैं।",
        },
        kidney: {
          topicEn: "Kidneys",
          topicHi: "किडनी",
          tone: "caution",
          badgeEn: "Monitor",
          badgeHi: "जाँच कराएँ",
          noteEn: "Protects diabetic kidneys, though blood potassium checks help.",
          noteHi: "किडनी बचाती है, पर डॉक्टर की बताई खून की जाँच कराते रहें।",
        },
      },
    },
  },
  {
    match: /pantoprazole|domperidone|pan-d|pan\s*d|omez|omeprazole|rabeprazole/i,
    profile: {
      groupTitleEn: "Acidity & Vomiting Relief (Pan-D / Antacid)",
      groupTitleHi: "गैस, जलन व उल्टी की दवा",
      foodTimingEn: "Take 30 minutes BEFORE breakfast on an empty stomach",
      foodTimingHi: "सुबह नाश्ते से 30 मिनट पहले खाली पेट लें",
      helpsWithEn: "Stops stomach acid burning, sour burps, and vomiting feeling.",
      helpsWithHi: "पेट की जलन, खट्टी डकार और जी मिचलाना तुरंत शांत करती है।",
      bodyEffectsEn: "Can cause dry mouth or mild headache; long daily use can reduce vitamin absorption.",
      bodyEffectsHi: "मुंह सूखना या हल्का सिरदर्द हो सकता है; बहुत लंबे समय खुद न लें।",
      careWarningEn: "Do not keep taking Pan-D every month without checking with a doctor.",
      careWarningHi: "बिना डॉक्टर पूछे महीनों तक रोज़ अपने मन से न खाएँ।",
      urgentHelpEn: "Irregular fast heartbeat, fainting, or sudden breast milk leak/pain.",
      urgentHelpHi: "दिल की धड़कन बहुत तेज या अनियमित होना, चक्कर आना।",
      badBatchImpactEn: "Under-strength capsules leave stomach pain and acid uncontrolled.",
      badBatchImpactHi: "कम दवा वाला कैप्सूल पेट की जलन व उल्टी रोक नहीं पाता।",
      safetyAdvice: {
        alcohol: {
          topicEn: "Alcohol",
          topicHi: "शराब",
          tone: "caution",
          badgeEn: "Avoid",
          badgeHi: "बचें",
          noteEn: "Alcohol triggers acid directly and cancels medicine relief.",
          noteHi: "शराब पेट में तेज़ाब बढ़ाकर दवा का असर कम करती है।",
        },
        pregnancy: {
          topicEn: "Pregnancy",
          topicHi: "गर्भावस्था",
          tone: "caution",
          badgeEn: "Ask Doctor",
          badgeHi: "डॉक्टर से पूछें",
          noteEn: "Ask your gynecologist before taking combination capsules like Pan-D.",
          noteHi: "Pan-D जैसी मिली-जुली गैस दवा गर्भावस्था में पूछकर लें।",
        },
        liver: {
          topicEn: "Liver",
          topicHi: "लिवर",
          tone: "caution",
          badgeEn: "Caution",
          badgeHi: "सावधानी",
          noteEn: "Avoid extra capsules if you have severe liver illness.",
          noteHi: "लिवर की बड़ी बीमारी में अतिरिक्त खुराक से बचें।",
        },
        kidney: {
          topicEn: "Kidneys",
          topicHi: "किडनी",
          tone: "safe",
          badgeEn: "Short Use Safe",
          badgeHi: "कम दिन सुरक्षित",
          noteEn: "Safe for short 1 to 2 week courses; avoid continuous unsupervised months.",
          noteHi: "कुछ दिन के कोर्स के लिए सुरक्षित है।",
        },
      },
    },
  },
  {
    match: /amoxycillin|clavulanic|augmentin|azithromycin|azithral|ceftriaxone|antibiotic/i,
    profile: {
      groupTitleEn: "Germ-Fighting Medicine (Antibiotic)",
      groupTitleHi: "संक्रमण मिटाने की दवा (एंटीबायोटिक)",
      foodTimingEn: "Take with a full glass of water; finish every prescribed pill",
      foodTimingHi: "पूरे गिलास पानी से लें और डॉक्टर का पूरा कोर्स खत्म करें",
      helpsWithEn: "Clears throat, lung, ear, tooth, and urine bacterial infections.",
      helpsWithHi: "गले, सीने, कान, दांत और पेशाब के बैक्टीरिया संक्रमण को ठीक करती है।",
      bodyEffectsEn: "Often causes mild loose stomach or white tongue; curd/water helps recovery.",
      bodyEffectsHi: "हल्के दस्त या पेट खराबी हो सकती है; दही और पर्याप्त पानी मदद करते हैं।",
      careWarningEn: "Never stop early even if fever drops in 2 days, germs return stronger.",
      careWarningHi: "2 दिन में ठीक लगने पर बीच में बंद न करें वरना कीटाणु फिर बढ़ जाएँगे।",
      urgentHelpEn: "Sudden skin rash, hives, breathing trouble, or watery diarrhea with blood.",
      urgentHelpHi: "अचानक लाल चकत्ते, सांस फूलना या बार-बार पानी/खून वाले दस्त।",
      badBatchImpactEn: "Fake or weak antibiotics leave real infections untreated in the blood.",
      badBatchImpactHi: "नकली या कमजोर एंटीबायोटिक से संक्रमण शरीर में बढ़ सकता है।",
      safetyAdvice: {
        alcohol: {
          topicEn: "Alcohol",
          topicHi: "शराब",
          tone: "caution",
          badgeEn: "Avoid",
          badgeHi: "बचें",
          noteEn: "Slows healing and worsens stomach upset.",
          noteHi: "बीमारी ठीक होने में देरी करती है और पेट खराब करती है।",
        },
        pregnancy: {
          topicEn: "Pregnancy",
          topicHi: "गर्भावस्था",
          tone: "caution",
          badgeEn: "Ask Doctor",
          badgeHi: "डॉक्टर से पूछें",
          noteEn: "Take only the exact antibiotic chosen by your doctor.",
          noteHi: "गर्भावस्था में केवल डॉक्टर द्वारा लिखी एंटीबायोटिक ही लें।",
        },
        liver: {
          topicEn: "Liver",
          topicHi: "लिवर",
          tone: "caution",
          badgeEn: "Caution",
          badgeHi: "सावधानी",
          noteEn: "Report yellowing skin or itching during Augmentin / Azithral use.",
          noteHi: "दवा लेते समय पीलापन या खुजली हो तो डॉक्टर को बताएँ।",
        },
        kidney: {
          topicEn: "Kidneys",
          topicHi: "किडनी",
          tone: "caution",
          badgeEn: "Dose Adjust",
          badgeHi: "सही मात्रा",
          noteEn: "Keep drinking water; severe kidney patients need adjusted doses.",
          noteHi: "पानी पिएँ; किडनी रोगी डॉक्टर से सही मात्रा तय कराएँ।",
        },
      },
    },
  },
  {
    match: /calcium|vitamin d3|shelcal/i,
    profile: {
      groupTitleEn: "Bone & Strength Supplement (Calcium + Vit D3)",
      groupTitleHi: "हड्डी व ताकत की दवा (कैल्शियम + विटामिन D3)",
      foodTimingEn: "Take after food with water; wait 2 hrs before/after iron pills",
      foodTimingHi: "खाने के बाद पानी से लें, आयरन गोली से 2 घंटे अंतर रखें",
      helpsWithEn: "Strengthens bones, joints, and teeth when daily sunlight/milk is low.",
      helpsWithHi: "धूप व दूध की कमी में हड्डियों, जोड़ों और दाँतों को मजबूत बनाती है।",
      bodyEffectsEn: "Can cause hard stool (constipation) or gas unless you drink good water.",
      bodyEffectsHi: "कम पानी पीने पर कब्ज या पेट में भारीपन हो सकता है।",
      careWarningEn: "Do not double tablets unless prescribed for bone loss.",
      careWarningHi: "बिना सलाह दोहरी गोली न खाएँ।",
      urgentHelpEn: "Extreme thirst, frequent urination, or kidney stone pain.",
      urgentHelpHi: "बहुत तेज़ प्यास, बार-बार पेशाब या पथरी जैसा कमर दर्द।",
      badBatchImpactEn: "Weak Vitamin D3 strips stop your body from absorbing calcium.",
      badBatchImpactHi: "कमज़ोर विटामिन D3 होने पर शरीर कैल्शियम सोख नहीं पाता।",
      safetyAdvice: {
        alcohol: {
          topicEn: "Alcohol",
          topicHi: "शराब",
          tone: "caution",
          badgeEn: "Limit",
          badgeHi: "कम रखें",
          noteEn: "Excess alcohol weakens bones over time.",
          noteHi: "ज़्यादा शराब हड्डियों को कमजोर करती है।",
        },
        pregnancy: {
          topicEn: "Pregnancy",
          topicHi: "गर्भावस्था",
          tone: "safe",
          badgeEn: "Doctor Guided",
          badgeHi: "डॉक्टर की सलाह से",
          noteEn: "Widely prescribed during pregnancy to protect mother & baby bones.",
          noteHi: "माँ और बच्चे की हड्डी के लिए गर्भावस्था में अक्सर दी जाती है।",
        },
        liver: {
          topicEn: "Liver",
          topicHi: "लिवर",
          tone: "safe",
          badgeEn: "Safe",
          badgeHi: "सुरक्षित",
          noteEn: "Generally safe at normal supplement strength.",
          noteHi: "सामान्य मात्रा में सुरक्षित।",
        },
        kidney: {
          topicEn: "Kidneys",
          topicHi: "किडनी",
          tone: "caution",
          badgeEn: "Stone Risk",
          badgeHi: "पथरी सावधानी",
          noteEn: "Tell doctor first if you ever had kidney stones.",
          noteHi: "पहले किडनी पथरी हुई हो तो डॉक्टर को जरूर बताएँ।",
        },
      },
    },
  },
];

export function getBodyEffectProfile(
  medicineName: string,
  saltComposition: string,
  status: VerdictStatus
): BodyEffectProfile {
  const combined = `${medicineName} ${saltComposition}`.trim();
  for (const item of PROFILES) {
    if (item.match.test(combined)) {
      return item.profile;
    }
  }

  return {
    groupTitleEn: medicineName.trim() || "Medicine Body Guide",
    groupTitleHi: medicineName.trim() || "दवा व शरीर सुरक्षा जानकारी",
    foodTimingEn: "Read strip or prescription: check before food vs after food rule",
    foodTimingHi: "पर्ची देखें: खाली पेट लेनी है या खाने के बाद, यह पक्का करें",
    helpsWithEn: "Every pill travels through your blood to target parts of your body before leaving through liver or kidneys.",
    helpsWithHi: "हर गोली खून के ज़रिए शरीर पर काम करती है और लिवर या किडनी से बाहर निकलती है।",
    bodyEffectsEn: "Mild effects across general medicines can include tummy upset, sleepiness, or slight dizziness.",
    bodyEffectsHi: "आमतौर पर हल्का पेट दर्द, नींद आना या थोड़ा चक्कर जैसे असर हो सकते हैं।",
    careWarningEn: "Always tell the medical shop if you are pregnant, breastfeeding, or have kidney/liver illness.",
    careWarningHi: "गर्भावस्था, लिवर या किडनी बीमारी हो तो दुकान या डॉक्टर को पहले बताएँ।",
    urgentHelpEn: "Skin rash, swollen face/lips, difficulty breathing, or dark yellow eyes.",
    urgentHelpHi: "त्वचा पर दाने, मुंह सूजना, सांस में दिक्कत या आँखें पीली होना।",
    badBatchImpactEn:
      status === "No Alert Found"
        ? "Store strips away from heat and moisture and check EXP date every time."
        : "An expired or failed batch can lose strength, irritate your stomach, or fail to treat your illness.",
    badBatchImpactHi:
      status === "No Alert Found"
        ? "दवा को धूप व नमी से बचाकर रखें और हमेशा EXP तारीख देखें।"
        : "खराब या एक्सपायर बैच पूरा असर नहीं करता और पेट या शरीर को नुकसान दे सकता है।",
    safetyAdvice: {
      alcohol: {
        topicEn: "Alcohol",
        topicHi: "शराब",
        tone: "caution",
        badgeEn: "Avoid",
        badgeHi: "बचें",
        noteEn: "Best avoided while taking any prescription tablets.",
        noteHi: "दवा चलते समय शराब से दूर रहना सबसे सुरक्षित है।",
      },
      pregnancy: {
        topicEn: "Pregnancy",
        topicHi: "गर्भावस्था",
        tone: "caution",
        badgeEn: "Ask Doctor",
        badgeHi: "डॉक्टर से पूछें",
        noteEn: "Confirm safety with a doctor before eating during pregnancy.",
        noteHi: "गर्भावस्था में कोई भी नई गोली डॉक्टर से पूछे बिना न खाएँ।",
      },
      liver: {
        topicEn: "Liver",
        topicHi: "लिवर",
        tone: "caution",
        badgeEn: "Ask Doctor",
        badgeHi: "डॉक्टर से पूछें",
        noteEn: "Check dose if you have any history of jaundice or fatty liver.",
        noteHi: "पीलिया या लिवर समस्या होने पर सही मात्रा पूछें।",
      },
      kidney: {
        topicEn: "Kidneys",
        topicHi: "किडनी",
        tone: "caution",
        badgeEn: "Drink Water",
        badgeHi: "पानी पिएँ",
        noteEn: "Drink a full glass of water; adjust dose if you have kidney disease.",
        noteHi: "पूरा गिलास पानी पिएँ; किडनी रोगी डॉक्टर से पूछें।",
      },
    },
  };
}
