# ScamSathi AI — Android App & Floating Assistant (Startup & Play Store Build)

Production-grade Android application for **ScamSathi AI**.
Features **Samsung Galaxy AI / Google Gemini style Floating Assist Bubble**, **Quick Settings Notification Pull-Down Tile**, **MediaProjection Screen Scanning**, and **Truecaller-style Caller/SMS Protection**.

---

## 🚀 Key Architectural Capabilities

1. **Floating Screen Assist Bubble (`FloatingBubbleService.kt`)**:
   - Uses Android `WindowManager` with `TYPE_APPLICATION_OVERLAY`.
   - Accessible anywhere over WhatsApp, SMS, Phone dialer, Telegram, Chrome, and Banking apps.
   - Smooth drag-and-drop gesture and auto-snap to screen edges.
   - On 1-tap: Slides up a bottom-sheet with transparent, explainable threat scoring.

2. **Quick Settings Notification Bar Tile (`QuickScanTileService.kt`)**:
   - Built via Android `TileService`.
   - Users can pull down their notification shade (where WiFi and Mobile Data toggles are) and tap **"ScamSathi Scan"** to instantly analyze any suspicious screen without opening the app!

3. **On-Screen Optical Recognition & Analysis (`ScreenCaptureActivity.kt`)**:
   - Uses official, Google Play Store compliant `MediaProjection` API.
   - On-device text extraction via **Google ML Kit Text Recognition** (`com.google.mlkit:text-recognition`).
   - Extracts URLs, IP addresses, domains, and phone numbers for instant heuristic and cloud intelligence checks.

4. **Truecaller-Style Call & SMS Guard (`CallReceiver.kt` & `SmsReceiver.kt`)**:
   - Intercepts incoming phone numbers and verifies against known cybercrime extortion registries (Digital Arrest, fake loan apps, electricity power cut scams).
   - Validates **TRAI DLT SMS Headers** (e.g. `AD-HDFCBK` vs 10-digit mobile SIMs).

---

## 🛠️ How to Open and Run in Android Studio

1. **Open Android Studio** (Hedgehog, Iguana, or Koala).
2. Click **File > Open...** and select the folder:
   `c:\Users\HP\Documents\ScamSathi\android`
3. Allow Gradle to sync dependencies (`com.google.mlkit:text-recognition`, `okhttp3`, `gson`).
4. **Connect Device / Emulator**:
   - If using Android Studio Emulator: Default API endpoint `http://10.0.2.2:5000` points automatically to your laptop's Flask server.
   - If using a Real Android Phone over USB/Wi-Fi: Open `MainActivity.kt`, enter your laptop's local Wi-Fi IP address (e.g. `http://192.168.1.15:5000`).
5. Click **Run 'app'** (Green play button ▶).
6. When prompted, grant **"Display over other apps"** permission.

---

## 📦 Google Play Store Submission Guidelines

To publish this app on Google Play Console without rejections:

### 1. Permission Declarations
- **`SYSTEM_ALERT_WINDOW`**: Declare under **"Utility & Productivity / Security"**. Explain to Google reviewer:
  *"ScamSathi displays a floating safety badge to protect non-technical citizens from phishing messages and scams while browsing messaging and SMS apps."*
- **`FOREGROUND_SERVICE_MEDIA_PROJECTION`**: Standard requirement in Android 14+ for screen capture assistants (same as screen recorders and Google Gemini overlay).
- **Video Walkthrough**: Google requires a 30-second YouTube unlisted video showing the user tapping the floating bubble to scan a sample phishing link.

### 2. Privacy Policy & Safe Browsing Compliance
- Ensure you link your website's Privacy Policy (`https://yourdomain.com/privacy`).
- The app uses zero-knowledge hashing for breach checks and anonymized heuristics.

---

## 🎓 Viva & PPT Explanation for Professor

- **Q: How does the floating bubble stay over any app?**
  *A: It runs as an Android Foreground Service using Android's `WindowManager` with layout parameter `TYPE_APPLICATION_OVERLAY`.*
- **Q: How does it scan the screen without taking a permanent screenshot?**
  *A: It uses the official Android `MediaProjection` API with on-device Google ML Kit OCR to extract text in memory (RAM) and immediately discards the frame buffer, preserving user privacy.*
- **Q: How does it protect basic keypad phone users?**
  *A: Keypad phone users do not need Android or internet — they use our GSM USSD service (`*555#`) or forward messages to our SMS gateway (`56161`).*
