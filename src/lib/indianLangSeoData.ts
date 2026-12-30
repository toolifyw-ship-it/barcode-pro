// Pure TypeScript Indian regional SEO landing-page data (12 major Indian languages).
// Zero React/DOM imports so both Vite build-time pre-rendering and lazy client views share one source of truth.

export interface IndianLangPageData {
  path: string;
  hreflang: string;
  nativeName: string;
  englishName: string;
  dir: "ltr" | "rtl";
  badge: string;
  title: string;
  subtitle: string;
  overviewHeading: string;
  specsHeading: string;
  faqHeading: string;
  languagesHeading: string;
  ctaLabel: string;
  bulkCtaLabel: string;
  backLabel: string;
  targetPath: string;
  recommendedType: string;
  sampleData: string;
  specs: string[];
  faqs: Array<{ question: string; answer: string }>;
}

export const INDIAN_LANG_PAGES: Record<string, IndianLangPageData> = {
  "/bn": {
    path: "/bn",
    hreflang: "bn-IN",
    nativeName: "বাংলা",
    englishName: "Bengali",
    dir: "ltr",
    badge: "ভারতের জন্য বিনামূল্যে বারকোড ও QR স্টুডিও",
    title: "বিনামূল্যে বারকোড ও QR কোড জেনারেটর (বাংলা)",
    subtitle:
      "আপনার দোকান, কিরানা, ফার্মেসি, ই-কমার্স ও গুদামের জন্য Code 128, EAN-13, UPC-A, GS1-128 এবং UPI QR কোড তৈরি করুন ১০০% ফ্রি এবং সম্পূর্ণ প্রাইভেটভাবে — কোনো লগইন বা সার্ভার আপলোড ছাড়াই।",
    overviewHeading: "সংক্ষিপ্ত পরিচিতি",
    specsHeading: "প্রধান বৈশিষ্ট্য ও স্পেসিফিকেশন",
    faqHeading: "সচরাচর জিজ্ঞাসিত প্রশ্ন (FAQ)",
    languagesHeading: "অন্যান্য ভারতীয় ভাষা (All India Languages)",
    ctaLabel: "বারকোড স্টুডিও খুলুন",
    bulkCtaLabel: "বাল্ক Excel / CSV জেনারেটর",
    backLabel: "মূল স্টুডিওতে ফিরুন",
    targetPath: "/ean13-generator",
    recommendedType: "EAN13",
    sampleData: "8901234567890",
    specs: [
      "১৮+ ISO/GS1 ফরম্যাট সাপোর্ট: EAN-13, Code 128, UPC-A, GS1-128, QR Code, DataMatrix, PDF417 ও Aztec।",
      "কিরানা MRP (₹), ফার্মেসি Batch/EXP এবং D2C স্কু লেবেলের জন্য এক-ক্লিক প্রিসেট ও A4 স্টিকার শিট PDF।",
      "সরাসরি Excel (.xlsx) ও CSV ফাইল আপলোড করে বাল্ক বারকোড তৈরি এবং PNG, Vector SVG, ZIP, ZPL/TSPL ডাউনলোড।",
      "১০০% ব্রাউজার-লোকাল প্রসেসিং — আপনার পণ্যের দাম, SKU বা UPI তথ্য কখনো কোনো সার্ভারে যায় না।",
    ],
    faqs: [
      {
        question: "Barcoder Pro কি দোকানের কমার্শিয়াল ব্যবহারের জন্য সম্পূর্ণ ফ্রি?",
        answer:
          "হ্যাঁ। সব বারকোড, QR কোড, SVG, PNG, PDF ও Excel রিপোর্ট ১০০% ফ্রি এবং ওয়াটারমার্ক ছাড়াই কমার্শিয়াল কাজে ব্যবহার করা যায়।",
      },
      {
        question: "আমার পণ্যের SKU বা UPI আইডি কি সার্ভারে সেভ হয়?",
        answer:
          "না। সমস্ত বারকোড এবং স্ক্যানার আপনার নিজের ব্রাউজারের ভেতরেই লোকালি কাজ করে, কোনো ডেটা সার্ভারে আপলোড হয় না।",
      },
    ],
  },
  "/hi": {
    path: "/hi",
    hreflang: "hi-IN",
    nativeName: "हिन्दी",
    englishName: "Hindi",
    dir: "ltr",
    badge: "भारत के लिए मुफ़्त बारकोड और QR स्टूडियो",
    title: "मुफ़्त बारकोड और QR कोड जनरेटर (हिन्दी)",
    subtitle:
      "अपनी किराना दुकान, मेडिकल स्टोर, अमेज़न/मीशो बिज़नेस और वेयरहाउस के लिए Code 128, EAN-13, GS1-128 और UPI QR कोड बनाएँ — 100% मुफ़्त, बिना लॉगिन और पूरी प्राइवेसी के साथ।",
    overviewHeading: "त्वरित परिचय",
    specsHeading: "प्रमुख विशेषताएँ और तकनीकी विवरण",
    faqHeading: "अक्सर पूछे जाने वाले प्रश्न (FAQ)",
    languagesHeading: "अन्य भारतीय भाषाएँ (All India Languages)",
    ctaLabel: "बारकोड स्टूडियो खोलें",
    bulkCtaLabel: "बल्क Excel / CSV जनरेटर",
    backLabel: "मुख्य स्टूडियो पर लौटें",
    targetPath: "/ean13-generator",
    recommendedType: "EAN13",
    sampleData: "8901234567890",
    specs: [
      "18+ ISO/GS1 फॉर्मेट सपोर्ट: EAN-13, Code 128, UPC-A, GS1-128, QR Code, DataMatrix, PDF417 और Aztec।",
      "रिटेल MRP (₹), फ़ार्मेसी Batch/EXP और D2C SKU स्टिकर के लिए 1-टैप प्रीसेट और A4 PDF शीट प्रिंटिंग।",
      "सीधे Excel (.xlsx) और CSV अपलोड से बल्क बारकोड निर्माण और PNG, Vector SVG, ZIP, ZPL/TSPL एक्सपोर्ट।",
      "100% ब्राउज़र-लोकल प्रोसेसिंग — आपका SKU, MRP और UPI डेटा कभी भी किसी सर्वर पर अपलोड नहीं होता।",
    ],
    faqs: [
      {
        question: "क्या Barcoder Pro व्यावसायिक उपयोग के लिए पूरी तरह मुफ़्त है?",
        answer:
          "हाँ। बनाए गए सभी बारकोड, QR कोड, Vector SVG, PNG और A4 PDF लेबल बिना वॉटरमार्क के व्यावसायिक उपयोग के लिए 100% मुफ़्त हैं।",
      },
      {
        question: "क्या यहाँ से Excel (.xlsx) फ़ाइल अपलोड और डाउनलोड की जा सकती है?",
        answer:
          "हाँ। बल्क बैच क्रिएटर, MRP स्टिकर बैच और स्कैनर ऑडिट में सीधे .xlsx और CSV दोनों सपोर्ट उपलब्ध हैं।",
      },
    ],
  },
  "/ta": {
    path: "/ta",
    hreflang: "ta-IN",
    nativeName: "தமிழ்",
    englishName: "Tamil",
    dir: "ltr",
    badge: "இந்தியாவிற்கான இலவச பார்கோடு & QR ஸ்டுடியோ",
    title: "இலவச பார்கோடு & QR குறியீடு உருவாக்கி (தமிழ்)",
    subtitle:
      "மளிகை கடைகள், மருந்தகங்கள், ஈ-காமர்ஸ் மற்றும் கிடங்குகளுக்கான Code 128, EAN-13, GS1-128 மற்றும் UPI QR குறியீடுகளை 100% இலவசமாகவும் பாதுகாப்பாகவும் உங்கள் உலாவியிலேயே உருவாக்குங்கள்.",
    overviewHeading: "விரைவு அறிமுகம்",
    specsHeading: "முக்கிய அம்சங்கள் மற்றும் விவரக்குறிப்புகள்",
    faqHeading: "அடிக்கடி கேட்கப்படும் கேள்விகள் (FAQ)",
    languagesHeading: "பிற இந்திய மொழிகள் (All India Languages)",
    ctaLabel: "பார்கோடு ஸ்டுடியோவைத் திற",
    bulkCtaLabel: "Bulk Excel / CSV கருவி",
    backLabel: "முகப்பு ஸ்டுடியோவுக்குத் திரும்பு",
    targetPath: "/ean13-generator",
    recommendedType: "EAN13",
    sampleData: "8901234567890",
    specs: [
      "18+ ISO/GS1 வடிவங்கள்: EAN-13, Code 128, UPC-A, GS1-128, QR Code, DataMatrix, PDF417 மற்றும் Aztec.",
      "MRP (₹) சில்லறை ஸ்டிக்கர்கள், மருந்தக EXP லேபிள்கள் மற்றும் UPI QR ஸ்டாண்டிகளுக்கான 1-கிளிக் டெம்ப்ளேட்கள்.",
      "நேரடி Excel (.xlsx) மற்றும் CSV பதிவேற்றம்; PNG, Vector SVG, A4 PDF, ZIP மற்றும் ZPL/TSPL ஏற்றுமதி.",
      "100% உலாவிக்குள் இயங்கும் தனியுரிமை — உங்கள் SKU அல்லது விலை விவரங்கள் எந்த சர்வருக்கும் அனுப்பப்படாது.",
    ],
    faqs: [
      {
        question: "Barcoder Pro வணிக பயன்பாட்டிற்கு முழுமையாக இலவசமா?",
        answer:
          "ஆம். அனைத்து பார்கோடு மற்றும் QR குறியீடுகளும் வாட்டர்மார்க் இல்லாமல் வணிக விற்பனைக்கு 100% இலவசம்.",
      },
      {
        question: "இணையம் இல்லாமல் (Offline) இதைப் பயன்படுத்த முடியுமா?",
        answer:
          "ஆம். PWA ஆதரவு மூலம் ஒருமுறை ஏற்றிய பிறகு ஆஃப்லைனிலும் பார்கோடு உருவாக்கி சேமிக்க முடியும்.",
      },
    ],
  },
  "/te": {
    path: "/te",
    hreflang: "te-IN",
    nativeName: "తెలుగు",
    englishName: "Telugu",
    dir: "ltr",
    badge: "భారతదేశం కోసం ఉచిత బార్‌కోడ్ & QR స్టూడియో",
    title: "ఉచిత బార్‌కోడ్ & QR కోడ్ జనరేటర్ (తెలుగు)",
    subtitle:
      "కిరాణా షాపులు, ఫార్మసీలు, ఆన్‌లైన్ విక్రేతలు మరియు గోడౌన్ల కోసం Code 128, EAN-13, GS1-128 మరియు UPI QR కోడ్‌లను 100% ఉచితంగా, లాగిన్ లేకుండా నేరుగా బ్రౌజర్‌లో రూపొందించండి.",
    overviewHeading: "సంక్షిప్త పరిచయం",
    specsHeading: "ప్రధాన ఫీచర్లు & వివరాలు",
    faqHeading: "తరచుగా అడిగే ప్రశ్నలు (FAQ)",
    languagesHeading: "ఇతర భారతీయ భాషలు (All India Languages)",
    ctaLabel: "బార్‌కోడ్ స్టూడియో తెరవండి",
    bulkCtaLabel: "బల్క్ Excel / CSV టూల్",
    backLabel: "ప్రధాన స్టూడియోకు తిరిగి వెళ్ళండి",
    targetPath: "/ean13-generator",
    recommendedType: "EAN13",
    sampleData: "8901234567890",
    specs: [
      "18+ ISO/GS1 ఫార్మాట్‌లు: EAN-13, Code 128, UPC-A, GS1-128, QR Code, DataMatrix, PDF417 మరియు Aztec.",
      "MRP (₹) స్టిక్కర్లు, మెడికల్ Batch/EXP లేబుళ్లు మరియు UPI పేమెంట్ స్టాండీలకు 1-క్లిక్ ప్రీసెట్‌లు.",
      "నేరుగా Excel (.xlsx), CSV అప్‌లోడ్ మరియు PNG, Vector SVG, A4 PDF, ZIP, ZPL/TSPL డౌన్‌లోడ్.",
      "100% లోకల్ బ్రౌజర్ గోప్యత — మీ SKU, ధర లేదా UPI వివరాలు ఏ సర్వర్‌కు వెళ్ళవు.",
    ],
    faqs: [
      {
        question: "వాణిజ్య ప్యాకేజింగ్ కోసం ఈ బార్‌కోడ్‌లు ఉచితమా?",
        answer:
          "అవును. అన్ని SVG, PNG మరియు PDF బార్‌కోడ్‌లు ఎలాంటి వాటర్‌మార్క్ లేకుండా వాణిజ్య ఉపయోగం కోసం 100% ఉచితం.",
      },
      {
        question: "Excel (.xlsx) ఫైల్ నుండి ఒకేసారి అనేక బార్‌కోడ్‌లు తయారు చేయవచ్చా?",
        answer:
          "అవును. బల్క్ బ్యాచ్ క్రియేటర్‌లో .xlsx లేదా .csv అప్‌లోడ్ చేసి వందలాది లేబుళ్లను ఒకేసారి డౌన్‌లోడ్ చేయవచ్చు.",
      },
    ],
  },
  "/mr": {
    path: "/mr",
    hreflang: "mr-IN",
    nativeName: "मराठी",
    englishName: "Marathi",
    dir: "ltr",
    badge: "भारतासाठी मोफत बारकोड व QR स्टुडिओ",
    title: "मोफत बारकोड व QR कोड जनरेटर (मराठी)",
    subtitle:
      "तुमच्या किराणा दुकानासाठी, मेडिकल स्टोअरसाठी, ई-कॉमर्स आणि गोडाऊनसाठी Code 128, EAN-13, GS1-128 व UPI QR कोड 100% मोफत आणि सुरक्षितपणे थेट ब्राउझरमध्ये तयार करा.",
    overviewHeading: "थोडक्यात माहिती",
    specsHeading: "मुख्य वैशिष्ट्ये व स्पेसिफिकेशन",
    faqHeading: "नेहमी विचारले जाणारे प्रश्न (FAQ)",
    languagesHeading: "इतर भारतीय भाषा (All India Languages)",
    ctaLabel: "बारकोड स्टुडिओ उघडा",
    bulkCtaLabel: "बल्क Excel / CSV जनरेटर",
    backLabel: "मुख्य स्टुडिओकडे परत जा",
    targetPath: "/ean13-generator",
    recommendedType: "EAN13",
    sampleData: "8901234567890",
    specs: [
      "18+ ISO/GS1 फॉर्मॅट सपोर्ट: EAN-13, Code 128, UPC-A, GS1-128, QR Code, DataMatrix, PDF417 व Aztec.",
      "MRP (₹) स्टिकर्स, फार्मसी Batch/EXP लेबल्स आणि UPI पेमेंट स्टँडीसाठी 1-क्लिक प्रीसेट्स.",
      "थेट Excel (.xlsx) व CSV अपलोडसह PNG, Vector SVG, A4 PDF, ZIP आणि ZPL/TSPL डाउनलोड.",
      "100% ब्राउझर-लोकल सुरक्षितता — तुमचा SKU किंवा किंमत डेटा कोणत्याही सर्व्हरवर पाठवला जात नाही.",
    ],
    faqs: [
      {
        question: "Barcoder Pro व्यावसायिक वापरासाठी पूर्णपणे मोफत आहे का?",
        answer:
          "होय. तयार केलेले सर्व बारकोड व QR कोड वॉटरमार्कशिवाय व्यावसायिक वापरासाठी 100% मोफत आहेत.",
      },
      {
        question: "यामध्ये थर्मल प्रिंटरसाठी ZPL आणि TSPL सपोर्ट आहे का?",
        answer:
          "होय. Zebra आणि TSC थर्मल प्रिंटरसाठी थेट PDF, 300 DPI PNG आणि ZPL/TSPL कोड उपलब्ध आहेत.",
      },
    ],
  },
  "/gu": {
    path: "/gu",
    hreflang: "gu-IN",
    nativeName: "ગુજરાતી",
    englishName: "Gujarati",
    dir: "ltr",
    badge: "ભારત માટે મફત બારકોડ અને QR સ્ટુડિયો",
    title: "મફત બારકોડ અને QR કોડ જનરેટર (ગુજરાતી)",
    subtitle:
      "તમારી કરિયાણા દુકાન, ફાર્મસી, ઇ-કોમર્સ અને વેરહાઉસ માટે Code 128, EAN-13, GS1-128 અને UPI QR કોડ 100% મફત અને સંપૂર્ણ પ્રાઈવસી સાથે સીધા બ્રાઉઝરમાં બનાવો.",
    overviewHeading: "ટૂંકી માહિતી",
    specsHeading: "મુખ્ય સુવિધાઓ અને વિશિષ્ટતાઓ",
    faqHeading: "વારંવાર પૂછાતા પ્રશ્નો (FAQ)",
    languagesHeading: "અન્ય ભારતીય ભાષાઓ (All India Languages)",
    ctaLabel: "બારકોડ સ્ટુડિયો ખોલો",
    bulkCtaLabel: "બલ્ક Excel / CSV ટૂલ",
    backLabel: "મુખ્ય સ્ટુડિયો પર પાછા જાઓ",
    targetPath: "/ean13-generator",
    recommendedType: "EAN13",
    sampleData: "8901234567890",
    specs: [
      "18+ ISO/GS1 ફોર્મેટ સપોર્ટ: EAN-13, Code 128, UPC-A, GS1-128, QR Code, DataMatrix, PDF417 અને Aztec.",
      "MRP (₹) સ્ટીકર, ફાર્મસી Batch/EXP અને UPI QR સ્ટેન્ડી માટે 1-ક્લિક પ્રીસેટ્સ.",
      "સીધું Excel (.xlsx) અને CSV અપલોડ; PNG, Vector SVG, A4 PDF, ZIP અને ZPL/TSPL એક્સપોર્ટ.",
      "100% લોકલ બ્રાઉઝર પ્રોસેસિંગ — તમારો SKU અથવા પ્રાઈસ ડેટા ક્યારેય સર્વર પર અપલોડ થતો નથી.",
    ],
    faqs: [
      {
        question: "શું Barcoder Pro વેપારી ઉપયોગ માટે બિલકુલ મફત છે?",
        answer:
          "હા. બધા બારકોડ અને QR કોડ વોટરમાર્ક વગર વ્યાવસાયિક પેકેજિંગ માટે 100% મફત છે.",
      },
      {
        question: "શું A4 સ્ટીકર શીટ પર બહુવિધ લેબલ પ્રિન્ટ કરી શકાય છે?",
        answer:
          "હા. 10-up, 24-up, 30-up અને 40-up A4 સ્ટીકર PDF શીટ સીધી ડાઉનલોડ કરી શકાય છે.",
      },
    ],
  },
  "/kn": {
    path: "/kn",
    hreflang: "kn-IN",
    nativeName: "ಕನ್ನಡ",
    englishName: "Kannada",
    dir: "ltr",
    badge: "ಭಾರತಕ್ಕಾಗಿ ಉಚಿತ ಬಾರ್‌ಕೋಡ್ & QR ಸ್ಟುಡಿಯೋ",
    title: "ಉಚಿತ ಬಾರ್‌ಕೋಡ್ ಮತ್ತು QR ಕೋಡ್ ಜನರೇಟರ್ (ಕನ್ನಡ)",
    subtitle:
      "ಕಿರಾಣಿ ಅಂಗಡಿಗಳು, ಫಾರ್ಮಸಿಗಳು, ಆನ್‌ಲೈನ್ ಮಾರಾಟಗಾರರು ಮತ್ತು ಗೋದಾಮುಗಳಿಗಾಗಿ Code 128, EAN-13, GS1-128 ಮತ್ತು UPI QR ಕೋಡ್‌ಗಳನ್ನು 100% ಉಚಿತವಾಗಿ ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನಲ್ಲಿಯೇ ತಯಾರಿಸಿ.",
    overviewHeading: "ಸಂಕ್ಷಿಪ್ತ ಪರಿಚಯ",
    specsHeading: "ಪ್ರಮುಖ ವೈಶಿಷ್ಟ್ಯಗಳು",
    faqHeading: "ಪದೇ ಪದೇ ಕೇಳಲಾಗುವ ಪ್ರಶ್ನೆಗಳು (FAQ)",
    languagesHeading: "ಇತರ ಭಾರತೀಯ ಭಾಷೆಗಳು (All India Languages)",
    ctaLabel: "ಬಾರ್‌ಕೋಡ್ ಸ್ಟುಡಿಯೋ ತೆರೆಯಿರಿ",
    bulkCtaLabel: "ಬಲ್ಕ್ Excel / CSV ಟೂಲ್",
    backLabel: "ಮುಖ್ಯ ಸ್ಟುಡಿಯೋಗೆ ಹಿಂತಿರುಗಿ",
    targetPath: "/ean13-generator",
    recommendedType: "EAN13",
    sampleData: "8901234567890",
    specs: [
      "18+ ISO/GS1 ಫಾರ್ಮ್ಯಾಟ್‌ಗಳು: EAN-13, Code 128, UPC-A, GS1-128, QR Code, DataMatrix, PDF417 ಮತ್ತು Aztec.",
      "MRP (₹) ಸ್ಟಿಕ್ಕರ್‌ಗಳು, ಮೆಡಿಕಲ್ Batch/EXP ಲೇಬಲ್‌ಗಳು ಮತ್ತು UPI QR ಸ್ಟ್ಯಾಂಡಿಗೆ 1-ಕ್ಲಿಕ್ ಟೆಂಪ್ಲೇಟ್‌ಗಳು.",
      "ನೇರ Excel (.xlsx), CSV ಅಪ್‌ಲೋಡ್ ಹಾಗೂ PNG, Vector SVG, A4 PDF, ZIP ಮತ್ತು ZPL/TSPL ಡೌನ್‌ಲೋಡ್.",
      "100% ಲೋಕಲ್ ಬ್ರೌಸರ್ ಸುರಕ್ಷತೆ — ನಿಮ್ಮ SKU ಅಥವಾ ಬೆಲೆ ಮಾಹಿತಿ ಯಾವುದೇ ಸರ್ವರ್‌ಗೆ ಹೋಗುವುದಿಲ್ಲ.",
    ],
    faqs: [
      {
        question: "ಈ ಬಾರ್‌ಕೋಡ್‌ಗಳನ್ನು ವಾಣಿಜ್ಯ ಮಾರಾಟಕ್ಕೆ ಬಳಸಬಹುದೇ?",
        answer:
          "ಹೌದು. ವಾಟರ್‌ಮಾರ್ಕ್ ಇಲ್ಲದೆ ವಾಣಿಜ್ಯ ಪ್ಯಾಕೇಜಿಂಗ್ ಮತ್ತು ಅಂಗಡಿಗಳಿಗೆ 100% ಉಚಿತವಾಗಿ ಬಳಸಬಹುದು.",
      },
      {
        question: "ಮೊಬೈಲ್ ಕ್ಯಾಮೆರಾದಿಂದ ಬಾರ್‌ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಬಹುದೇ?",
        answer:
          "ಹೌದು. ಬಿಲ್ಟ್-ಇನ್ ಕ್ಯಾಮೆರಾ ಸ್ಕ್ಯಾನರ್ ಮೂಲಕ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ Excel (.xlsx) ಅಥವಾ CSV ಶೀಟ್‌ಗೆ ರಫ್ತು ಮಾಡಬಹುದು.",
      },
    ],
  },
  "/ml": {
    path: "/ml",
    hreflang: "ml-IN",
    nativeName: "മലയാളം",
    englishName: "Malayalam",
    dir: "ltr",
    badge: "ഇന്ത്യയ്‌ക്കായുള്ള സൗജന്യ ബാർകോഡ് & QR സ്റ്റുഡിയോ",
    title: "സൗജന്യ ബാർകോഡ് & QR കോഡ് ജനറേറ്റർ (മലയാളം)",
    subtitle:
      "പലചരക്ക് കടകൾ, ഫാർമസികൾ, ഇ-കൊമേഴ്‌സ്, വെയർഹൗസുകൾ എന്നിവയ്ക്കായി Code 128, EAN-13, GS1-128, UPI QR കോഡുകൾ 100% സൗജന്യമായും സുരക്ഷിതമായും ബ്രൗസറിൽ തന്നെ നിർമ്മിക്കൂ.",
    overviewHeading: "ലഘു വിവരണം",
    specsHeading: "പ്രധാന സവിശേഷതകൾ",
    faqHeading: "പതിവ് ചോദ്യങ്ങൾ (FAQ)",
    languagesHeading: "മറ്റ് ഇന്ത്യൻ ഭാഷകൾ (All India Languages)",
    ctaLabel: "ബാർകോഡ് സ്റ്റുഡിയോ തുറക്കുക",
    bulkCtaLabel: "ബൾക്ക് Excel / CSV ടൂൾ",
    backLabel: "പ്രധാന സ്റ്റുഡിയോയിലേക്ക് മടങ്ങുക",
    targetPath: "/ean13-generator",
    recommendedType: "EAN13",
    sampleData: "8901234567890",
    specs: [
      "18+ ISO/GS1 ഫോർമാറ്റുകൾ: EAN-13, Code 128, UPC-A, GS1-128, QR Code, DataMatrix, PDF417, Aztec.",
      "MRP (₹) സ്റ്റിക്കറുകൾ, ഫാർമസി Batch/EXP ലേബലുകൾ, UPI QR സ്റ്റാൻഡികൾക്കുള്ള 1-ക്ലിക്ക് പ്രീസെറ്റുകൾ.",
      "നേരിട്ടുള്ള Excel (.xlsx), CSV അപ്‌ലോഡ്; PNG, Vector SVG, A4 PDF, ZIP, ZPL/TSPL എക്‌സ്‌പോർട്ട്.",
      "100% ബ്രൗസർ-ലോക്കൽ സ്വകാര്യത — നിങ്ങളുടെ SKU വിവരങ്ങൾ ഒരിക്കലും സെർവറിലേക്ക് അയക്കില്ല.",
    ],
    faqs: [
      {
        question: "Barcoder Pro വാണിജ്യ ഉപയോഗത്തിന് പൂർണ്ണമായും സൗജന്യമാണോ?",
        answer:
          "അതെ. എല്ലാ ബാർകോഡുകളും QR കോഡുകളും വാട്ടർമാർക്ക് ഇല്ലാതെ 100% സൗജന്യമാണ്.",
      },
      {
        question: "മൊബൈൽ ആപ്പ് പോലെ ഓഫ്‌ലൈനിൽ ഉപയോഗിക്കാമോ?",
        answer:
          "അതെ. PWA ആയി ഇൻസ്റ്റാൾ ചെയ്ത് ഇന്റർനെറ്റ് ഇല്ലാതെയും ഉപയോഗിക്കാൻ കഴിയും.",
      },
    ],
  },
  "/pa": {
    path: "/pa",
    hreflang: "pa-IN",
    nativeName: "ਪੰਜਾਬੀ",
    englishName: "Punjabi",
    dir: "ltr",
    badge: "ਭਾਰਤ ਲਈ ਮੁਫ਼ਤ ਬਾਰਕੋਡ ਅਤੇ QR ਸਟੂਡੀਓ",
    title: "ਮੁਫ਼ਤ ਬਾਰਕੋਡ ਅਤੇ QR ਕੋਡ ਜਨਰੇਟਰ (ਪੰਜਾਬੀ)",
    subtitle:
      "ਆਪਣੀ ਕਰਿਆਨਾ ਦੁਕਾਨ, ਮੈਡੀਕਲ ਸਟੋਰ, ਈ-ਕਾਮਰਸ ਅਤੇ ਗੋਦਾਮ ਲਈ Code 128, EAN-13, GS1-128 ਅਤੇ UPI QR ਕੋਡ 100% ਮੁਫ਼ਤ ਅਤੇ ਪੂਰੀ ਪ੍ਰਾਈਵੇਸੀ ਨਾਲ ਸਿੱਧੇ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਬਣਾਓ।",
    overviewHeading: "ਸੰਖੇਪ ਜਾਣਕਾਰੀ",
    specsHeading: "ਮੁੱਖ ਵਿਸ਼ੇਸ਼ਤਾਵਾਂ",
    faqHeading: "ਅਕਸਰ ਪੁੱਛੇ ਜਾਣ ਵਾਲੇ ਸਵਾਲ (FAQ)",
    languagesHeading: "ਹੋਰ ਭਾਰਤੀ ਭਾਸ਼ਾਵਾਂ (All India Languages)",
    ctaLabel: "ਬਾਰਕੋਡ ਸਟੂਡੀਓ ਖੋਲ੍ਹੋ",
    bulkCtaLabel: "ਬਲਕ Excel / CSV ਟੂਲ",
    backLabel: "ਮੁੱਖ ਸਟੂਡੀਓ 'ਤੇ ਵਾਪਸ ਜਾਓ",
    targetPath: "/ean13-generator",
    recommendedType: "EAN13",
    sampleData: "8901234567890",
    specs: [
      "18+ ISO/GS1 ਫਾਰਮੈਟ: EAN-13, Code 128, UPC-A, GS1-128, QR Code, DataMatrix, PDF417 ਅਤੇ Aztec.",
      "MRP (₹) ਸਟਿੱਕਰ, ਫਾਰਮੇਸੀ Batch/EXP ਲੇਬਲ ਅਤੇ UPI QR ਸਟੈਂਡੀ ਲਈ 1-ਕਲਿੱਕ ਪ੍ਰੀਸੈੱਟ।",
      "ਸਿੱਧਾ Excel (.xlsx) ਅਤੇ CSV ਅਪਲੋਡ; PNG, Vector SVG, A4 PDF, ZIP ਅਤੇ ZPL/TSPL ਡਾਊਨਲੋਡ।",
      "100% ਲੋਕਲ ਬ੍ਰਾਊਜ਼ਰ ਪ੍ਰੋਸੈਸਿੰਗ — ਤੁਹਾਡਾ SKU ਜਾਂ ਕੀਮਤ ਡੇਟਾ ਕਿਸੇ ਸਰਵਰ 'ਤੇ ਨਹੀਂ ਜਾਂਦਾ।",
    ],
    faqs: [
      {
        question: "ਕੀ Barcoder Pro ਵਪਾਰਕ ਵਰਤੋਂ ਲਈ ਪੂਰੀ ਤਰ੍ਹਾਂ ਮੁਫ਼ਤ ਹੈ?",
        answer:
          "ਹਾਂ। ਸਾਰੇ ਬਾਰਕੋਡ ਅਤੇ QR ਕੋਡ ਵਾਟਰਮਾਰਕ ਤੋਂ ਬਿਨਾਂ ਵਪਾਰਕ ਵਰਤੋਂ ਲਈ 100% ਮੁਫ਼ਤ ਹਨ।",
      },
      {
        question: "ਕੀ Excel (.xlsx) ਫਾਈਲ ਤੋਂ ਬਲਕ ਬਾਰਕੋਡ ਬਣਦੇ ਹਨ?",
        answer:
          "ਹਾਂ। ਬਲਕ ਬੈਚ ਕ੍ਰਿਏਟਰ ਵਿੱਚ .xlsx ਜਾਂ .csv ਫਾਈਲ ਅਪਲੋਡ ਕਰਕੇ ਤੁਰੰਤ ਲੇਬਲ ਬਣਾਏ ਜਾ ਸਕਦੇ ਹਨ।",
      },
    ],
  },
  "/or": {
    path: "/or",
    hreflang: "or-IN",
    nativeName: "ଓଡ଼ିଆ",
    englishName: "Odia",
    dir: "ltr",
    badge: "ଭାରତ ପାଇଁ ମାଗଣା ବାରକୋଡ୍ ଏବଂ QR ଷ୍ଟୁଡିଓ",
    title: "ମାଗଣା ବାରକୋଡ୍ ଏବଂ QR କୋଡ୍ ଜେନେରେଟର (ଓଡ଼ିଆ)",
    subtitle:
      "ଆପଣଙ୍କ ଦୋକାନ, ଫାର୍ମାସି, ଇ-କମର୍ସ ଏବଂ ଗୋଦାମ ପାଇଁ Code 128, EAN-13, GS1-128 ଏବଂ UPI QR କୋଡ୍ 100% ମାଗଣାରେ ଓ ସମ୍ପୂର୍ଣ୍ଣ ସୁରକ୍ଷିତ ଭାବେ ବ୍ରାଉଜରରେ ତିଆରି କରନ୍ତୁ।",
    overviewHeading: "ସଂକ୍ଷିପ୍ତ ପରିଚୟ",
    specsHeading: "ମୁଖ୍ୟ ବୈଶିଷ୍ଟ୍ୟଗୁଡ଼ିକ",
    faqHeading: "ବାରମ୍ବାର ପଚରାଯାଉଥିବା ପ୍ରଶ୍ନ (FAQ)",
    languagesHeading: "ଅନ୍ୟ ଭାରତୀୟ ଭାଷା (All India Languages)",
    ctaLabel: "ବାରକୋଡ୍ ଷ୍ଟୁଡିଓ ଖୋଲନ୍ତୁ",
    bulkCtaLabel: "ବଲ୍କ Excel / CSV ଟୁଲ୍",
    backLabel: "ମୁଖ୍ୟ ଷ୍ଟୁଡିଓକୁ ଫେରନ୍ତୁ",
    targetPath: "/ean13-generator",
    recommendedType: "EAN13",
    sampleData: "8901234567890",
    specs: [
      "18+ ISO/GS1 ଫର୍ମାଟ୍: EAN-13, Code 128, UPC-A, GS1-128, QR Code, DataMatrix, PDF417 ଓ Aztec.",
      "MRP (₹) ଷ୍ଟିକର, ଫାର୍ମାସି Batch/EXP ଲେବଲ୍ ଏବଂ UPI QR ଷ୍ଟାଣ୍ଡି ପାଇଁ 1-କ୍ଲିକ୍ ପ୍ରିସେଟ୍।",
      "ସିଧାସଳଖ Excel (.xlsx) ଓ CSV ଅପଲୋଡ୍; PNG, Vector SVG, A4 PDF, ZIP ଓ ZPL/TSPL ଡାଉନଲୋଡ୍।",
      "100% ବ୍ରାଉଜର-ଲୋକାଲ୍ ପ୍ରାଇଭେସି — ଆପଣଙ୍କ SKU କିମ୍ବା ମୂଲ୍ୟ ତଥ୍ୟ କୌଣସି ସର୍ଭରକୁ ଯାଏ ନାହିଁ।",
    ],
    faqs: [
      {
        question: "ବ୍ୟବସାୟିକ ବ୍ୟବହାର ପାଇଁ Barcoder Pro ମାଗଣା କି?",
        answer:
          "ହଁ। ସମସ୍ତ ବାରକୋଡ୍ ଓ QR କୋଡ୍ ୱାଟରମାର୍କ ବିନା ବ୍ୟବସାୟିକ ବ୍ୟବହାର ପାଇଁ 100% ମାଗଣା।",
      },
      {
        question: "A4 ଷ୍ଟିକର ସିଟ୍‌ରେ ଏକାଧିକ ବାରକୋଡ୍ ପ୍ରିଣ୍ଟ ହୋଇପାରିବ କି?",
        answer:
          "ହଁ। 10-up, 24-up, 30-up ଓ 40-up A4 PDF ଷ୍ଟିକର ବୁକ୍‌ଲେଟ୍ ସହଜରେ ଡାଉନଲୋଡ୍ କରନ୍ତୁ।",
      },
    ],
  },
  "/as": {
    path: "/as",
    hreflang: "as-IN",
    nativeName: "অসমীয়া",
    englishName: "Assamese",
    dir: "ltr",
    badge: "ভাৰতৰ বাবে বিনামূলীয়া বাৰকোড আৰু QR ষ্টুডিঅ’",
    title: "বিনামূলীয়া বাৰকোড আৰু QR কোড জেনেৰেটৰ (অসমীয়া)",
    subtitle:
      "আপোনাৰ দোকান, ফাৰ্মাচী, ই-কমাৰ্চ আৰু গুদামৰ বাবে Code 128, EAN-13, GS1-128 আৰু UPI QR কোড 100% বিনামূলীয়াকৈ আৰু লগইন নোহোৱাকৈ নিজৰ ব্ৰাউজাৰতেই তৈয়াৰ কৰক।",
    overviewHeading: "চমু পৰিচয়",
    specsHeading: "মুখ্য বৈশিষ্ট্যসমূহ",
    faqHeading: "সঘনাই সোধা প্ৰশ্ন (FAQ)",
    languagesHeading: "অন্যান্য ভাৰতীয় ভাষা (All India Languages)",
    ctaLabel: "বাৰকোড ষ্টুডিঅ’ খোলক",
    bulkCtaLabel: "বাল্ক Excel / CSV টুল",
    backLabel: "মূল ষ্টুডিঅ’লৈ উভতি যাওক",
    targetPath: "/ean13-generator",
    recommendedType: "EAN13",
    sampleData: "8901234567890",
    specs: [
      "18+ ISO/GS1 ফৰ্মেট: EAN-13, Code 128, UPC-A, GS1-128, QR Code, DataMatrix, PDF417 আৰু Aztec।",
      "MRP (₹) ষ্টিকাৰ, ফাৰ্মাচী Batch/EXP লেবেল আৰু UPI QR ষ্টেণ্ডিৰ বাবে 1-ক্লিক প্ৰিছেট।",
      "পোনপটীয়া Excel (.xlsx) আৰু CSV আপলোড; PNG, Vector SVG, A4 PDF, ZIP আৰু ZPL/TSPL ডাউনলোড।",
      "100% ব্ৰাউজাৰ-লোকেল গোপনীয়তা — আপোনাৰ SKU বা মূল্যৰ তথ্য কোনো চাৰ্ভাৰলৈ নাযায়।",
    ],
    faqs: [
      {
        question: "ব্যৱসায়িক ব্যৱহাৰৰ বাবে Barcoder Pro সম্পূৰ্ণ বিনামূলীয়া নেকি?",
        answer:
          "হয়। সকলো বাৰকোড আৰু QR কোড ৱাটাৰমাৰ্ক নোহোৱাকৈ ব্যৱসায়িক ব্যৱহাৰৰ বাবে 100% বিনামূলীয়া।",
      },
      {
        question: "ইণ্টাৰনেট অবিহনে অফলাইনত চলাব পাৰি নেকি?",
        answer:
          "হয়। PWA ছাপৰ্টৰ সহায়ত এবাৰ লোড হোৱাৰ পিছত অফলাইনতো কাম কৰে।",
      },
    ],
  },
  "/ur": {
    path: "/ur",
    hreflang: "ur-IN",
    nativeName: "اردو",
    englishName: "Urdu",
    dir: "rtl",
    badge: "بھارت کے لیے مفت بارکوڈ اور QR اسٹوڈیو",
    title: "مفت بارکوڈ اور QR کوڈ جنریٹر (اردو)",
    subtitle:
      "اپنی دکان، فارمیسی، ای کامرس اور گودام کے لیے Code 128، EAN-13، GS1-128 اور UPI QR کوڈز 100% مفت، بغیر لاگ ان اور مکمل پرائیویسی کے ساتھ براہِ راست اپنے براؤزر میں بنائیں۔",
    overviewHeading: "مختصر تعارف",
    specsHeading: "نمایاں خصوصیات اور تفصیلات",
    faqHeading: "اکثر پوچھے گئے سوالات (FAQ)",
    languagesHeading: "دیگر ہندوستانی زبانیں (All India Languages)",
    ctaLabel: "بارکوڈ اسٹوڈیو کھولیں",
    bulkCtaLabel: "بلک Excel / CSV ٹول",
    backLabel: "مین اسٹوڈیو پر واپس جائیں",
    targetPath: "/ean13-generator",
    recommendedType: "EAN13",
    sampleData: "8901234567890",
    specs: [
      "18 سے زائد ISO/GS1 فارمیٹس: EAN-13، Code 128، UPC-A، GS1-128، QR Code، DataMatrix، PDF417 اور Aztec۔",
      "ریٹیل MRP (₹) اسٹیکرز، فارمیسی Batch/EXP لیبلز اور UPI QR اسٹینڈی کے لیے ون کلک پری سیٹس۔",
      "براہِ راست Excel (.xlsx) اور CSV اپلوڈ؛ PNG، Vector SVG، A4 PDF، ZIP اور ZPL/TSPL ڈاؤن لوڈ۔",
      "100% براؤزر لوکل پرائیویسی — آپ کا SKU یا قیمت کا ڈیٹا کسی سرور پر اپلوڈ نہیں ہوتا۔",
    ],
    faqs: [
      {
        question: "کیا Barcoder Pro تجارتی استعمال کے لیے مکمل طور پر مفت ہے؟",
        answer:
          "جی ہاں۔ تمام بارکوڈز اور QR کوڈز واٹر مارک کے بغیر تجارتی استعمال کے لیے 100% مفت ہیں۔",
      },
      {
        question: "کیا Excel (.xlsx) فائل سے متعدد بارکوڈز بنائے جا سکتے ہیں؟",
        answer:
          "جی ہاں۔ بلک بیچ کریئٹر میں .xlsx یا .csv فائل اپلوڈ کر کے فوراً لیبلز اور رپورٹ ڈاؤن لوڈ کی جا سکتی ہے۔",
      },
    ],
  },
};

export const INDIAN_LANG_LIST: IndianLangPageData[] = Object.values(INDIAN_LANG_PAGES);
