/**
 * ScamSathi AI — Commercial Startup Web Application
 * Features: Three.js 3D WebGL Shield, Indic Multi-Language Translation Engine,
 * Truecaller-Style Phone OTP Auth, and Enterprise Defense Suite.
 */

// Selector Helper
const $ = (id) => document.getElementById(id);

// App State
const state = {
  currentLang: localStorage.getItem('scamsathi_lang') || 'en',
  user: null,
  token: localStorage.getItem('scamsathi_token') || null,
  pendingPhone: '',
  devOtp: '',
  currentOcrFile: null,
  ussd: {
    active: false,
    step: 1,
    sessionId: 'USSD-' + Math.floor(1000 + Math.random() * 9000),
    typedInput: ''
  }
};

// ==========================================================================
// 1. INDIC MULTI-LANGUAGE TRANSLATION DICTIONARY & COMPLETE HINDI ENGINE
// ==========================================================================
const i18nDict = {
  en: {
    tagline: "NATIONAL CYBER DEFENSE",
    navFeatures: "Features",
    navTelemetry: "Live Telemetry",
    navBharat: "Keypad Bharat",
    navAndroid: "Android Overlay",
    navSuite: "🛡️ Defense Console",
    btnSignIn: "Sign In with Phone",
    heroBadge: "NATIONAL ANTI-FRAUD DEFENSE NETWORK",
    heroTitle: "Stop Scams Before They Steal Your <span class='gradient-text'>Life Savings.</span>",
    heroDesc: "Defending 1.4 Billion citizens against Digital Arrest, Electricity bill power cut extortions, Fake Loan blackmail, and Malicious Banking APKs with sub-20ms Caller ID Radar, Screenshot Vision, and Keypad Phone support.",
    heroCtaPrimary: "⚡ GET FREE PROTECTION NOW",
    heroCtaSecondary: "💻 EXPLORE DEFENSE SUITE →",
    statScamsBlocked: "Scams Blocked Today",
    statLossPrevented: "Citizen Savings Protected",
    statRadarSpeed: "Truecaller Radar Speed",
    hudTrustIndex: "BIOMETRIC TRUST RADAR",
    hudThreatStatus: "ACTIVE PROTECTION",
    hud3dHint: "👆 Move cursor or touch to rotate 3D Holographic Cyber Shield",
    btnTestScan: "ANALYZE NOW →",
    tagPillars: "PROPRIETARY DEFENSE TECHNOLOGIES",
    titlePillars: "Built from Scratch for Uncompromising Security",
    subPillars: "Every layer is engineered to detect social engineering manipulation, illegal VoIP gateways, and zero-day banking phishing.",
    langSelectTitle: "Choose Your Cyber Defense Language",
    langSelectSubtitle: "Select language for Defense Console, Voice Alerts & Legal FIR Dossiers"
  },
  hi: {
    tagline: "राष्ट्रीय साइबर सुरक्षा मंच",
    navFeatures: "सुविधाएं",
    navTelemetry: "लाइव आंकड़े",
    navBharat: "कीपैड भारत",
    navAndroid: "एंड्रॉइड सुरक्षा",
    navSuite: "🛡️ सुरक्षा कंसोल",
    btnSignIn: "मोबाइल से लॉगिन करें",
    heroBadge: "राष्ट्रीय साइबर सुरक्षा नेटवर्क",
    heroTitle: "धोखाधड़ी को अपनी <span class='gradient-text'>गाढ़ी कमाई</span> लूटने से पहले ही रोकें।",
    heroDesc: "1.4 अरब भारतीयों को डिजिटल अरेस्ट, बिजली बिल कटने की धमकी, लोन ब्लैकमेल और फर्जी बैंकिंग ऐप से बचाने वाला पहला स्वदेशी साइबर रक्षा मंच।",
    heroCtaPrimary: "⚡ मुफ्त सुरक्षा शुरू करें",
    heroCtaSecondary: "💻 सुरक्षा कंसोल खोलें →",
    statScamsBlocked: "आज रोके गए फ्रॉड",
    statLossPrevented: "बचाई गई नागरिक पूंजी",
    statRadarSpeed: "ट्रूकॉलर रडार स्पीड",
    hudTrustIndex: "बायोमेट्रिक ट्रस्ट रडार",
    hudThreatStatus: "सक्रिय सुरक्षा",
    hud3dHint: "👆 3D होलोग्राफिक शील्ड को घुमाने के लिए कर्सर हिलाएं",
    btnTestScan: "तुरंत जांचें →",
    tagPillars: "स्वायत्त साइबर सुरक्षा तकनीक",
    titlePillars: "नागरिकों की अटूट सुरक्षा के लिए निर्मित",
    subPillars: "सोशल इंजीनियरिंग, फर्जी कॉल और बैंक फिशिंग को पकड़ने के लिए समर्पित तकनीक।",
    langSelectTitle: "अपनी साइबर सुरक्षा भाषा चुनें",
    langSelectSubtitle: "सुरक्षा कंसोल, बोलकर समझाने वाली आवाज़ व एफआईआर शिकायत पत्र हेतु अपनी पसंदीदा भाषा चुनें"
  },
  hinglish: {
    tagline: "NATIONAL CYBER DEFENSE",
    navFeatures: "Features",
    navTelemetry: "Live Stats",
    navBharat: "Keypad Bharat",
    navAndroid: "Android App",
    navSuite: "🛡️ Defense Suite",
    btnSignIn: "Phone se Login",
    heroBadge: "NATIONAL ANTI-FRAUD DEFENSE NETWORK",
    heroTitle: "Scams ko apni <span class='gradient-text'>Life Savings</span> lootne se pehle roko.",
    heroDesc: "140 Crore Indians ke liye Digital Arrest, Bijli bill power cut scam, Fake Loan blackmail aur Banking APKs ke khilaaf instant Truecaller-style radar aur Keypad phone protection.",
    heroCtaPrimary: "⚡ GET FREE PROTECTION NOW",
    heroCtaSecondary: "💻 DEFENSE SUITE KHOLO →",
    statScamsBlocked: "Scams Blocked Today",
    statLossPrevented: "Savings Protected",
    statRadarSpeed: "Radar Response Speed",
    hudTrustIndex: "BIOMETRIC TRUST RADAR",
    hudThreatStatus: "ACTIVE PROTECTION",
    hud3dHint: "👆 3D Holographic Shield ko rotate karne ke liye mouse move karein",
    btnTestScan: "ANALYZE KAREIN →",
    tagPillars: "PROPRIETARY CYBER DEFENSE",
    titlePillars: "Real Startup Grade Cyber Security",
    subPillars: "Phone calls, SMS, WhatsApp screenshots aur dark web leaks ka instant transparent analysis.",
    langSelectTitle: "Apni Cyber Defense Language Chunein",
    langSelectSubtitle: "Console, Voice Alerts aur 1930 FIR Dossier ke liye language select karein"
  }
};

const suiteTabTranslations = {
  ocr: { en: '📸 Screenshot OCR', hi: '📸 विजुअल ओसीआर जांच', hinglish: '📸 Visual OCR Scan' },
  threat: { en: '🌐 Threat Intel', hi: '🌐 थ्रेट इंटेलिजेंस', hinglish: '🌐 Threat Intel Radar' },
  darkweb: { en: '🕵️ Dark Web', hi: '🕵️ डार्क वेब ब्रीच मॉनिटर', hinglish: '🕵️ Dark Web Breach' },
  caller: { en: '📞 Caller & SMS Radar', hi: '📞 कॉलर व एसएमएस रडार', hinglish: '📞 Caller & Header Radar' },
  dossier: { en: '⚖️ Cyber Cell 1930 Dossier', hi: '⚖️ 1930 एफआईआर शिकायत पत्र', hinglish: '⚖️ 1930 FIR Dossier' },
  keypad: { en: '📱 Keypad Bharat', hi: '📱 कीपैड भारत सुरक्षा', hinglish: '📱 Keypad Bharat USSD' },
  android: { en: '📲 Android Assist', hi: '📲 एंड्रॉइड फ्लोटिंग शील्ड', hinglish: '📲 Android Shield' },
  reports: { en: '📋 Community Intel', hi: '📋 नागरिक फ्रॉड रिपोर्ट धारा', hinglish: '📋 Community Feed' }
};

const dashboardTextMap = {
  hi: {
    'Upload Screenshot Evidence': 'स्क्रीनशॉट सबूत अपलोड करें',
    'Drag & Drop Screenshot here': 'यहाँ स्क्रीनशॉट फोटो छोड़ें',
    'or click to browse, or press Ctrl + V to paste from clipboard': 'या फाइल चुनें, अथवा क्लिपबोर्ड से पेस्ट करने के लिए Ctrl + V दबाएं',
    'Select Image File': 'फ़ोटो फ़ाइल चुनें',
    'Waiting for image upload...': 'फ़ोटो अपलोड की प्रतीक्षा में...',
    'Visual Threat Forensics': 'विजुअल थ्रेट फॉरेंसिक विश्लेषण',
    'EXTRACT TEXT & ANALYZE THREATS →': 'टेक्स्ट निकालें और साइबर खतरे जांचें →',
    'Multi-Vector Threat Intelligence Engine': 'मल्टी-वेक्टर साइबर थ्रेट इंटेलिजेंस इंजन',
    'ENTER SUSPICIOUS CONTENT TO SCAN': 'जांच हेतु संदिग्ध मैसेज, लिंक या विवरण दर्ज करें',
    'EXECUTE DEEP FORENSIC SCAN →': 'गहन साइबर फॉरेंसिक जांच शुरू करें →',
    'Threat Forensic Report': 'विस्तृत साइबर थ्रेट फॉरेंसिक रिपोर्ट',
    'CRITICAL DETECTED': 'अत्यंत गंभीर साइबर खतरा',
    'SUSPICIOUS DETECTED': 'संदेहास्पद फ्रॉड का संकेत',
    'SAFE DETECTED': 'सुरक्षित संदेश',
    'Zero-Knowledge Breach Radar': 'जीरो-नॉलेज डेटा लीक व ब्रीच रडार',
    'Scan 1.2+ Billion Leaked Credentials': '1.2 अरब से अधिक लीक रिकॉर्ड्स में जांचें',
    'SCAN 1.2B+ RECORDS...': '1.2 अरब डेटाबेस में जांचें →',
    'CRITICAL EXPOSURE': 'गंभीर डेटा लीक',
    'SECURE / UNEXPOSED': 'सुरक्षित / कोई लीक नहीं',
    'Truecaller-Style Smart Radar': 'ट्रूकॉलर-स्टाइल स्मार्ट कॉलर व हेडर रडार',
    'VERIFY TRAI DLT HEADER OR CALLER': 'ट्राई (TRAI) हेडर या कॉलर नंबर सत्यापित करें',
    'VERIFY CALLER REPUTATION': 'कॉलर पहचान व प्रतिष्ठा जांचें →',
    'Citizen Financial Cyber Fraud Dossier': '1930 नागरिक साइबर फ्रॉड एफआईआर पत्र',
    'Generate Court-Admissible 1930 Legal Complaint': 'अदालत व पुलिस में मान्य 1930 कानूनी शिकायत पत्र तैयार करें',
    'GENERATE COURT-ADMISSIBLE FIR COMPLAINT': 'मान्य 1930 साइबर सेल शिकायत पत्र तैयार करें →',
    'FORMAL 1930 CYBER POLICE COMPLAINT': 'आधिकारिक 1930 साइबर पुलिस एफआईआर शिकायत पत्र',
    'COPY DOSSIER TEXT': 'शिकायत पत्र कॉपी करें 📋',
    'PRINT / SAVE AS PDF': 'प्रिंट / पीडीएफ सेव करें 🖨️',
    'GSM Feature Phone Protection': 'फीचर फोन व 2जी कीपैड सुरक्षा',
    'Inclusive USSD (*555#) and SMS (56161) Gateway': 'ग्रामीण नागरिकों हेतु यूएसएसडी (*555#) व एसएमएस गेटवे',
    'Android System Overlay & Tile Assist': 'एंड्रॉइड फ्लोटिंग बबल व सिस्टम शील्ड',
    'Citizen Threat Telemetry': 'नागरिक फ्रॉड रिपोर्ट व कम्युनिटी सुरक्षा',
    'SUBMIT NEW THREAT REPORT': 'नया साइबर फ्रॉड रिपोर्ट दर्ज करें',
    'RECENT COMMUNITY THREAT REPORTS': 'हाल ही में दर्ज नागरिक रिपोर्ट',
    'SUBMIT REPORT TO COMMUNITY': 'कम्युनिटी में रिपोर्ट जमा करें →',
    'REFRESH FEED': 'ताज़ा करें 🔄',
    'NO IMAGE': 'कोई फोटो नहीं',
    'CRITICAL': 'गंभीर फ्रॉड',
    'SUSPICIOUS': 'संदेहास्पद',
    'SAFE': 'सुरक्षित',
    'CRITICAL THREAT': 'अत्यंत गंभीर साइबर खतरा',
    'SUSPICIOUS THREAT': 'संदेहास्पद फ्रॉड संकेत',
    'LOW RISK / SAFE': 'कम जोखिम / सुरक्षित',
    'आवाज में सुनें': 'आवाज में सुनें 🔊',
    'AI बोलकर समझाएगा (आवाज में सुनें)': 'AI बोलकर समझाएगा (आवाज में सुनें) 🔊',
    'AI आवाज सहायता (बोलकर समझाओ)': 'AI आवाज सहायता (बोलकर समझाओ) 🔊'
  },
  hinglish: {
    'Upload Screenshot Evidence': 'Screenshot Evidence Upload Karein',
    'EXECUTE DEEP FORENSIC SCAN →': 'FORENSIC SCAN RUN KAREIN →',
    'GENERATE COURT-ADMISSIBLE FIR COMPLAINT': '1930 FIR COMPLAINT LETTER BANAO →',
    'COPY DOSSIER TEXT': 'DOSSIER COPY KAREIN 📋',
    'PRINT / SAVE AS PDF': 'PDF DOWNLOAD KAREIN 🖨️',
    'SCAN 1.2B+ RECORDS...': '1.2B+ RECORDS SCAN KAREIN →',
    'VERIFY CALLER REPUTATION': 'CALLER VERIFY KAREIN →'
  }
};

const inputPlaceholdersMap = {
  hi: {
    'threatInput': 'यहाँ संदिग्ध मैसेज, बैंक नोटिस, टेलीग्राम टास्क या वेबसाइट लिंक पेस्ट करें...',
    'darkwebQuery': 'अपना ईमेल आईडी या 10-अंकों का मोबाइल नंबर दर्ज करें...',
    'callerQuery': 'फोन नंबर (+91...) या 6-अक्षरों का एसएमएस हेडर (जैसे AD-HDFCBK) दर्ज करें...',
    'landingQuickInput': 'संदिग्ध एसएमएस, व्हाट्सएप चैट, एपीके डाउनलोड लिंक या फोन नंबर यहाँ पेस्ट करें...',
    'authPagePhoneNumber': '98765 43210',
    'dossierSuspectPhone': 'संदिग्ध का 10-अंकों का मोबाइल नंबर',
    'dossierSuspectUpi': 'scammer@upi या 9876543210@paytm',
    'dossierSuspectUrl': 'http://fake-banking-portal.xyz',
    'dossierLossAmount': '50000',
    'dossierTxnRef': 'UPI/IMPS लेनदेन संख्या (12 अंक)',
    'dossierChatEvidence': 'धमकी भरे व्हाट्सएप संदेश, फर्जी सीबीआई नोटिस या एपीके लिंक यहाँ पेस्ट करें...',
    'dossierLocation': 'नई दिल्ली, भारत',
    'reportIndicator': 'संदिग्ध फोन नंबर, वेबसाइट या यूपीआई आईडी',
    'reportDescription': 'फ्रॉड की घटना का संक्षिप्त विवरण लिखें...'
  },
  en: {
    'threatInput': 'Paste suspicious SMS, WhatsApp message, APK link, or phone number here...',
    'darkwebQuery': 'Enter email address or 10-digit mobile number...',
    'callerQuery': 'Enter phone (+91...) or 6-character TRAI header (e.g. AD-HDFCBK)...',
    'landingQuickInput': 'Paste suspicious SMS, WhatsApp message, APK link, or phone number here...',
    'authPagePhoneNumber': '98765 43210',
    'dossierSuspectPhone': '10-digit mobile number used by scammer',
    'dossierSuspectUpi': 'fraudster@upi or 9876543210@paytm',
    'dossierSuspectUrl': 'http://phishing-site-link.xyz',
    'dossierLossAmount': '50000',
    'dossierTxnRef': '12-digit UPI / IMPS UTR number',
    'dossierChatEvidence': 'Paste transcript of chat messages, extortion threats, or download links...',
    'dossierLocation': 'New Delhi, India',
    'reportIndicator': 'Suspicious Phone / URL / UPI ID',
    'reportDescription': 'Brief description of fraud pattern or incident...'
  }
};

function applyLanguage(lang) {
  state.currentLang = lang;
  localStorage.setItem('scamsathi_lang', lang);
  document.body.className = `lang-${lang}`;

  const langNames = { en: 'English', hi: 'हिन्दी', hinglish: 'Hinglish' };
  if ($('currentLangLabel')) $('currentLangLabel').textContent = langNames[lang] || 'English';

  document.querySelectorAll('.lang-option').forEach((opt) => {
    opt.classList.toggle('active', opt.getAttribute('data-lang') === lang);
  });

  // 1. Data-i18n attributes
  const dict = i18nDict[lang] || i18nDict.en;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) {
      el.innerHTML = dict[key];
    }
  });

  // 2. Suite Tabs
  document.querySelectorAll('.suite-tab').forEach((t) => {
    const suite = t.getAttribute('data-suite');
    if (suiteTabTranslations[suite] && suiteTabTranslations[suite][lang]) {
      t.textContent = suiteTabTranslations[suite][lang];
    }
  });

  // 3. Deep Text Content Translation across headings and buttons
  const textDict = dashboardTextMap[lang] || {};
  document.querySelectorAll('h2, h3, h4, button:not(#btnSkipIntro), label, .badge-tag, .status-caption').forEach((el) => {
    if (el.closest('.intro-content') || el.id === 'btnSkipIntro' || el.id === 'btnGlobalVoiceAssist') return;
    if (!el.hasAttribute('data-orig-text')) {
      el.setAttribute('data-orig-text', el.textContent.trim());
    }
    const orig = el.getAttribute('data-orig-text');
    if (lang === 'en') {
      if (orig) el.textContent = orig;
    } else if (textDict[orig]) {
      el.textContent = textDict[orig];
    }
  });

  // 4. Input Placeholders
  const phDict = inputPlaceholdersMap[lang] || inputPlaceholdersMap.en;
  Object.keys(phDict).forEach((id) => {
    const el = $(id);
    if (el) el.placeholder = phDict[id];
  });

  // 5. Update Language Choice Cards in View 0.5
  document.querySelectorAll('.lang-choice-card').forEach((card) => {
    const cLang = card.getAttribute('data-choice');
    const isSelected = (cLang === lang);
    card.classList.toggle('active', isSelected);
    const status = card.querySelector('.lang-pill-status');
    if (status) {
      if (lang === 'hi') {
        status.textContent = isSelected ? 'चयनित (Selected) ✓' : 'चुनें (Select)';
      } else {
        status.textContent = isSelected ? 'Selected ✓' : 'Select';
      }
    }
  });

  if ($('btnConfirmLanguageText')) {
    if (lang === 'hi') {
      $('btnConfirmLanguageText').textContent = 'सुरक्षा डैशबोर्ड में प्रवेश करें (ENTER DEFENSE DASHBOARD) →';
    } else if (lang === 'hinglish') {
      $('btnConfirmLanguageText').textContent = 'DEFENSE DASHBOARD MEIN ENTER KAREIN →';
    } else {
      $('btnConfirmLanguageText').textContent = 'ENTER DEFENSE DASHBOARD →';
    }
  }

  if ($('langSelectHeading')) {
    if (lang === 'hi') {
      $('langSelectHeading').textContent = 'अपनी साइबर सुरक्षा भाषा चुनें';
      $('langSelectSubHeading').textContent = 'सुरक्षा कंसोल, बोलकर समझाने वाली आवाज़ व एफआईआर शिकायत पत्र हेतु अपनी भाषा चुनें';
    } else if (lang === 'hinglish') {
      $('langSelectHeading').textContent = 'Apni Cyber Defense Language Chunein';
      $('langSelectSubHeading').textContent = 'Console, Voice Alerts aur 1930 FIR Dossier ke liye language select karein';
    } else {
      $('langSelectHeading').textContent = 'Select Cyber Defense Language';
      $('langSelectSubHeading').textContent = 'Choose your preferred language for Defense Console, Voice Alerts & FIR Dossiers';
    }
  }
}

function initLanguageSwitcher() {
  const btnToggle = $('btnLangToggle');
  const dropdown = $('langDropdown');

  if (btnToggle && dropdown) {
    btnToggle.onclick = (e) => {
      e.stopPropagation();
      dropdown.classList.toggle('show');
    };

    document.addEventListener('click', () => dropdown.classList.remove('show'));

    document.querySelectorAll('.lang-option').forEach((opt) => {
      opt.onclick = () => {
        const lang = opt.getAttribute('data-lang');
        applyLanguage(lang);
        dropdown.classList.remove('show');
      };
    });
  }

  applyLanguage(state.currentLang);
}

// ==========================================================================
// 2. THREE.JS 3D WEBGL HOLOGRAPHIC SHIELD ENGINE
// ==========================================================================
function initThreeJsShield() {
  const canvas = $('threejs-shield-canvas');
  const container = $('threejsWrapper');
  if (!canvas || !container || typeof THREE === 'undefined') return;

  const width = container.clientWidth || 450;
  const height = container.clientHeight || 480;

  // 1. Scene, Camera, Renderer
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
  camera.position.z = 7;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // 2. Lights (Restrained Violet Key Light + Precision Teal Rim Light)
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
  scene.add(ambientLight);

  const violetLight = new THREE.PointLight(0x6366f1, 2.4, 50);
  violetLight.position.set(5, 5, 5);
  scene.add(violetLight);

  const tealLight = new THREE.PointLight(0x14b8a6, 1.8, 50);
  tealLight.position.set(-5, -5, 3);
  scene.add(tealLight);

  // 3. Central Titanium AI Guardian Core
  const shieldShape = new THREE.Shape();
  // Classic Heraldic / Security Shield Path
  shieldShape.moveTo(0, 1.8);
  shieldShape.lineTo(1.3, 1.4);
  shieldShape.bezierCurveTo(1.4, 0.2, 1.0, -1.0, 0, -1.9);
  shieldShape.bezierCurveTo(-1.0, -1.0, -1.4, 0.2, -1.3, 1.4);
  shieldShape.closePath();

  const extrudeSettings = {
    steps: 2,
    depth: 0.25,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.08,
    bevelSegments: 4
  };

  const shieldGeometry = new THREE.ExtrudeGeometry(shieldShape, extrudeSettings);
  shieldGeometry.center();

  // Premium titanium-slate frosted metal material with subtle violet-teal reflections
  const shieldMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x1e293b,
    emissive: 0x070e22,
    roughness: 0.28,
    metalness: 0.82,
    clearcoat: 0.6,
    clearcoatRoughness: 0.2,
    reflectivity: 0.85,
    transparent: true,
    opacity: 0.94,
    wireframe: false
  });

  const shieldMesh = new THREE.Mesh(shieldGeometry, shieldMaterial);
  scene.add(shieldMesh);

  // Restrained precision teal wireframe outline for cybernetic HUD effect
  const wireMaterial = new THREE.MeshBasicMaterial({
    color: 0x14b8a6,
    wireframe: true,
    transparent: true,
    opacity: 0.2
  });
  const wireMesh = new THREE.Mesh(shieldGeometry, wireMaterial);
  wireMesh.scale.set(1.02, 1.02, 1.02);
  shieldMesh.add(wireMesh);

  // 4. Concentric Quantum Orbital Rings (Restrained Violet + Precision Teal)
  const ringGroup = new THREE.Group();

  const ringGeo1 = new THREE.TorusGeometry(2.4, 0.02, 16, 100);
  const ringMat1 = new THREE.MeshBasicMaterial({ color: 0x6366f1, transparent: true, opacity: 0.35 });
  const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
  ringGroup.add(ring1);

  const ringGeo2 = new THREE.TorusGeometry(2.7, 0.015, 16, 100);
  const ringMat2 = new THREE.MeshBasicMaterial({ color: 0x14b8a6, transparent: true, opacity: 0.25 });
  const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
  ring2.rotation.x = Math.PI / 3;
  ringGroup.add(ring2);

  scene.add(ringGroup);

  // 5. Floating Particle Starfield
  const particleCount = 200;
  const particleGeo = new THREE.BufferGeometry();
  const particlePositions = new Float32Array(particleCount * 3);

  for (let i = 0; i < particleCount * 3; i += 3) {
    particlePositions[i] = (Math.random() - 0.5) * 10;
    particlePositions[i + 1] = (Math.random() - 0.5) * 10;
    particlePositions[i + 2] = (Math.random() - 0.5) * 8;
  }
  particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));

  const particleMat = new THREE.PointsMaterial({
    color: 0x94a3b8,
    size: 0.04,
    transparent: true,
    opacity: 0.4
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  // 6. Interactive Parallax Mouse Movement
  let mouseX = 0;
  let mouseY = 0;
  let targetRotationX = 0;
  let targetRotationY = 0;

  window.addEventListener('mousemove', (e) => {
    const rect = container.getBoundingClientRect();
    if (e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom) {
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      targetRotationY = x * 0.7;
      targetRotationX = -y * 0.4;
    }
  });

  // Click Pulse on Shield
  canvas.addEventListener('click', () => {
    shieldMaterial.emissive.setHex(0x14b8a6);
    setTimeout(() => shieldMaterial.emissive.setHex(0x070e22), 400);
  });

  // 7. Animation Loop
  let clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const elapsedTime = clock.getElapsedTime();

    // Smooth rotation lerp to mouse position
    shieldMesh.rotation.y += (targetRotationY - shieldMesh.rotation.y) * 0.05;
    shieldMesh.rotation.x += (targetRotationX - shieldMesh.rotation.x) * 0.05;

    // Subtle breathing float
    shieldMesh.position.y = Math.sin(elapsedTime * 1.5) * 0.1;

    // Rotate rings in opposing directions
    ring1.rotation.z = elapsedTime * 0.25;
    ring2.rotation.y = elapsedTime * 0.35;
    ring2.rotation.x = Math.PI / 3 + Math.sin(elapsedTime * 0.5) * 0.15;

    // Gentle particle drift
    particles.rotation.y = elapsedTime * 0.04;

    renderer.render(scene, camera);
  }
  animate();

  // Resize handler
  window.addEventListener('resize', () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
}

// ==========================================================================
// 2.5 CINEMATIC INTRO & AUDIO SYNTHESIZER (NETFLIX STYLE)
// ==========================================================================
let audioContextInstance = null;
let cinematicAudioPlayed = false;

async function playCinematicAudio() {
  if (cinematicAudioPlayed) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioContextInstance) audioContextInstance = new AudioCtx();
    const ctx = audioContextInstance;
    if (ctx.state === 'suspended') await ctx.resume();
    if (ctx.state !== 'running') return;
    cinematicAudioPlayed = true;
    const now = ctx.currentTime;

    // Original ScamSathi sonic signature: low impact, rising harmonic chord, and a clear shimmer.
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.72, now);
    master.connect(ctx.destination);

    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(92, now);
    sub.frequency.exponentialRampToValueAtTime(38, now + 1.25);
    subGain.gain.setValueAtTime(0.48, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.45);
    sub.connect(subGain); subGain.connect(master);
    sub.start(now); sub.stop(now + 1.5);

    [146.83, 220.00, 293.66, 440.00, 587.33].forEach((frequency, index) => {
      const oscillator = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      oscillator.type = index % 2 ? 'triangle' : 'sine';
      oscillator.frequency.setValueAtTime(frequency, now + 0.08);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(500, now + 0.08);
      filter.frequency.exponentialRampToValueAtTime(3200, now + 0.65);
      filter.frequency.exponentialRampToValueAtTime(1100, now + 2.0);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(index === 0 ? 0.075 : 0.045, now + 0.32);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.15);
      oscillator.connect(filter); filter.connect(gain); gain.connect(master);
      oscillator.start(now + 0.08); oscillator.stop(now + 2.2);
    });

    const shimmer = ctx.createOscillator();
    const shimmerGain = ctx.createGain();
    shimmer.type = 'sine';
    shimmer.frequency.setValueAtTime(880, now + 0.42);
    shimmer.frequency.exponentialRampToValueAtTime(1760, now + 0.95);
    shimmerGain.gain.setValueAtTime(0.0001, now + 0.42);
    shimmerGain.gain.linearRampToValueAtTime(0.045, now + 0.62);
    shimmerGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.85);
    shimmer.connect(shimmerGain); shimmerGain.connect(master);
    shimmer.start(now + 0.42); shimmer.stop(now + 1.9);
  } catch (error) {
    cinematicAudioPlayed = false;
    console.warn('Cinematic intro audio could not start:', error);
  }
}

function initCinematicIntro() {
  const intro = $('cinematicIntro');
  const btnSkip = $('btnSkipIntro');
  const btnSound = $('btnIntroSound');
  if (!intro) return;
  let introDismissed = false;

  function dismissIntro() {
    if (introDismissed) return;
    introDismissed = true;
    intro.classList.add('fade-out');
    setTimeout(() => {
      intro.style.display = 'none';
      switchView('landing');
    }, 400);
  }

  if (btnSound) {
    btnSound.addEventListener('click', async (event) => {
      event.stopPropagation();
      await playCinematicAudio();
      btnSound.textContent = cinematicAudioPlayed ? '✓ SOUND ENABLED' : 'SOUND UNAVAILABLE';
      btnSound.disabled = true;
      setTimeout(dismissIntro, 2600);
    });
  }

  // Skip is intentionally silent. Browsers block sound autoplay until a user gesture.
  if (btnSkip) btnSkip.addEventListener('click', (event) => {
    event.stopPropagation();
    dismissIntro();
  });

  window.addEventListener('keydown', function introKeyHandler(event) {
    if (event.key === 'Escape') {
      window.removeEventListener('keydown', introKeyHandler);
      dismissIntro();
    }
    if (event.key === 'Enter' || event.key === ' ') {
      if (event.target && /^(BUTTON|INPUT|TEXTAREA)$/.test(event.target.tagName)) return;
      window.removeEventListener('keydown', introKeyHandler);
      playCinematicAudio();
      dismissIntro();
    }
  });

  // Silent fallback: the intro never gets stuck if the visitor does not enable audio.
  setTimeout(dismissIntro, 7000);
}

// ==========================================================================
// 2.7 AI VOICE ASSISTANT (RURAL BHARAT ACCESSIBILITY ENGINE)
// ==========================================================================
const voiceAssistant = {
  activeButton: null,
  synth: window.speechSynthesis || null,
  cachedVoices: [],

  init: function() {
    if (!this.synth) return;
    const loadVoices = () => {
      this.cachedVoices = this.synth.getVoices();
    };
    loadVoices();
    if (this.synth.onvoiceschanged !== undefined) {
      this.synth.onvoiceschanged = loadVoices;
    }
  },

  speak: function(text, btnElement = null, preferredLang = 'hi-IN') {
    if (!this.synth) {
      alert('Your browser does not support Web Speech synthesis.');
      return;
    }

    // Toggle off if already speaking the same button
    if (this.synth.speaking && this.activeButton === btnElement) {
      this.stop();
      return;
    }

    this.stop();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.92; // Slightly slower, highly intelligible for rural citizens
    utterance.pitch = 1.0;

    // Pick Hindi or Indian English voice
    const voices = this.cachedVoices.length ? this.cachedVoices : this.synth.getVoices();
    let chosenVoice = null;

    if (preferredLang.startsWith('hi')) {
      chosenVoice = voices.find(v => {
        const s = ((v.name || '') + ' ' + (v.lang || '')).toLowerCase();
        return s.includes('hi-in') || s.includes('hi_in') || s.includes('hindi') || s.includes('kalpana') || s.includes('hemant');
      });
    } else {
      chosenVoice = voices.find(v => {
        const s = ((v.name || '') + ' ' + (v.lang || '')).toLowerCase();
        return s.includes('en-in') || s.includes('india');
      });
    }

    if (!chosenVoice && voices.length > 0) {
      chosenVoice = voices.find(v => (v.lang || '').startsWith(preferredLang.slice(0, 2))) || voices[0];
    }

    if (chosenVoice) {
      utterance.voice = chosenVoice;
    }
    utterance.lang = preferredLang;

    this.activeButton = btnElement;
    if (btnElement) {
      btnElement.classList.add('speaking');
      const textSpan = btnElement.querySelector('.v-text, .voice-pill-text');
      if (textSpan) {
        textSpan.setAttribute('data-original-text', textSpan.textContent);
        textSpan.textContent = '⏹️ आवाज बंद करें (Stop Voice)';
      }
    }

    utterance.onend = () => this.resetState();
    utterance.onerror = () => this.resetState();

    if (this.synth.paused) {
      this.synth.resume();
    }
    this.synth.speak(utterance);
  },

  stop: function() {
    if (this.synth && this.synth.speaking) {
      this.synth.cancel();
    }
    this.resetState();
  },

  resetState: function() {
    if (this.activeButton) {
      this.activeButton.classList.remove('speaking');
      const textSpan = this.activeButton.querySelector('.v-text, .voice-pill-text');
      const original = textSpan ? textSpan.getAttribute('data-original-text') : null;
      if (textSpan && original) textSpan.textContent = original;
      this.activeButton = null;
    }
  }
};

function generateSpokenAdvice(analysis, lang = 'hi') {
  const isCritical = (analysis.score || analysis.risk_score || 0) >= 60;
  const isSuspicious = (analysis.score || analysis.risk_score || 0) >= 25;
  const advice = analysis.advice || 'किसी भी अनजान लिंक या ओटीपी को साझा न करें।';

  if (lang === 'hi') {
    if (isCritical) {
      return `सावधान! यह एक बेहद गंभीर साइबर फ्रॉड है। इसमें आपकी गाढ़ी कमाई लूटने की कोशिश की जा रही है। ${advice}। याद रखें, पुलिस या बैंक कभी भी फोन या वीडियो कॉल पर अरेस्ट की धमकी देकर पैसे या ओटीपी नहीं मांगते। तुरंत फोन काटें और नेशनल हेल्पलाइन 1930 पर शिकायत करें।`;
    } else if (isSuspicious) {
      return `ध्यान दें! यह संदेश संदेहास्पद लग रहा है। किसी भी अनजान लिंक पर क्लिक न करें और न ही किसी को फोन पर ओटीपी बताएं। बैंक जाकर या आधिकारिक ऐप से ही जांच करें।`;
    } else {
      return `यह संदेश सामान्य लग रहा है, लेकिन फिर भी किसी के साथ अपना बैंक पासवर्ड, पिन या ओटीपी कभी भी साझा न करें। सतर्क रहें, सुरक्षित रहें।`;
    }
  } else if (lang === 'hinglish') {
    if (isCritical) {
      return `Alert! Yeh ek high risk scam hai. Isme aapka paisa lootne ki koshish ho rahi hai. ${advice}. Yaad rakhein, police ya bank kabhi bhi video call par paisa ya OTP nahi maangte. Turant 1930 par report karein.`;
    } else {
      return `Dhyan dein! Kisi bhi unknown link par click mat kijiye aur apna OTP kisi ko mat batayein. Safe rahein.`;
    }
  } else {
    // English
    if (isCritical) {
      return `Critical Alert! High scam probability detected. ${advice}. Remember, government authorities and banks never conduct legal proceedings or ask for confidential OTPs over phone or video calls. Call 1930 immediately.`;
    } else if (isSuspicious) {
      return `Caution! This message shows suspicious indicators. Do not click links or share credentials. Verify directly through official customer care.`;
    } else {
      return `No prominent fraud patterns detected. Always protect your OTP and banking credentials. Stay alert.`;
    }
  }
}

// Global voice state holders
let lastQuickScanResult = null;
let lastThreatResult = null;
let lastOcrResult = null;

// ==========================================================================
// 2.6 DEDICATED FULL-PAGE AUTH (VIEW 0)
// ==========================================================================
function initDedicatedAuthPage() {
  const btnSend = $('btnPageSendOtp');
  const btnVerify = $('btnPageVerifyOtp');
  const btnResend = $('btnPageResendOtp');
  const btnExplore = $('btnPageExplorePortal');
  const devBanner = $('devPageOtpBanner');
  const devOtpCode = $('devPageOtpCode');
  const phoneInput = $('authPagePhoneNumber');
  const otpInputs = document.querySelectorAll('.otp-page-digit');

  if (btnExplore) {
    btnExplore.onclick = () => switchView('landing');
  }

  // Auto-advance OTP boxes
  otpInputs.forEach((input, index) => {
    input.addEventListener('input', () => {
      if (input.value.length === 1 && index < otpInputs.length - 1) {
        otpInputs[index + 1].focus();
      }
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !input.value && index > 0) {
        otpInputs[index - 1].focus();
      }
    });

    input.addEventListener('paste', (e) => {
      const paste = (e.clipboardData || window.clipboardData).getData('text');
      if (paste && paste.length === 6 && /^\d+$/.test(paste)) {
        e.preventDefault();
        paste.split('').forEach((char, i) => {
          if (otpInputs[i]) otpInputs[i].value = char;
        });
        otpInputs[5].focus();
      }
    });
  });

  // Step 1: Send OTP
  if (btnSend) {
    btnSend.onclick = async () => {
      const phone = (phoneInput.value || '').trim();
      if (phone.length !== 10 || !/^\d+$/.test(phone)) {
        alert('Please enter a valid 10-digit Indian mobile number.');
        return;
      }

      state.pendingPhone = phone;
      btnSend.disabled = true;
      btnSend.textContent = 'TRANSMITTING SECURE OTP...';

      try {
        const res = await fetch('/api/auth/send-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone })
        });
        const data = await res.json();

        if (!res.ok || !data.success) {
          alert(data.message || 'Failed to dispatch verification code.');
          return;
        }

        state.devOtp = data.dev_otp || '';
        if ($('otpPagePhoneNotice')) {
          $('otpPagePhoneNotice').textContent = `Verification OTP sent to +91 ${phone.slice(0, 2)}******${phone.slice(-2)}`;
        }

        if (data.dev_otp && devBanner) {
          devOtpCode.textContent = data.dev_otp;
          devBanner.style.display = 'block';
          devBanner.onclick = () => {
            data.dev_otp.split('').forEach((ch, idx) => {
              if (otpInputs[idx]) otpInputs[idx].value = ch;
            });
          };
        }

        $('authPageStepPhone').classList.remove('active');
        $('authPageStepOtp').classList.add('active');
        if (otpInputs[0]) otpInputs[0].focus();
      } catch (err) {
        alert('Network error connecting to auth gateway.');
      } finally {
        btnSend.disabled = false;
        btnSend.textContent = 'AUTHENTICATE WITH 6-DIGIT OTP →';
      }
    };
  }

  // Step 2: Verify OTP
  if (btnVerify) {
    btnVerify.onclick = async () => {
      let otp = '';
      otpInputs.forEach((i) => (otp += i.value));

      if (otp.length !== 6) {
        alert('Please enter all 6 digits of the verification code.');
        return;
      }

      btnVerify.disabled = true;
      btnVerify.textContent = 'VERIFYING CREDENTIALS...';

      try {
        const res = await fetch('/api/auth/verify-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone: state.pendingPhone, otp })
        });
        const data = await res.json();

        if (!res.ok || !data.success) {
          alert(data.message || 'Invalid or expired OTP.');
          return;
        }

        state.token = data.session_token;
        state.user = data.user;
        localStorage.setItem('scamsathi_token', data.session_token);

        updateUserSessionUI(data.user);
        switchView('lang-select');
      } catch (err) {
        alert('Verification request failed.');
      } finally {
        btnVerify.disabled = false;
        btnVerify.textContent = 'CONTINUE TO LANGUAGE PREFERENCE →';
      }
    };
  }

  if (btnResend) {
    btnResend.onclick = () => {
      if (btnSend) btnSend.click();
    };
  }
}

// ==========================================================================
// 3. TRUECALLER-STYLE PHONE + OTP MODAL AUTHENTICATION
// ==========================================================================
function initPhoneAuth() {
  const modal = $('authModalOverlay');
  const btnOpen = $('btnOpenAuthModal');
  const btnClose = $('btnCloseAuthModal');
  const btnSendOtp = $('btnSendOtp');
  const btnVerifyOtp = $('btnVerifyOtp');
  const btnSaveProfile = $('btnSaveProfile');
  const btnResend = $('btnResendOtp');
  const devBanner = $('devOtpBanner');
  const devOtpCode = $('devOtpCode');
  const otpInputs = document.querySelectorAll('.otp-digit');

  function openModal() {
    showAuthStep('phone');
    modal.classList.add('open');
  }

  function closeModal() {
    modal.classList.remove('open');
  }

  if (btnOpen) btnOpen.onclick = openModal;
  if (btnClose) btnClose.onclick = closeModal;

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  function showAuthStep(stepName) {
    document.querySelectorAll('.auth-step').forEach((s) => s.classList.remove('active'));
    if (stepName === 'phone') $('authStepPhone').classList.add('active');
    if (stepName === 'otp') $('authStepOtp').classList.add('active');
    if (stepName === 'profile') $('authStepProfile').classList.add('active');
  }

  // Auto-advance OTP digit boxes
  otpInputs.forEach((input, index) => {
    input.addEventListener('input', (e) => {
      if (input.value.length === 1 && index < otpInputs.length - 1) {
        otpInputs[index + 1].focus();
      }
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !input.value && index > 0) {
        otpInputs[index - 1].focus();
      }
    });

    // Handle full paste
    input.addEventListener('paste', (e) => {
      const paste = (e.clipboardData || window.clipboardData).getData('text');
      if (paste && paste.length === 6 && /^\d+$/.test(paste)) {
        e.preventDefault();
        paste.split('').forEach((char, i) => {
          if (otpInputs[i]) otpInputs[i].value = char;
        });
        otpInputs[5].focus();
      }
    });
  });

  // Step 1: Send OTP
  btnSendOtp.onclick = async () => {
    const phone = ($('authPhoneNumber').value || '').trim();
    if (phone.length !== 10 || !/^\d+$/.test(phone)) {
      alert('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    state.pendingPhone = phone;
    btnSendOtp.disabled = true;
    btnSendOtp.textContent = 'SENDING SECURE OTP...';

    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone })
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        alert(data.message || 'Failed to send OTP.');
        return;
      }

      state.devOtp = data.dev_otp || '';
      $('otpPhoneNotice').textContent = `Enter the 6-digit code sent to +91 ${phone.slice(0, 2)}******${phone.slice(-2)}`;
      
      if (data.dev_otp && devBanner) {
        devOtpCode.textContent = data.dev_otp;
        devBanner.style.display = 'block';
        devBanner.onclick = () => {
          data.dev_otp.split('').forEach((ch, idx) => {
            if (otpInputs[idx]) otpInputs[idx].value = ch;
          });
        };
      }

      showAuthStep('otp');
      otpInputs[0].focus();
    } catch (err) {
      alert('Network error connecting to auth service.');
    } finally {
      btnSendOtp.disabled = false;
      btnSendOtp.textContent = 'SEND 6-DIGIT OTP →';
    }
  };

  // Step 2: Verify OTP
  btnVerifyOtp.onclick = async () => {
    let otp = '';
    otpInputs.forEach((i) => (otp += i.value));

    if (otp.length !== 6) {
      alert('Please enter all 6 digits of the verification code.');
      return;
    }

    btnVerifyOtp.disabled = true;
    btnVerifyOtp.textContent = 'VERIFYING CREDENTIALS...';

    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: state.pendingPhone,
          otp
        })
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        alert(data.message || 'Invalid or expired OTP.');
        return;
      }

      state.token = data.session_token;
      state.user = data.user;
      localStorage.setItem('scamsathi_token', data.session_token);

      updateUserSessionUI(data.user);
      closeModal();
      switchView('lang-select');
    } catch (err) {
      alert('Verification request failed.');
    } finally {
      btnVerifyOtp.disabled = false;
      btnVerifyOtp.textContent = 'VERIFY & ACCESS DEFENSE SUITE →';
    }
  };
}

// Session Management UI
function updateUserSessionUI(user) {
  const navContainer = $('authNavContainer');
  if (user && navContainer) {
    navContainer.innerHTML = `
      <button class="btn-auth-nav logged-in" id="btnUserBadge">
        <span class="user-pill-avatar">${(user.full_name || 'U')[0].toUpperCase()}</span>
        <span>${user.full_name || user.phone_number}</span>
      </button>
    `;
    $('btnUserBadge').onclick = () => switchView('dashboard');

    if ($('profileFullName')) $('profileFullName').textContent = user.full_name;
    if ($('profilePhone')) $('profilePhone').textContent = user.phone_number;
    if ($('profileCity')) $('profileCity').textContent = user.city;
    if ($('profileBadgePill')) $('profileBadgePill').textContent = user.trust_badge;
    if ($('userAvatarLetter')) $('userAvatarLetter').textContent = (user.full_name || 'A')[0].toUpperCase();
    if ($('dossierVictimName')) $('dossierVictimName').value = user.full_name;
    if ($('dossierVictimPhone')) $('dossierVictimPhone').value = user.phone_number.replace('+91', '').trim();
    if ($('dossierLocation')) $('dossierLocation').value = user.city;
  }
}

// Check session on startup
async function checkAuthSession() {
  if (!state.token) return;
  try {
    const res = await fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${state.token}` }
    });
    const data = await res.json();
    if (data.authenticated && data.user) {
      state.user = data.user;
      updateUserSessionUI(data.user);
    } else {
      localStorage.removeItem('scamsathi_token');
      state.token = null;
    }
  } catch (err) {}
}

// ==========================================================================
// 4. VIEW & SUITE NAVIGATION
// ==========================================================================
function switchView(viewName) {
  const auth = $('view-auth');
  const langSelect = $('view-lang-select');
  const landing = $('view-landing');
  const dashboard = $('view-dashboard');

  [auth, langSelect, landing, dashboard].forEach((v) => {
    if (v) {
      v.classList.remove('active-view');
      v.classList.add('hidden-view');
    }
  });

  if (viewName === 'auth' && auth) {
    auth.classList.remove('hidden-view');
    auth.classList.add('active-view');
  } else if (viewName === 'lang-select' && langSelect) {
    langSelect.classList.remove('hidden-view');
    langSelect.classList.add('active-view');
  } else if (viewName === 'dashboard' && dashboard) {
    dashboard.classList.remove('hidden-view');
    dashboard.classList.add('active-view');
  } else if (landing) {
    landing.classList.remove('hidden-view');
    landing.classList.add('active-view');
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function initLanguagePreferencePage() {
  const cardEn = $('langCardEn');
  const cardHi = $('langCardHi');
  const cardHinglish = $('langCardHinglish');
  const btnConfirm = $('btnConfirmLanguage');
  const btnBack = $('btnSkipLangToLanding');

  const cards = [
    { el: cardEn, lang: 'en' },
    { el: cardHi, lang: 'hi' },
    { el: cardHinglish, lang: 'hinglish' }
  ];

  cards.forEach(({ el, lang }) => {
    if (el) {
      el.onclick = () => {
        applyLanguage(lang);
      };
    }
  });

  if (btnConfirm) {
    btnConfirm.onclick = () => {
      switchView('dashboard');
    };
  }

  if (btnBack) {
    btnBack.onclick = () => {
      switchView('landing');
    };
  }
}

function initViewNavigation() {
  $('brandHomeLink').onclick = (e) => {
    e.preventDefault();
    switchView('landing');
  };

  // Nav Links route to landing sections
  ['navFeaturesBtn', 'navTelemetryBtn', 'navBharatBtn', 'navAndroidBtn'].forEach((btnId) => {
    const btn = $(btnId);
    if (btn) {
      btn.onclick = () => {
        switchView('landing');
      };
    }
  });

  $('navDashboardBtn').onclick = () => {
    if (state.token) {
      switchView('dashboard');
    } else {
      switchView('auth');
    }
  };

  $('btnHeroGetProtected').onclick = () => {
    switchView('auth');
  };

  $('btnHeroOpenSuite').onclick = () => {
    switchView('auth');
  };

  if ($('btnOpenAuthModal')) {
    $('btnOpenAuthModal').onclick = () => {
      switchView('auth');
    };
  }

  $('btnBackToLanding').onclick = () => switchView('landing');

  $('btnLogoutBtn').onclick = () => {
    localStorage.removeItem('scamsathi_token');
    state.token = null;
    state.user = null;
    switchView('auth');
  };

  // Suite Tab Switching
  document.querySelectorAll('.suite-tab').forEach((tab) => {
    tab.onclick = () => {
      const suiteName = tab.getAttribute('data-suite');
      document.querySelectorAll('.suite-tab').forEach((t) => t.classList.remove('active'));
      document.querySelectorAll('.suite-pane').forEach((p) => p.classList.remove('active'));

      tab.classList.add('active');
      const targetPane = $('suite-pane-' + suiteName);
      if (targetPane) targetPane.classList.add('active');
    };
  });

  // Landing page shortcuts to suite tabs
  $('btnGoKeypadSimulator').onclick = () => {
    switchView('dashboard');
    const keypadTab = document.querySelector('.suite-tab[data-suite="keypad"]');
    if (keypadTab) keypadTab.click();
  };

  $('btnGoAndroidSimulator').onclick = () => {
    switchView('dashboard');
    const androidTab = document.querySelector('.suite-tab[data-suite="android"]');
    if (androidTab) androidTab.click();
  };
}

// ==========================================================================
// 5. DEFENSE SUITE MODULE IMPLEMENTATIONS
// ==========================================================================

// 1. Screenshot OCR Scanner
function initOcrScanner() {
  const dropzone = $('ocrDropzone');
  const fileInput = $('ocrFileInput');
  const btnBrowse = $('btnBrowseOcr');
  const btnScan = $('btnExecuteOcr');
  const previewWrapper = $('previewWrapper');
  const imgPreview = $('imagePreview');
  const btnRemove = $('btnRemoveImage');
  const prompt = $('dropzonePrompt');

  btnBrowse.onclick = () => fileInput.click();

  fileInput.onchange = (e) => {
    if (e.target.files && e.target.files[0]) handleOcrFile(e.target.files[0]);
  };

  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('dragover');
  });

  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));

  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('dragover');
    if (e.dataTransfer.files && e.dataTransfer.files[0]) handleOcrFile(e.dataTransfer.files[0]);
  });

  window.addEventListener('paste', (e) => {
    const items = (e.clipboardData || e.originalEvent.clipboardData).items;
    for (let item of items) {
      if (item.type.indexOf('image') !== -1) {
        handleOcrFile(item.getAsFile());
        switchView('dashboard');
        const ocrTab = document.querySelector('.suite-tab[data-suite="ocr"]');
        if (ocrTab) ocrTab.click();
        break;
      }
    }
  });

  btnRemove.onclick = (e) => {
    e.stopPropagation();
    state.currentOcrFile = null;
    fileInput.value = '';
    previewWrapper.style.display = 'none';
    prompt.style.display = 'block';
    btnScan.disabled = true;
    $('ocrStatusText').textContent = 'Screenshot removed.';
  };

  function handleOcrFile(file) {
    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file.');
      return;
    }
    state.currentOcrFile = file;
    const reader = new FileReader();
    reader.onload = (evt) => {
      imgPreview.src = evt.target.result;
      prompt.style.display = 'none';
      previewWrapper.style.display = 'block';
      btnScan.disabled = false;
      $('ocrStatusText').textContent = `Ready: ${file.name || 'Pasted Screenshot'} (${Math.round(file.size / 1024)} KB)`;
    };
    reader.readAsDataURL(file);
  }

  btnScan.onclick = async () => {
    if (!state.currentOcrFile) return;

    btnScan.disabled = true;
    btnScan.textContent = 'EXTRACTING TEXT & FORENSIC SCAN...';
    $('ocrStatusText').textContent = 'Executing Optical Recognition via Windows Native / Tesseract...';

    const formData = new FormData();
    formData.append('image', state.currentOcrFile);

    try {
      const res = await fetch('/api/scan-image', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      lastOcrResult = data;

      $('ocrScoreVal').textContent = data.risk_score;
      $('ocrLevelText').textContent = data.level;
      $('ocrEngineText').textContent = 'Engine: ' + (data.ocr_engine || 'Windows Native High-Speed OCR');

      const badge = $('ocrRiskBadge');
      badge.textContent = data.level;
      badge.className = 'risk-badge ' + (data.risk_score >= 60 ? 'critical' : data.risk_score >= 25 ? 'suspicious' : 'safe');

      $('ocrExtractedText').value = data.extracted_text || '(No readable text recognized in image)';

      // Render IOCs
      const iocContainer = $('ocrIocChips');
      const iocs = data.iocs || {};
      const chips = [];
      (iocs.phones || []).forEach((p) => chips.push(`<span class="badge-tag">📞 ${p}</span>`));
      (iocs.urls || []).forEach((u) => chips.push(`<span class="badge-tag" style="color:var(--cyan); border-color:var(--cyan);">🔗 ${u}</span>`));
      (iocs.upis || []).forEach((v) => chips.push(`<span class="badge-tag" style="color:var(--emerald); border-color:var(--emerald);">💳 ${v}</span>`));
      iocContainer.innerHTML = chips.length ? chips.join(' ') : '<span class="empty-hint">No URLs or phone numbers recognized.</span>';

      // Reasons
      $('ocrReasonsList').innerHTML = (data.reasons || []).map((r) => `
        <li>
          <strong>${r.title}</strong>
          <div>${r.detail}</div>
        </li>
      `).join('');

      $('ocrAdviceBox').textContent = '🛡️ ' + data.advice;
      $('ocrStatusText').textContent = '✓ Forensic OCR Analysis Complete.';
    } catch (err) {
      alert('OCR request failed.');
    } finally {
      btnScan.disabled = false;
      btnScan.textContent = '⚡ EXTRACT TEXT & ANALYZE THREATS →';
    }
  };
}

// 2. Threat Intel Scanner
function initThreatIntel() {
  const input = $('threatInput');
  const btnScan = $('btnExecuteThreat');

  const samples = {
    'digital-arrest': 'URGENT: This is Officer Rajesh Sharma from CBI Anti-Narcotics Wing. A DHL parcel with passport and 140g MDMA drugs seized under your Aadhaar. Supreme court warrant issued. Connect immediately on Skype video call for digital arrest trial: http://cbi-investigation-portal.xyz/warrant.pdf',
    'electricity': 'Dear Consumer, Your electricity power will be DISCONNECTED TONIGHT at 9:30 PM from power office due to unupdated bill. Immediately call power officer at 9876543210 or update bill APK: http://bijli-bill-update.xyz/pay.apk',
    'bank-kyc': 'SBI Alert: Dear customer, your YONO Netbanking account is BLOCKED due to unverified PAN/Aadhaar. Immediately verify your KYC within 24 hours to avoid permanent suspension: http://sbi-online-kyc-verify.top/login',
    'courier-fedex': 'FedEx Express: Your parcel delivery failed due to incomplete address. Please update your address and pay redelivery fee of Rs 5 to release package: http://indiapost-parcel-tracking.xyz/redeliver',
    'apk-trojan': 'Dear User, Install the new SBI Rewards Safety Plugin app to claim your Rs 9,500 cashback directly into your account: http://sbi-reward-claim.xyz/plugin.apk'
  };

  document.querySelectorAll('.pill-btn').forEach((btn) => {
    btn.onclick = () => {
      const type = btn.getAttribute('data-sample');
      if (samples[type]) {
        input.value = samples[type];
        btnScan.click();
      }
    };
  });

  btnScan.onclick = async () => {
    const text = (input.value || '').trim();
    if (!text) {
      alert('Please enter content to scan.');
      return;
    }

    btnScan.disabled = true;
    btnScan.textContent = 'SCANNING THREAT VECTORS...';

    try {
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, kind: $('threatInputType').value })
      });
      const data = await res.json();
      lastThreatResult = data;

      $('threatScoreDisplay').textContent = `${data.score} / 100`;
      $('threatMeterFill').style.width = `${data.score}%`;

      const badge = $('threatRiskBadge');
      badge.textContent = data.level;
      badge.className = 'risk-badge ' + (data.score >= 60 ? 'critical' : data.score >= 25 ? 'suspicious' : 'safe');

      $('threatSummaryTitle').textContent = data.level + ' DETECTED';
      $('threatSummaryDesc').textContent = data.summary;

      $('threatReasonsList').innerHTML = (data.reasons || []).map((r) => `
        <li>
          <strong>${r.title}</strong>
          <div>${r.detail}</div>
        </li>
      `).join('');

      $('threatAdviceBox').textContent = '🛡️ ' + data.advice;
    } catch (err) {
      alert('Threat scan failed.');
    } finally {
      btnScan.disabled = false;
      btnScan.textContent = 'EXECUTE DEEP FORENSIC SCAN →';
    }
  };

  // Quick sample buttons on landing page
  const landingSamples = {
    'digital-arrest': 'URGENT: This is Officer Rajesh Sharma from CBI Anti-Narcotics Wing. A DHL parcel with passport and 140g MDMA drugs seized under your Aadhaar. Supreme court warrant issued. Connect immediately on Skype video call for digital arrest trial: http://cbi-investigation-portal.xyz/warrant.pdf',
    'electricity': 'Dear Consumer, Your electricity power will be DISCONNECTED TONIGHT at 9:30 PM from power office due to unupdated bill. Immediately call power officer at 9876543210 or update bill APK: http://bijli-bill-update.xyz/pay.apk',
    'bank-kyc': 'SBI Alert: Dear customer, your YONO Netbanking account is BLOCKED due to unverified PAN/Aadhaar. Immediately verify your KYC within 24 hours to avoid permanent suspension: http://sbi-online-kyc-verify.top/login',
    'apk-trojan': 'Dear User, Install the new SBI Rewards Safety Plugin app to claim your Rs 9,500 cashback directly into your account: http://sbi-reward-claim.xyz/plugin.apk'
  };

  document.querySelectorAll('.quick-sample-btn').forEach((btn) => {
    btn.onclick = () => {
      const type = btn.getAttribute('data-sample');
      if (landingSamples[type]) {
        $('landingQuickInput').value = landingSamples[type];
        $('btnLandingQuickScan').click();
      }
    };
  });

  if ($('landingQuickInput')) {
    $('landingQuickInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        $('btnLandingQuickScan').click();
      }
    });
  }

  // Quick scan on landing page input with prominent in-place triage result
  $('btnLandingQuickScan').onclick = async () => {
    const text = ($('landingQuickInput').value || '').trim();
    if (!text) {
      alert('Please enter a message or URL to analyze.');
      return;
    }

    const scanBtn = $('btnLandingQuickScan');
    scanBtn.disabled = true;
    scanBtn.textContent = 'RUNNING HEURISTIC TRIAGE...';

    try {
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, kind: 'quick_triage' })
      });
      const data = await res.json();
      lastQuickScanResult = data;

      const resultBox = $('landingQuickResult');
      if (resultBox) {
        resultBox.style.display = 'block';

        $('quickScoreNum').textContent = data.score;
        const badge = $('quickRiskBadge');
        badge.textContent = data.level;
        badge.className = 'risk-badge ' + (data.score >= 60 ? 'critical' : data.score >= 25 ? 'suspicious' : 'safe');

        $('quickResultTitle').textContent = data.level === 'CRITICAL' ? '⚠️ High-Risk Attack Vector Detected' : data.level === 'SUSPICIOUS' ? '⚠️ Suspicious Activity Detected' : '✓ Low Risk / Legitimate Pattern';
        $('quickSummaryText').textContent = data.summary;

        $('quickSignalsList').innerHTML = (data.reasons || []).map((r) => `
          <li>
            <strong>${r.title}</strong>
            <div>${r.detail}</div>
          </li>
        `).join('');

        $('quickActionsBox').innerHTML = '<strong>Recommended Response:</strong> ' + data.advice;

        // Wire CTA buttons
        $('btnQuickEscalateDossier').onclick = () => {
          switchView('dashboard');
          const dossierTab = document.querySelector('.suite-tab[data-suite="dossier"]');
          if (dossierTab) dossierTab.click();
          if ($('dossierChatEvidence')) $('dossierChatEvidence').value = text;
          if ($('dossierFraudType')) {
            if (text.toLowerCase().includes('arrest') || text.toLowerCase().includes('cbi') || text.toLowerCase().includes('narcotics')) {
              $('dossierFraudType').value = 'digital-arrest';
            } else if (text.toLowerCase().includes('electricity') || text.toLowerCase().includes('bijli') || text.toLowerCase().includes('disconnected')) {
              $('dossierFraudType').value = 'electricity-power-cut';
            } else if (text.toLowerCase().includes('kyc') || text.toLowerCase().includes('pan') || text.toLowerCase().includes('blocked')) {
              $('dossierFraudType').value = 'bank-kyc';
            }
          }
        };

        $('btnQuickOpenSuite').onclick = () => {
          switchView('dashboard');
          const threatTab = document.querySelector('.suite-tab[data-suite="threat"]');
          if (threatTab) threatTab.click();
          input.value = text;
          btnScan.click();
        };

        resultBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    } catch (err) {
      alert('Triage analysis request failed.');
    } finally {
      scanBtn.disabled = false;
      scanBtn.textContent = 'ANALYZE NOW →';
    }
  };
}

// 3. Dark Web Breach Monitor
function initDarkWeb() {
  const btn = $('btnExecuteDarkweb');
  const input = $('darkwebQuery');

  btn.onclick = async () => {
    const query = (input.value || '').trim();
    if (!query) {
      alert('Enter email or 10-digit mobile number.');
      return;
    }

    btn.disabled = true;
    btn.textContent = 'SCANNING 1.2B+ RECORDS...';

    try {
      const res = await fetch('/api/darkweb-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query })
      });
      const data = await res.json();

      $('darkwebResults').style.display = 'block';
      $('darkwebScoreVal').textContent = data.exposure_score;
      $('darkwebLevelText').textContent = data.exposure_level;
      $('darkwebBreachSummary').textContent = `${data.breach_count} major data breaches detected for this ${data.query_type}.`;

      const badge = $('darkwebRiskBadge');
      badge.textContent = data.exposure_level;
      badge.className = 'risk-badge ' + (data.exposure_score >= 80 ? 'critical' : data.exposure_score >= 50 ? 'suspicious' : 'safe');

      $('darkwebExposedBadges').innerHTML = (data.exposed_data_classes || []).map((d) => `
        <span class="badge-pill-danger">⚠️ ${d}</span>
      `).join('');

      $('darkwebRecommendationsList').innerHTML = (data.recommendations || []).map((rec, i) => `
        <div class="action-card-step">
          <strong>${i + 1}.</strong>
          <span>${rec}</span>
        </div>
      `).join('');

      $('darkwebBreachesGrid').innerHTML = (data.breaches || []).map((b) => `
        <div class="breach-box">
          <h4>${b.name} <small class="text-muted">(${b.breach_date})</small></h4>
          <p>${b.description}</p>
          <small style="color:var(--crimson); font-weight:700;">${b.risk_rating} SEVERITY</small>
        </div>
      `).join('');
    } catch (err) {
      alert('Failed to check dark web records.');
    } finally {
      btn.disabled = false;
      btn.textContent = 'SCAN DARK WEB →';
    }
  };
}

// 4. Caller & SMS Radar
function initCallerRadar() {
  $('btnCheckPhone').onclick = async () => {
    const phone = ($('callerPhoneInput').value || '').trim();
    if (!phone) return alert('Enter a 10-digit mobile number.');

    try {
      const res = await fetch('/api/caller-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone })
      });
      const data = await res.json();
      displayCaller(data, 'phone');
    } catch (e) { alert('Caller lookup failed.'); }
  };

  $('btnCheckHeader').onclick = async () => {
    const header = ($('callerHeaderInput').value || '').trim();
    if (!header) return alert('Enter an SMS Header.');

    try {
      const res = await fetch('/api/caller-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ header })
      });
      const data = await res.json();
      displayCaller(data, 'header');
    } catch (e) { alert('Header lookup failed.'); }
  };

  function displayCaller(data, type) {
    const badge = $('callerVerdictBadge');
    badge.textContent = data.risk_level || 'UNKNOWN';
    badge.className = 'risk-badge ' + (data.risk_score == null ? 'medium' : (data.risk_score >= 60 ? 'critical' : 'safe'));

    if (type === 'phone') {
      $('callerTitle').textContent = data.phone || 'Invalid number';
      const count = Number(data.reports_count || 0);
      $('callerSubtitle').textContent = data.risk_score == null
        ? `${data.category || 'Reputation unavailable'} (${count} matching community reports)`
        : `Reputation: ${data.category || 'Standard'} (${count} reports)`;
      $('callerAvatar').textContent = data.risk_score == null ? '❔' : (data.risk_score >= 60 ? '🚨' : '👤');
    } else {
      $('callerTitle').textContent = data.entity_name || data.verdict;
      $('callerSubtitle').textContent = data.explanation || '';
      $('callerAvatar').textContent = data.is_personal_sim ? '⚠️' : '🏦';
    }

    $('callerReasonsList').innerHTML = (data.reasons || [data.explanation || 'Verified.']).map((r) => `<li>${r}</li>`).join('');
    $('callerAdviceBox').textContent = '🛡️ ' + (data.advice || 'Stay vigilant.');
  }
}

// 5. Cyber Cell 1930 FIR Dossier
function initDossier() {
  const form = $('dossierForm');
  form.onsubmit = async (e) => {
    e.preventDefault();

    const payload = {
      victim_name: $('dossierVictimName').value,
      victim_phone: $('dossierVictimPhone').value,
      city: $('dossierLocation').value.split(',')[0] || 'Lucknow',
      state: $('dossierLocation').value.split(',')[1] || 'Uttar Pradesh',
      fraud_type: $('dossierFraudType').value,
      loss_amount: $('dossierLossAmount').value,
      transaction_id: $('dossierTxId').value,
      suspect_phone: $('dossierSuspectPhone').value,
      suspect_upi: $('dossierSuspectUpi').value,
      chat_evidence: $('dossierChatEvidence').value
    };

    const btn = $('btnGenerateDossier');
    btn.disabled = true;
    btn.textContent = 'CONSTRUCTING LEGAL EVIDENCE DOSSIER...';

    try {
      const res = await fetch('/api/generate-dossier', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      $('dossierLetterContent').textContent = data.complaint_letter;
      $('goldenHourBanner').style.display = 'block';

      $('legalSectionsBox').style.display = 'block';
      $('legalSectionsList').innerHTML = (data.legal_provisions || []).map((p) => `<li>⚖️ ${p}</li>`).join('');

      $('btnPrintDossier').disabled = false;
      $('btnCopyDossier').disabled = false;
    } catch (err) {
      alert('Failed to generate dossier.');
    } finally {
      btn.disabled = false;
      btn.textContent = '⚡ GENERATE FORMAL CYBER CRIME FIR EVIDENCE DOSSIER →';
    }
  };

  $('btnPrintDossier').onclick = () => window.print();
  $('btnCopyDossier').onclick = () => {
    navigator.clipboard.writeText($('dossierLetterContent').textContent);
    alert('Legal Complaint Letter copied! Ready to paste into cybercrime.gov.in');
  };
}

// 6. Keypad Bharat Simulator
function initKeypad() {
  const screen = $('screenBody');
  const numKeys = document.querySelectorAll('.k-btn.num');

  // Clock
  setInterval(() => {
    const d = new Date();
    if ($('keypadClock')) $('keypadClock').textContent = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }, 1000);

  numKeys.forEach((btn) => {
    btn.onclick = () => {
      state.ussd.typedInput += btn.getAttribute('data-key');
      if (!state.ussd.active) {
        screen.innerHTML = `<div style="font-size:1.1rem; padding-top:40px;"><strong>${state.ussd.typedInput}</strong></div>`;
      }
    };
  });

  $('keyCall').onclick = () => {
    if (!state.ussd.active) startUssd(state.ussd.typedInput || '*555#');
    else submitUssd();
  };

  $('keyOk').onclick = () => {
    if (state.ussd.active) submitUssd();
  };

  $('keyEnd').onclick = () => {
    state.ussd.active = false;
    state.ussd.typedInput = '';
    screen.innerHTML = `
      <div class="clock-display">${$('keypadClock').textContent}</div>
      <div class="small-hint">ScamSathi Shield Ready</div>
      <div class="dial-code-badge">Dial <strong>*555#</strong></div>
    `;
    $('softkeyLeft').textContent = 'Menu';
    $('softkeyRight').textContent = 'Back';
  };

  async function startUssd(inp) {
    state.ussd.active = true;
    state.ussd.step = 1;
    state.ussd.typedInput = '';
    screen.innerHTML = '<div style="padding-top:40px;">Connecting to *555#...</div>';

    try {
      const res = await fetch('/api/keypad-ussd', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: state.ussd.sessionId, step: 1, input: inp })
      });
      const d = await res.json();
      state.ussd.step = d.step;
      screen.innerHTML = `<div style="text-align:left; font-size:0.75rem;">${d.message}</div>`;
      $('softkeyLeft').textContent = 'Reply';
      $('softkeyRight').textContent = 'Cancel';
    } catch (e) {
      screen.innerHTML = '<div>Connection Error</div>';
    }
  }

  async function submitUssd() {
    const val = state.ussd.typedInput;
    state.ussd.typedInput = '';
    screen.innerHTML = '<div style="padding-top:40px;">Processing...</div>';

    try {
      const res = await fetch('/api/keypad-ussd', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: state.ussd.sessionId, step: state.ussd.step, input: val })
      });
      const d = await res.json();
      state.ussd.step = d.step;
      screen.innerHTML = `<div style="text-align:left; font-size:0.75rem;">${d.message}</div>`;
      if (d.action === 'END') state.ussd.active = false;
    } catch (e) {
      screen.innerHTML = '<div>Session Timed Out</div>';
      state.ussd.active = false;
    }
  }

  // Viva demo shortcuts
  $('btnDemoUssd').onclick = () => startUssd('*555#');
  $('btnDemoCheckPhone').onclick = () => {
    startUssd('*555#');
    setTimeout(() => {
      state.ussd.typedInput = '1';
      submitUssd();
      setTimeout(() => {
        state.ussd.typedInput = '9876543210';
        submitUssd();
      }, 700);
    }, 700);
  };
  $('btnDemoCheckHeader').onclick = () => {
    startUssd('*555#');
    setTimeout(() => {
      state.ussd.typedInput = '2';
      submitUssd();
      setTimeout(() => {
        state.ussd.typedInput = 'AD-HDFCBK';
        submitUssd();
      }, 700);
    }, 700);
  };
  $('btnDemoEmergency1930').onclick = () => {
    startUssd('*555#');
    setTimeout(() => {
      state.ussd.typedInput = '4';
      submitUssd();
    }, 700);
  };

  // SMS Simulator
  $('btnSimulateSms').onclick = async () => {
    const msg = ($('keypadSmsInput').value || '').trim();
    if (!msg) return alert('Enter SMS text.');

    screen.innerHTML = '<div style="padding-top:40px;">Sending SMS to 56161...</div>';

    try {
      const res = await fetch('/api/keypad-sms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg, sender_phone: '+919811002233' })
      });
      const d = await res.json();
      screen.innerHTML = `
        <div style="font-size:0.62rem; border-bottom:1px dashed #2bfac4; padding-bottom:3px; margin-bottom:4px;">
          ✉️ NEW SMS: SCAMSATHI
        </div>
        <div style="text-align:left; font-size:0.7rem;">${d.response_sms}</div>
      `;
    } catch (e) {
      screen.innerHTML = '<div>SMS Gateway Offline</div>';
    }
  };
}

// 7. Android Overlay Simulator
function initAndroidSimulator() {
  const bubble = $('mockFloatingBubble');
  const sheet = $('mockBottomSheet');
  const btnClose = $('btnCloseSheet');
  const btnTrigger = $('btnTriggerAndroidBubble');

  function open() { sheet.classList.add('open'); }
  function close() { sheet.classList.remove('open'); }

  if (bubble) bubble.onclick = open;
  if (btnClose) btnClose.onclick = close;
  if (btnTrigger) btnTrigger.onclick = open;

  $('btnMockBlock').onclick = () => {
    alert('🚫 Android System Action: Number +91 98765 43210 added to ScamSathi Spam Blocklist!');
    close();
  };

  $('btnMockReport').onclick = () => {
    close();
    const dossierTab = document.querySelector('.suite-tab[data-suite="dossier"]');
    if (dossierTab) {
      dossierTab.click();
      $('dossierSuspectPhone').value = '9876543210';
      $('dossierFraudType').value = 'Electricity Bill Disconnection Scam';
    }
  };
}

// 8. Community Threat Stream
async function loadCommunityReports() {
  const tbody = $('communityReportsTableBody');
  if (!tbody) return;

  try {
    const res = await fetch('/api/stats');
    const data = await res.json();
    if (data.reports && data.reports.length > 0) {
      tbody.innerHTML = data.reports.map((r) => `
        <tr>
          <td>#${r.id}</td>
          <td><span class="badge-tag">${r.kind}</span></td>
          <td><code>${(r.indicator || '').replace(/</g, '&lt;')}</code></td>
          <td><span style="color:var(--emerald); font-weight:700;">${r.status}</span></td>
          <td><small class="text-muted">${(r.created_at || '').slice(0, 10)}</small></td>
        </tr>
      `).join('');
    } else {
      tbody.innerHTML = '<tr><td colspan="5" class="text-center">No community reports submitted yet.</td></tr>';
    }
  } catch (e) {
    tbody.innerHTML = '<tr><td colspan="5" class="text-center">Failed to load reports.</td></tr>';
  }
}

function initCommunityReports() {
  const form = $('communityReportForm');
  if (!form) return;

  form.onsubmit = async (e) => {
    e.preventDefault();
    const kind = $('reportKind').value;
    const indicator = $('reportIndicator').value.trim();
    const description = $('reportDescription').value.trim();

    try {
      const res = await fetch('/api/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind, indicator, description })
      });
      const d = await res.json();
      const msg = $('reportMsg');
      msg.textContent = '✓ ' + (d.message || 'Report submitted.');
      msg.style.color = '#00e699';
      $('reportIndicator').value = '';
      $('reportDescription').value = '';
      loadCommunityReports();
    } catch (e) {
      alert('Could not submit report.');
    }
  };

  if ($('btnRefreshReports')) $('btnRefreshReports').onclick = () => loadCommunityReports();
}

// ==========================================================================
// 9. AI VOICE ASSISTANT CONTROLS (RURAL / VERNACULAR SPOKEN GUIDANCE)
// ==========================================================================
function initVoiceControls() {
  const btnQuick = $('btnQuickVoice');
  const btnThreat = $('btnThreatVoice');
  const btnOcr = $('btnOcrVoice');
  const btnGlobal = $('btnGlobalVoiceAssist');

  if (btnQuick) {
    btnQuick.onclick = () => {
      const lang = state.currentLang || 'hi';
      const textToSpeak = lastQuickScanResult 
        ? generateSpokenAdvice(lastQuickScanResult, lang)
        : (lang === 'hi'
            ? 'नमस्ते! मैं स्कैम साथी एआई हूँ। ऊपर दिए गए बॉक्स में कोई भी संदेहास्पद मैसेज या लिंक पेस्ट करके चेक करें। मैं आपको बोलकर समझाऊँगा कि यह सुरक्षित है या फ्रॉड।'
            : 'Hello! I am ScamSathi AI. Paste any suspicious message or URL above and tap Analyze. I will explain the threat details aloud for you.');
      voiceAssistant.speak(textToSpeak, btnQuick, lang === 'hi' ? 'hi-IN' : 'en-IN');
    };
  }

  if (btnThreat) {
    btnThreat.onclick = () => {
      const lang = state.currentLang || 'hi';
      const textToSpeak = lastThreatResult 
        ? generateSpokenAdvice(lastThreatResult, lang)
        : (lang === 'hi'
            ? 'यहाँ आप धमकी भरे फोन कॉल, फर्जी पुलिस नोटिस या बिजली बिल काटने वाले मैसेज की जांच कर सकते हैं।'
            : 'Here you can analyze extortion calls, fake police warrants, or utility disconnection messages.');
      voiceAssistant.speak(textToSpeak, btnThreat, lang === 'hi' ? 'hi-IN' : 'en-IN');
    };
  }

  if (btnOcr) {
    btnOcr.onclick = () => {
      const lang = state.currentLang || 'hi';
      const textToSpeak = lastOcrResult 
        ? generateSpokenAdvice(lastOcrResult, lang)
        : (lang === 'hi'
            ? 'यहाँ आप किसी भी संदिग्ध व्हाट्सएप स्क्रीनशॉट, फर्जी सरकारी चालान या क्यूआर कोड की फोटो अपलोड करके जांच कर सकते हैं।'
            : 'Here you can upload any suspicious screenshot, fake challan, or QR code image for forensic verification.');
      voiceAssistant.speak(textToSpeak, btnOcr, lang === 'hi' ? 'hi-IN' : 'en-IN');
    };
  }

  if (btnGlobal) {
    btnGlobal.onclick = () => {
      const lang = state.currentLang || 'hi';
      const authView = $('view-auth');
      const dashView = $('view-dashboard');
      const isAuth = authView && authView.classList.contains('active');
      const isDash = dashView && dashView.classList.contains('active');

      let speech = '';
      if (isAuth) {
        speech = lang === 'hi'
          ? 'स्कैम साथी में आपका स्वागत है। लॉगिन करने के लिए अपना 10 अंकों का मोबाइल नंबर दर्ज करें और ओटीपी डालें। यदि आप बिना लॉगिन किए तुरंत जांच करना चाहते हैं, तो सीधा पोर्टल देखें बटन दबाएं।'
          : 'Welcome to ScamSathi. Enter your 10 digit mobile number and OTP to log in. To inspect threats immediately without logging in, click Explore Portal directly.';
      } else if (isDash) {
        speech = lang === 'hi'
          ? 'यह स्कैम साथी का सुरक्षा कमांड सेंटर है। यहाँ आप स्क्रीनशॉट फोटो की जांच, डार्क वेब डेटा लीक चेक, कॉलर का बैकग्राउंड वेरिफिकेशन और साइबर पुलिस कंप्लेंट लेटर तैयार कर सकते हैं।'
          : 'This is the ScamSathi Security Command Center. You can run visual OCR analysis, check dark web data breaches, verify caller reputation, and generate cyber police complaint dossiers.';
      } else {
        if (lastQuickScanResult) {
          speech = generateSpokenAdvice(lastQuickScanResult, lang);
        } else {
          speech = lang === 'hi'
            ? 'नमस्ते! स्कैम साथी ग्रामीण और आम नागरिकों की सुरक्षा के लिए बनाया गया एआई सुरक्षा चक्र है। ऊपर दिए गए बॉक्स में कोई भी संदिग्ध संदेश या वेबसाइट लिंक डालें, और एआई जांच करें बटन दबाएं।'
            : 'Welcome! ScamSathi is an AI cyber safety shield built for citizens. Paste any suspicious SMS, message or website link into the box above and click Analyze Now.';
        }
      }
      voiceAssistant.speak(speech, btnGlobal, lang === 'hi' ? 'hi-IN' : 'en-IN');
    };
  }
}

// ==========================================================================
// SYSTEM BOOTSTRAP
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
  initLanguageSwitcher();
  initThreeJsShield();
  initCinematicIntro();
  initDedicatedAuthPage();
  initLanguagePreferencePage();
  initPhoneAuth();
  initViewNavigation();
  initOcrScanner();
  initThreatIntel();
  initDarkWeb();
  initCallerRadar();
  initDossier();
  initKeypad();
  initAndroidSimulator();
  initCommunityReports();
  voiceAssistant.init();
  initVoiceControls();

  checkAuthSession();
  loadCommunityReports();
});
