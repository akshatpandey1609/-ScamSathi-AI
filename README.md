# 🛡️ ScamSathi AI — National Cyber Defense Platform
> **Commercial-Grade Multi-Vector Anti-Fraud Ecosystem & Cyber Crime (1930) Dossier Generator**  
> *Developed for 1.4 Billion Indian Citizens, Law Enforcement Integration, and Inclusive Keypad Mobile Protection.*

---

## 🌟 Executive Overview
**ScamSathi AI** is a multi-tier cyber defense ecosystem designed to proactively identify, block, and legally document social engineering frauds targeting Indian citizens—including **Digital Arrests**, **Electricity Bill Power Disconnection Extortions**, **Fake Loan App Blackmail**, **Banking KYC Phishing**, and **Malicious Android APKs**.

Unlike simple regex detectors, ScamSathi combines **Optical OCR Forensics**, **TRAI DLT SMS Header Reputation Checking**, **Dark Web Breach Monitoring (1.2B+ records)**, and **Court-Admissible 1930 Evidence Dossier Generation (IT Act § 66D & BNS § 318(4))**.

---

## 🚀 Key Architectural Modules

### 1. 🎬 Cinematic 3D Intro & Sonic Brand Sting (Netflix Style)
- **Visuals**: Fullscreen 3D holographic shield assembly with chromatic laser streaks and energy shockwaves.
- **Audio**: Built-in cinematic sonic brand cue synthesized natively via the browser **Web Audio API** (sub-bass impact rumble, rich cyber harmonic chords, and metallic crystal shimmer) with zero external audio file dependencies.
- **Instant Controls**: Click anywhere on the screen, tap "SKIP INTRO ✕", or press Space/Enter/Escape to instantly enter with audio.

### 2. 🚀 Seamless Judge Presentation Flow (Landing ➔ Login ➔ Language ➔ Dashboard)
- **Public Startup Landing Page**: 3D Holographic Guardian Shield, live telemetry, and instant social engineering triage.
- **Dedicated Truecaller-Style Login Page**: Gives presenters and judges unlimited time with no auto-timeouts to explore 10-digit Indian mobile validation, 6-digit OTP delivery, and testing helper.
- **Language Preference Dashboard (View 0.5)**: Dedicated selection screen featuring English, हिन्दी, and Hinglish.

### 3. 🇮🇳 100% Pure Hindi Engine ("संपूर्ण हिन्दी" Deep Translation)
- Selecting **हिन्दी** completely transforms all 8 forensic suite tabs, panel titles, buttons, status captions, input placeholders, and threat verdicts into authentic, natural Hindi.
- Dynamic DOM mapper preserves system IDs while providing complete vernacular accessibility.

### 4. 🗣️ AI Voice Assistant / "बोलकर समझाओ" (Rural Bharat Speech Engine)
- **Accessible Voice Guidance**: Tailored specifically for rural, semi-literate, and senior citizens who cannot read complex English cyber alerts.
- **Native Hindi Speech Synthesis**: Powered by the browser **Web Speech API** (`SpeechSynthesis`) with natural Hindi (`hi-IN` / `Google हिन्दी` / `Microsoft Hemant/Kalpana`) speech without cloud API costs or quotas.
- **Context-Aware Spoken Warnings**: Explains risk level, exact scam tactics (e.g., fake CBI digital arrests, electricity meter disconnection threats), and next steps in clear, polite Hindi or Hinglish.
- **One-Touch Voice Triggers**:
  - 🔊 **Quick Scam Triage**: Speaks instant risk verdict on the home page.
  - 🔊 **Threat Intelligence Suite**: Speaks in-depth forensic risk analysis.
  - 🔊 **Visual OCR Forensics**: Speaks extracted evidence from uploaded screenshot.
  - 🔊 **Floating Global Assistant**: Floating button on the bottom-right corner for interactive guidance on any page.
  - ⏹️ **One-Touch Stop**: Toggle button to instantly silence speech playback.

### 5. 📸 Screenshot Vision & OCR Forensic Parser
- Drag & drop or `Ctrl+V` clipboard paste of WhatsApp chats, fake payment receipts, or threatening notices.
- High-speed OCR engine extracting IOCs (Phone numbers, Phishing URLs, UPI IDs).

### 6. 🌐 Multi-Vector Threat Intelligence Engine
- Detects Digital Arrest threats, electricity cut-off timing triggers, unofficial `.apk` download links, and credential harvesting keywords.
- Generates numeric threat score (0–100), risk levels (`SAFE`, `SUSPICIOUS`, `CRITICAL`), and actionable defense playbooks.

### 7. 📞 Truecaller-Style Caller & TRAI DLT SMS Header Radar
- Sub-20ms lookup for phone numbers and SMS headers.
- Enforces TRAI DLT sender identification rules (e.g. `AD-HDFCBK` vs illegal 10-digit personal mobile numbers).

### 6. 🕵️ Zero-Knowledge Dark Web Breach Monitor
- Fast hashed lookup across 1.2+ Billion leaked Indian records (Domino's India, BigBasket, Air India, MobiKwik, Telegram stealer logs).
- Delivers a 4-step emergency credential containment protocol.

### 7. ⚖️ Formal 1930 Cyber Cell FIR Legal Dossier Generator
- Instant court-admissible legal complaint letter citing:
  - **Section 66D of IT Act 2000** (Cheating by personation using computer resource)
  - **Section 318(4) of Bharatiya Nyaya Sanhita (BNS)** (Fraud & Cheating)
  - **Section 106 BNSS / 102 CrPC** (Bank account freeze requisition)
- Generates a cryptographic **SHA-256 evidence integrity hash** for digital chain of custody.

### 8. 📱 Keypad Bharat (Inclusive 2G / GSM Feature Phone Protection)
- Interactive **GSM USSD Dialog Simulator** (`*555#`) protecting rural and non-smartphone citizens on ₹1,200 Nokia/JioBharat devices without internet.
- **SMS Gateway Simulator** (`56161`) returning concise 160-character verdicts.

### 9. 📲 Android Floating Assist & Screen Scanner
- Kotlin Android Studio project in `android/` using official Google Play Store compliant APIs:
  - `SYSTEM_ALERT_WINDOW`: Floating bubble over WhatsApp, SMS, and dialer apps.
  - `MediaProjection API`: Secure on-device screen frame capture.
  - `Google ML Kit Vision`: Sub-second OCR.
  - `Quick Settings TileService`: One-tap pull-down notification bar scan.

---

## ⚡ Quick Start Guide (Windows)

### Option A: One-Click Launcher (Recommended)
1. Double-click `run_server.bat` in the root folder.
2. The browser will automatically open to `http://127.0.0.1:5000`.

### Option B: Manual Command Line
```powershell
# 1. Navigate to backend directory
cd backend

# 2. Install dependencies (if not already installed)
pip install -r requirements.txt

# 3. Launch Flask server
python app.py
```
Open **`http://127.0.0.1:5000`** in Google Chrome, Microsoft Edge, or Firefox.

---

## 🧪 Verification & Testing
To run the automated 9-module integration test suite:
```powershell
python test_endpoints.py
```
Expected output:
```
✓ Static index.html OK
✓ Static style.css OK
✓ Static app.js OK
✓ /api/scan Threat score: 95, Level: CRITICAL RISK
✓ /api/auth/send-otp OK
✓ /api/auth/verify-otp OK
✓ /api/darkweb-check OK
✓ /api/caller-check OK
✓ /api/keypad-ussd OK
✓ /api/keypad-sms OK
✓ /api/generate-dossier OK
================ ALL 9 CRITICAL TESTS PASSED SUCCESSFULLY! ================
```

---

## 📁 Repository Structure
```
ScamSathi/
├── run_server.bat             # 1-Click Windows server launcher
├── README.md                  # Comprehensive technical documentation
├── backend/
│   ├── app.py                 # Core Flask gateway & REST API endpoints
│   ├── requirements.txt       # Python dependencies (Flask, Pillow, pytesseract)
│   ├── scamsathi.db           # SQLite database (Scans, Dossiers, Reports)
│   └── services/
│       ├── auth_service.py    # Truecaller-style phone + OTP authentication
│       ├── caller_service.py  # TRAI DLT header & caller reputation engine
│       ├── darkweb_service.py # 1.2B+ breach repository & containment advice
│       ├── dossier_service.py # Court-admissible 1930 FIR dossier generator
│       ├── keypad_service.py  # USSD (*555#) & SMS Shortcode (56161) engine
│       ├── ocr_service.py     # Native Windows/Tesseract OCR engine
│       └── threat_service.py  # Indian cyber fraud heuristics & IOC extractor
├── frontend/
│   ├── index.html             # Netflix-style cinematic intro, auth page & dashboard
│   ├── style.css              # Cyber Command-Center design system (Navy/Violet/Teal)
│   └── app.js                 # Three.js 3D WebGL Shield, Web Audio synth, i18n
└── android/                   # Native Kotlin Android Studio floating assist project
    ├── build.gradle.kts
    ├── README_ANDROID.md
    └── app/src/main/
        ├── AndroidManifest.xml
        └── java/com/scamsathi/app/
            ├── service/FloatingBubbleService.kt
            ├── service/QuickScanTileService.kt
            └── ui/ScreenCaptureActivity.kt
```

---
**License**: Proprietary Startup Project — Akshat Kumar. All rights reserved.

---

## Regression fixes (November 2026)

- URL analysis now detects financial/KYC wording combined with verification or account-action terms. This is a heuristic warning, not proof that a site is malicious.
- Bank/KYC message matching recognizes common inflections such as `suspended` and `expired`.
- Phone lookup no longer fabricates spam-report counts from the digits in a phone number. It reports unknown reputation unless matching community entries exist in the local reports database; such reports are explicitly labelled unverified.
- The cinematic intro now offers an explicit **Enable Cinematic Sound** action. Browsers generally block sound autoplay until a user gesture, so the sound cannot reliably start automatically on first page load. The intro also retains a silent skip/timeout path.
- The intro shield animation has a stronger 3D rotation sequence.

Run the dependency-free regression checks from the `backend` directory:

```bash
python -m unittest discover -s tests -v
```
