export interface Bilingual { en: string; hi: string }
export interface ServiceGuide {
  id: string;
  title: Bilingual;
  summary: Bilingual;
  eligibility: Bilingual;
  steps: Bilingual[];
  documents: { id: string; label: Bilingual }[];
  where: Bilingual;
}

/**
 * Guidance content only. No official URLs, fees or deadlines are stated here,
 * because those change — every guide tells the user to verify on the official portal.
 */
export const SERVICES: ServiceGuide[] = [
  {
    id: "udid",
    title: { en: "UDID Card Application", hi: "यूडीआईडी कार्ड आवेदन" },
    summary: {
      en: "The Unique Disability ID (UDID) card is a single identity document for persons with disabilities, used across many government schemes.",
      hi: "यूनीक डिसेबिलिटी आईडी (यूडीआईडी) कार्ड दिव्यांगजनों के लिए एक पहचान दस्तावेज़ है, जो कई सरकारी योजनाओं में उपयोग होता है।",
    },
    eligibility: {
      en: "Persons with a disability certified by a competent medical authority. Exact categories and criteria are listed on the official UDID portal — please verify there.",
      hi: "सक्षम चिकित्सा प्राधिकरण द्वारा प्रमाणित दिव्यांगता वाले व्यक्ति। सटीक श्रेणियाँ और मानदंड आधिकारिक यूडीआईडी पोर्टल पर दिए हैं — कृपया वहाँ जाँचें।",
    },
    steps: [
      { en: "Register on the official UDID portal with your mobile number.", hi: "अपने मोबाइल नंबर से आधिकारिक यूडीआईडी पोर्टल पर पंजीकरण करें।" },
      { en: "Fill the application form and upload your documents.", hi: "आवेदन पत्र भरें और दस्तावेज़ अपलोड करें।" },
      { en: "Visit the hospital/medical board for disability assessment when called.", hi: "बुलाए जाने पर दिव्यांगता मूल्यांकन के लिए अस्पताल/मेडिकल बोर्ड जाएँ।" },
      { en: "Track application status on the portal; the card is issued after approval.", hi: "पोर्टल पर आवेदन की स्थिति देखें; स्वीकृति के बाद कार्ड जारी होता है।" },
    ],
    documents: [
      { id: "udid-photo", label: { en: "Recent passport-size photograph", hi: "हाल की पासपोर्ट आकार की फ़ोटो" } },
      { id: "udid-id", label: { en: "Identity proof (such as Aadhaar)", hi: "पहचान प्रमाण (जैसे आधार)" } },
      { id: "udid-address", label: { en: "Address proof", hi: "पता प्रमाण" } },
      { id: "udid-medical", label: { en: "Disability/medical certificate, if already issued", hi: "दिव्यांगता/चिकित्सा प्रमाण पत्र, यदि पहले से जारी हो" } },
    ],
    where: { en: "Apply on the official UDID portal of the Government of India, or through your district hospital/CMO office. Verify the current portal address and process there.", hi: "भारत सरकार के आधिकारिक यूडीआईडी पोर्टल पर, या अपने ज़िला अस्पताल/सीएमओ कार्यालय के माध्यम से आवेदन करें। वर्तमान पोर्टल पता और प्रक्रिया वहाँ जाँचें।" },
  },
  {
    id: "scholarship",
    title: { en: "Scholarship Applications", hi: "छात्रवृत्ति आवेदन" },
    summary: {
      en: "Central and state scholarships support Divyangjan students at school and college level. Most applications go through the National Scholarship Portal or your state portal.",
      hi: "केंद्र और राज्य की छात्रवृत्तियाँ विद्यालय और महाविद्यालय स्तर पर दिव्यांगजन विद्यार्थियों की सहायता करती हैं। अधिकांश आवेदन राष्ट्रीय छात्रवृत्ति पोर्टल या राज्य पोर्टल से होते हैं।",
    },
    eligibility: {
      en: "Depends on the scheme: course level, family income limit and disability percentage are common criteria. Check each scheme's guidelines on the official portal.",
      hi: "योजना पर निर्भर करता है: पाठ्यक्रम स्तर, परिवार की आय सीमा और दिव्यांगता प्रतिशत सामान्य मानदंड हैं। हर योजना के दिशानिर्देश आधिकारिक पोर्टल पर देखें।",
    },
    steps: [
      { en: "Find schemes matching your course on the National Scholarship Portal / state portal.", hi: "राष्ट्रीय छात्रवृत्ति पोर्टल / राज्य पोर्टल पर अपने पाठ्यक्रम से मेल खाती योजनाएँ खोजें।" },
      { en: "Register, fill the form carefully and upload documents before the deadline shown on the portal.", hi: "पंजीकरण करें, पत्र सावधानी से भरें और पोर्टल पर दिखाई अंतिम तिथि से पहले दस्तावेज़ अपलोड करें।" },
      { en: "Get the application verified by your institute.", hi: "अपने संस्थान से आवेदन का सत्यापन करवाएँ।" },
      { en: "Track status and keep your bank account Aadhaar-seeded for direct transfer.", hi: "स्थिति देखते रहें और सीधे हस्तांतरण के लिए बैंक खाता आधार से जुड़ा रखें।" },
    ],
    documents: [
      { id: "sch-udid", label: { en: "UDID card / disability certificate", hi: "यूडीआईडी कार्ड / दिव्यांगता प्रमाण पत्र" } },
      { id: "sch-income", label: { en: "Family income certificate", hi: "परिवार आय प्रमाण पत्र" } },
      { id: "sch-marksheet", label: { en: "Previous year marksheet", hi: "पिछले वर्ष की अंकतालिका" } },
      { id: "sch-bank", label: { en: "Bank passbook (student's account)", hi: "बैंक पासबुक (विद्यार्थी का खाता)" } },
      { id: "sch-bonafide", label: { en: "Bonafide / admission proof from institute", hi: "संस्थान से बोनाफाइड / प्रवेश प्रमाण" } },
    ],
    where: { en: "National Scholarship Portal and your state scholarship portal. Always confirm deadlines and eligibility on the official portal.", hi: "राष्ट्रीय छात्रवृत्ति पोर्टल और आपका राज्य छात्रवृत्ति पोर्टल। अंतिम तिथि और पात्रता हमेशा आधिकारिक पोर्टल पर सुनिश्चित करें।" },
  },
  {
    id: "railway",
    title: { en: "Railway Concession", hi: "रेलवे रियायत" },
    summary: {
      en: "Indian Railways offers concessional fares for persons with disabilities and, in many cases, an escort. A concession certificate / UDID-based process applies.",
      hi: "भारतीय रेल दिव्यांगजनों और कई मामलों में साथी के लिए रियायती किराया देती है। रियायत प्रमाण पत्र / यूडीआईडी आधारित प्रक्रिया लागू होती है।",
    },
    eligibility: {
      en: "Categories and concession percentages are defined by Indian Railways and differ by disability type and class. Verify the current rules on the official Indian Railways/IRCTC channels.",
      hi: "श्रेणियाँ और रियायत प्रतिशत भारतीय रेल द्वारा तय हैं और दिव्यांगता प्रकार व श्रेणी के अनुसार अलग होते हैं। वर्तमान नियम आधिकारिक भारतीय रेल/आईआरसीटीसी माध्यमों पर जाँचें।",
    },
    steps: [
      { en: "Get the concession certificate issued by a government hospital/doctor in the prescribed format, or complete the UDID-based online process if applicable.", hi: "निर्धारित प्रारूप में सरकारी अस्पताल/चिकित्सक से रियायत प्रमाण पत्र बनवाएँ, या लागू हो तो यूडीआईडी आधारित ऑनलाइन प्रक्रिया पूरी करें।" },
      { en: "Book tickets at a railway counter with the certificate, or link it for online booking as per current IRCTC process.", hi: "प्रमाण पत्र के साथ रेलवे काउंटर पर टिकट बुक करें, या वर्तमान आईआरसीटीसी प्रक्रिया के अनुसार ऑनलाइन बुकिंग के लिए जोड़ें।" },
      { en: "Carry the original certificate and ID while travelling.", hi: "यात्रा के समय मूल प्रमाण पत्र और पहचान पत्र साथ रखें।" },
    ],
    documents: [
      { id: "rail-cert", label: { en: "Railway concession certificate (prescribed format)", hi: "रेलवे रियायत प्रमाण पत्र (निर्धारित प्रारूप)" } },
      { id: "rail-udid", label: { en: "UDID card", hi: "यूडीआईडी कार्ड" } },
      { id: "rail-photo", label: { en: "Passport-size photographs", hi: "पासपोर्ट आकार की फ़ोटो" } },
      { id: "rail-id", label: { en: "Government ID proof", hi: "सरकारी पहचान प्रमाण" } },
    ],
    where: { en: "Government hospital for the certificate; railway reservation counters and IRCTC for booking. Verify current rules officially.", hi: "प्रमाण पत्र के लिए सरकारी अस्पताल; बुकिंग के लिए रेलवे आरक्षण काउंटर और आईआरसीटीसी। वर्तमान नियम आधिकारिक रूप से जाँचें।" },
  },
  {
    id: "scribe",
    title: { en: "Exam Scribe & Extra Time", hi: "परीक्षा लेखक (स्क्राइब) और अतिरिक्त समय" },
    summary: {
      en: "Students who need writing support can request a scribe and/or compensatory extra time in board, university and competitive exams, as per each exam body's rules.",
      hi: "लिखने में सहायता चाहने वाले विद्यार्थी बोर्ड, विश्वविद्यालय और प्रतियोगी परीक्षाओं में हर परीक्षा संस्था के नियमों के अनुसार स्क्राइब और/या अतिरिक्त समय का अनुरोध कर सकते हैं।",
    },
    eligibility: {
      en: "Based on disability certificate/UDID and the exam authority's guidelines. Apply well before the exam; deadlines differ by exam.",
      hi: "दिव्यांगता प्रमाण पत्र/यूडीआईडी और परीक्षा प्राधिकरण के दिशानिर्देशों के आधार पर। परीक्षा से काफी पहले आवेदन करें; अंतिम तिथि हर परीक्षा में अलग होती है।",
    },
    steps: [
      { en: "Read the exam notification's section on scribe/extra time carefully.", hi: "परीक्षा अधिसूचना में स्क्राइब/अतिरिक्त समय वाला भाग ध्यान से पढ़ें।" },
      { en: "Submit the request form with your certificate to the exam authority/institute within their deadline.", hi: "उनकी अंतिम तिथि के भीतर प्रमाण पत्र सहित अनुरोध पत्र परीक्षा प्राधिकरण/संस्थान को दें।" },
      { en: "Confirm approval and exam-day arrangements (seating, scribe details) before the exam.", hi: "परीक्षा से पहले स्वीकृति और परीक्षा-दिवस व्यवस्था (बैठक, स्क्राइब विवरण) सुनिश्चित करें।" },
    ],
    documents: [
      { id: "scribe-udid", label: { en: "UDID card / disability certificate", hi: "यूडीआईडी कार्ड / दिव्यांगता प्रमाण पत्र" } },
      { id: "scribe-form", label: { en: "Scribe/extra-time request form of the exam body", hi: "परीक्षा संस्था का स्क्राइब/अतिरिक्त समय अनुरोध पत्र" } },
      { id: "scribe-admit", label: { en: "Admit card / registration proof", hi: "प्रवेश पत्र / पंजीकरण प्रमाण" } },
    ],
    where: { en: "Your institute's exam cell and the respective exam authority (board/university/commission).", hi: "आपके संस्थान की परीक्षा शाखा और संबंधित परीक्षा प्राधिकरण (बोर्ड/विश्वविद्यालय/आयोग)।" },
  },
  {
    id: "devices",
    title: { en: "Assistive Device Schemes", hi: "सहायक उपकरण योजनाएँ" },
    summary: {
      en: "Government schemes (such as ADIP) and ALIMCO camps provide assistive devices — wheelchairs, hearing aids, white canes, Braille kits and more — free or subsidised for eligible persons.",
      hi: "सरकारी योजनाएँ (जैसे एडीआईपी) और एलिम्को शिविर पात्र व्यक्तियों को सहायक उपकरण — व्हीलचेयर, श्रवण यंत्र, सफ़ेद छड़ी, ब्रेल किट आदि — निःशुल्क या रियायती दर पर देते हैं।",
    },
    eligibility: {
      en: "Typically based on disability percentage and income criteria under the scheme. Verify current criteria through official scheme/ALIMCO channels or your district social welfare office.",
      hi: "सामान्यतः योजना के अंतर्गत दिव्यांगता प्रतिशत और आय मानदंडों पर आधारित। वर्तमान मानदंड आधिकारिक योजना/एलिम्को माध्यमों या ज़िला समाज कल्याण कार्यालय से जाँचें।",
    },
    steps: [
      { en: "Check upcoming assessment/distribution camps in your district.", hi: "अपने ज़िले में आगामी मूल्यांकन/वितरण शिविरों की जानकारी लें।" },
      { en: "Attend the assessment camp with your documents for device fitting/recommendation.", hi: "उपकरण माप/सिफ़ारिश के लिए दस्तावेज़ों सहित मूल्यांकन शिविर में जाएँ।" },
      { en: "Collect the device on the distribution date and ask about repair/warranty support.", hi: "वितरण तिथि पर उपकरण लें और मरम्मत/वारंटी सहायता के बारे में पूछें।" },
    ],
    documents: [
      { id: "dev-udid", label: { en: "UDID card / disability certificate", hi: "यूडीआईडी कार्ड / दिव्यांगता प्रमाण पत्र" } },
      { id: "dev-income", label: { en: "Income certificate", hi: "आय प्रमाण पत्र" } },
      { id: "dev-id", label: { en: "ID and address proof", hi: "पहचान और पता प्रमाण" } },
      { id: "dev-photo", label: { en: "Passport-size photographs", hi: "पासपोर्ट आकार की फ़ोटो" } },
    ],
    where: { en: "District social welfare office, ALIMCO and official scheme channels. Verify camp dates and criteria officially.", hi: "ज़िला समाज कल्याण कार्यालय, एलिम्को और आधिकारिक योजना माध्यम। शिविर तिथियाँ और मानदंड आधिकारिक रूप से जाँचें।" },
  },
];
