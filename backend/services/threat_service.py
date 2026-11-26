"""
Threat Intelligence & Scam Analysis Service
Analyzes messages, emails, URLs, domains, and IP addresses for fraud indicators.
"""

import re
from urllib.parse import urlparse

# URL Shortener domains commonly abused in phishing
SHORTENERS = {
    "bit.ly", "tinyurl.com", "t.co", "goo.gl", "cutt.ly", "is.gd",
    "rb.gy", "shorturl.at", "ow.ly", "buff.ly", "rebrand.ly", "v.gd"
}

# Suspicious Top-Level Domains frequently used in malicious campaigns
RISKY_TLDS = {
    "xyz", "top", "click", "buzz", "club", "work", "rest", "cam",
    "live", "surf", "monster", "cfd", "online", "site", "space"
}

# Targeted Brands commonly impersonated in Indian Cyber Scams
IMPERSONATED_BRANDS = [
    "sbi", "yono", "hdfc", "icici", "axis", "pnb", "bob", "kotak",
    "paytm", "phonepe", "gpay", "googlepay", "bhim",
    "electricity", "bijli", "challan", "echallan", "traffic",
    "courier", "fedex", "indiapost", "bluedart", "delhivery",
    "netflix", "amazon", "flipkart", "meesho",
    "cbi", "police", "customs", "cybercrime", "narcotics"
]

# Pattern Detection Heuristics for Indian Cyber Fraud Scenarios
FRAUD_PATTERNS = [
    # 1. Digital Arrest / Law Enforcement Impersonation
    (
        r"\b(cbi|narcotics|police|customs|cyber\s*crime|supreme\s*court|enforcement\s*directorate|ed|interpol)\b.{0,60}\b(arrest|warrant|illegal|contraband|drugs|passport|seized|surrender|skype|video\s*call)\b",
        35,
        "🚨 Digital Arrest / Police Impersonation Detected",
        "Scammers falsely claim your parcel contains illegal drugs or your Aadhaar was used in money laundering to coerce Skype video calls. Official agencies NEVER conduct trials or arrests via video call."
    ),

    # 2. Electricity Power Disconnection Scam
    (
        r"\b(electricity|power|bijli)\b.{0,60}\b(disconnect|cut\s*off|suspend|tonight|9:30\s*pm|unupdated|officer)\b",
        30,
        "⚡ Electricity Bill Disconnection Scam",
        "Disconnection threats asking to call a personal 10-digit mobile number or install a helper app are 100% fraudulent. Power boards send official alerts with registered bill account IDs."
    ),

    # 3. Bank Account / KYC Suspension
    (
        r"\b(account|bank|yono|netbanking|wallet|pan|aadhaar)\b.{0,90}\b(block(?:ed)?|suspend(?:ed|sion)?|freez(?:e|ed)|deactivat(?:e|ed)|expir(?:e|ed)|kyc\s*(?:update|verification)|verif(?:y|ication)\s*kyc)\b",
        28,
        "🏦 Urgent Bank / KYC Block Warning",
        "Urgent threats claiming your bank account or card will be suspended unless you click a link are classic phishing tactics. Banks never ask for verification via unverified links."
    ),

    # 4. Sensitive Credentials Harvesting (OTP, PIN, Password)
    (
        r"\b(otp|one[\s-]*time[\s-]*password|cvv|upi[\s-]*pin|atm[\s-]*pin|mpin|password|secret\s*code)\b",
        32,
        "🔑 Credential Theft Trap",
        "Message mentions OTP, UPI PIN, CVV, or passwords. Legitimate staff will never ask for your confidential authentication codes."
    ),

    # 5. Dangerous Remote Access Applications
    (
        r"\b(anydesk|teamviewer|rustdesk|quicksupport|screen\s*share|remote\s*access|airdroid)\b",
        35,
        "📱 Remote Screen Takeover Attempt",
        "Scammers demand remote desktop tools to view your screen, read your incoming OTPs, and drain your financial accounts."
    ),

    # 6. Malicious Android APK Distribution
    (
        r"\b(\.apk\b|download\s*app|install\s*update|safety\s*plugin|rewards\s*app|live\s*support\s*app)\b",
        30,
        "⚠️ Malicious Android APK Package Link",
        "Direct .APK download links outside the official Google Play Store often install banking trojans that intercept SMS OTPs."
    ),

    # 7. Part-Time Job / Telegram Task Scam
    (
        r"\b(part[\s-]*time\s*job|earn\s*from\s*home|daily\s*income|like\s*youtube|review\s*google|telegram\s*group|task\s*commission|₹\s*\d{3,5}\s*/\s*day)\b",
        25,
        "💼 Part-Time Job / Telegram Investment Bait",
        "Offers high daily returns for simple tasks like liking videos or rating hotels. Victims are later forced to invest large amounts into fake crypto/recharge portals."
    ),

    # 8. Fake Courier / Customs Delivery Scam
    (
        r"\b(parcel|package|delivery|shipment|consignment|address\s*incomplete|redelivery\s*fee|customs\s*clearance)\b.{0,60}\b(click|link|update|pay\s*₹?\s*[0-9]+)\b",
        25,
        "📦 Fake Courier / Undelivered Parcel Scam",
        "Claims parcel delivery failed due to incomplete address and asks for a token ₹5/₹10 payment through a phishing link that steals debit card details."
    ),

    # 9. Lottery / Lucky Draw Bait (KBC / Prize)
    (
        r"\b(kbc|kaun\s*banega\s*crorepati|lottery|prize|won\s*₹|lucky\s*draw|congratulations\s*you\s*won|claim\s*reward)\b",
        25,
        "🎉 Lottery / Lucky Winner Bait",
        "Fake prize announcements that lure victims into paying 'processing fees' or 'GST' to claim a non-existent cash reward."
    ),

    # 10. Fake Loan App / Instant Approval Trap
    (
        r"\b(instant\s*loan|loan\s*approved|without\s*cibil|pre[\s-]*approved\s*loan|disbursal|harassment)\b",
        22,
        "💳 Predatory / Fake Loan Trap",
        "Unlicensed instant loan apps that extract private contacts and gallery media to extort and blackmail borrowers."
    ),

    # 11. Fake Customer Care / Helpline Number Trap
    (
        r"\b(helpline|toll\s*free|customer\s*care|refund\s*support)\b.{0,40}\b([6-9]\d{9})\b",
        20,
        "📞 Suspicious Personal Mobile as Customer Care",
        "Legitimate banks and multinational companies do not operate toll-free customer support using personal 10-digit mobile numbers."
    )
]

# Regex for extracting URLs
URL_PATTERN = re.compile(
    r'(?i)\b((?:https?://|www\.)[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:/[^\s<>"\'()]*)?)'
)


def extract_urls(text: str) -> list:
    """Extract and normalize all URLs from text."""
    raw_urls = URL_PATTERN.findall(text)
    clean_urls = []
    for u in raw_urls:
        u_clean = u.strip().rstrip(".,!?;:)")
        if not u_clean.lower().startswith(("http://", "https://")):
            u_clean = "https://" + u_clean
        clean_urls.append(u_clean)
    return list(dict.fromkeys(clean_urls))  # deduplicate preserving order


def analyze_url(url: str) -> tuple[int, list]:
    """
    In-depth analysis of a single URL for phishing and malware traits.
    Returns (score_increment, list_of_indicator_dicts).
    """
    points = 0
    indicators = []

    try:
        parsed = urlparse(url)
        hostname = (parsed.hostname or "").lower()
        path = (parsed.path or "").lower()
    except Exception:
        return 15, [{"title": "Malformed URL", "detail": "The URL structure appears invalid or intentionally obfuscated."}]

    if not hostname:
        return 0, []

    # 1. Non-HTTPS Protocol
    if parsed.scheme != "https":
        points += 10
        indicators.append({
            "title": "Insecure Connection (HTTP)",
            "detail": "URL uses unencrypted HTTP instead of HTTPS. Legitimate banking and authentication portals mandate HTTPS."
        })

    # 2. URL Shortener Service
    if hostname in SHORTENERS or any(hostname.endswith("." + s) for s in SHORTENERS):
        points += 22
        indicators.append({
            "title": "Obfuscated Shortened Link",
            "detail": f"Domain '{hostname}' is a URL shortener that masks the real destination website."
        })

    # 3. Punycode / Internationalized Domain Name (Homograph Phishing)
    if "xn--" in hostname:
        points += 30
        indicators.append({
            "title": "Punycode Homograph Domain ('xn--')",
            "detail": "Domain uses encoded character sequences designed to visually spoof legitimate brand names (e.g., Cyrillic 'a' vs Latin 'a')."
        })

    # 4. Direct IP Address Hostname
    if re.match(r"^\d{1,3}(?:\.\d{1,3}){3}$", hostname):
        points += 28
        indicators.append({
            "title": "Raw IP Address Hostname",
            "detail": f"URL directs directly to an IP address ({hostname}) rather than a registered domain name, common in malicious malware drops."
        })

    # 5. High-Risk / Cheap TLDs
    tld = hostname.split(".")[-1]
    if tld in RISKY_TLDS:
        points += 18
        indicators.append({
            "title": f"High-Risk Domain Extension (.{tld})",
            "detail": f"Domain ends in '.{tld}', a low-cost top-level domain heavily correlated with temporary scam and phishing campaigns."
        })

    # 6. Multiple Hyphens in Domain (Typosquatting signal)
    if hostname.count("-") >= 2:
        points += 12
        indicators.append({
            "title": "Multiple Hyphens in Domain",
            "detail": f"Domain name '{hostname}' contains multiple hyphens, often used to create lookalike names like 'sbi-online-kyc-verify.com'."
        })

    # 7. Brand Impersonation in Domain or Subdomain
    for brand in IMPERSONATED_BRANDS:
        if brand in hostname:
            # Check if it's the genuine official domain
            official_domains = [f"{brand}.com", f"{brand}.co.in", f"{brand}.in", f"{brand}.gov.in", f"{brand}.nic.in"]
            is_official = any(hostname == off or hostname.endswith("." + off) for off in official_domains)
            if not is_official:
                points += 32
                indicators.append({
                    "title": f"Unauthorized Brand Imitation ('{brand.upper()}')",
                    "detail": f"Domain '{hostname}' mimics official '{brand.upper()}' naming but is NOT registered to official corporate domain servers."
                })
                break

    # 8. Malicious File Attachment in URL
    if path.endswith((".apk", ".exe", ".bat", ".scr", ".iso", ".vbs")):
        points += 35
        indicators.append({
            "title": "Executable / APK Payload in URL",
            "detail": f"URL directly downloads an executable file ('{path.split('/')[-1]}') that could install malicious spyware or trojans."
        })

    # 9. Financial / identity impersonation combined with an action path.
    # This is a heuristic signal, not proof that a domain is malicious.
    host_and_path = f"{hostname} {path}".replace("_", "-")
    financial_terms = ("bank", "kyc", "aadhaar", "aadhar", "pan", "wallet", "upi", "account")
    action_terms = ("verify", "verification", "update", "login", "secure", "suspend", "block", "confirm", "validate")
    has_financial_term = any(re.search(rf"\b{re.escape(term)}\b", host_and_path) for term in financial_terms)
    has_action_term = any(re.search(rf"\b{re.escape(term)}\b", host_and_path) for term in action_terms)
    if has_financial_term and has_action_term:
        points += 28
        indicators.append({
            "title": "Financial / KYC Verification URL Pattern",
            "detail": "The URL combines financial or identity-related wording with a verification or account-action term. Verify through the institution's official app or website instead of using this link."
        })

    # 10. URL Credential Obfuscation (@ symbol)
    if "@" in url:
        points += 25
        indicators.append({
            "title": "URL Obfuscation with '@' Symbol",
            "detail": "URL contains an '@' character which ignores everything before it and navigates to the host after the symbol."
        })

    return points, indicators


def analyze_text(text: str) -> dict:
    """
    Main intelligence function: performs multi-vector inspection across text patterns,
    extracted URLs, and high-risk Indicators of Compromise (IOCs).
    """
    text_clean = (text or "").strip()
    lowered = text_clean.lower()
    score = 0
    reasons = []

    if not text_clean:
        return {
            "score": 0,
            "level": "NOT SCANNED",
            "summary": "No text provided for analysis.",
            "reasons": [{"title": "Empty Input", "detail": "Paste a message, email body, phone number, or URL to begin scan."}],
            "advice": "Always inspect unexpected messages before clicking links or sharing credentials.",
            "detected_urls": [],
            "iocs": {"urls": [], "phones": [], "upis": []}
        }

    # 1. Evaluate Text Pattern Heuristics
    for pattern, pts, title, detail in FRAUD_PATTERNS:
        if re.search(pattern, lowered, re.IGNORECASE):
            score += pts
            reasons.append({"title": title, "detail": detail})

    # 2. Extract and Evaluate URLs
    urls = extract_urls(text_clean)
    for u in urls:
        u_pts, u_reasons = analyze_url(u)
        score += u_pts
        reasons.extend(u_reasons)

    # 3. Extract High-Value IOCs (Phone numbers, UPI IDs)
    phones = re.findall(r'(?:\+91[\-\s]?)?[6-9]\d{9}', text_clean)
    upi_ids = re.findall(r'[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}', text_clean)

    # Normalization & Thresholding
    score = min(100, score)

    # Verdict Categorization
    if score >= 60:
        level = "CRITICAL RISK"
        summary = "High probability of malicious fraud or social engineering detected. Immediate caution required."
        advice = "DO NOT click any link, do not share OTP/PIN, do not transfer any money, and do not call the sender. Block this number/sender immediately."
    elif score >= 25:
        level = "SUSPICIOUS"
        summary = "Several deceptive indicators detected. Exercise strong vigilance."
        advice = "Pause and verify independently using the official banking app or authorized customer support helpline."
    else:
        level = "LOW RISK"
        summary = "Few known deceptive patterns identified."
        advice = "No major scam signatures detected. However, remain alert as novel and zero-day attacks may bypass standard heuristics."

    if not reasons:
        reasons.append({
            "title": "Clean Pattern Signature",
            "detail": "No recognized malicious patterns, phishing domains, or high-risk keywords were flagged."
        })

    return {
        "score": score,
        "level": level,
        "summary": summary,
        "reasons": reasons,
        "advice": advice,
        "detected_urls": urls,
        "iocs": {
            "urls": urls,
            "phones": list(dict.fromkeys(phones)),
            "upis": list(dict.fromkeys(upi_ids))
        }
    }
