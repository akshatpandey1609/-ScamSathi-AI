"""
Truecaller-style Caller & SMS Intelligence Service
Validates TRAI SMS headers, scores suspicious phone numbers, and protects users from spam & spoofing.
"""

import re
from datetime import datetime

# Known legitimate financial and utility sender headers registered under TRAI DLT portal
VERIFIED_ENTITY_HEADERS = {
    "HDFCBK": "HDFC Bank Ltd.",
    "SBIINB": "State Bank of India (Net Banking)",
    "SBICRD": "SBI Cards & Payment Services",
    "ICICIB": "ICICI Bank Ltd.",
    "AXISBK": "Axis Bank Ltd.",
    "PNBSMS": "Punjab National Bank",
    "KOTAKB": "Kotak Mahindra Bank",
    "PAYTMB": "Paytm Payments Bank",
    "AIRTEL": "Bharti Airtel Ltd.",
    "JIOINF": "Reliance Jio Infocomm",
    "VODAIN": "Vodafone Idea Ltd.",
    "INDPOST": "India Post (Department of Posts)",
    "EPFOHO": "Employees' Provident Fund Organisation",
    "UIDAI": "Unique Identification Authority of India (Aadhaar)",
    "IRCTC": "Indian Railway Catering & Tourism Corporation",
    "ECHLLN": "Ministry of Road Transport & Highways (e-Challan)"
}

# Known high-profile scam categories reported by citizens
SPAM_CATEGORIES = [
    "Digital Arrest / CBI Impersonator",
    "Electricity Bill Disconnection Fraud",
    "Fake FedEx / Customs Courier Agent",
    "Telegram Part-Time Task Scammer",
    "Fake Instant Loan Blackmailer",
    "Lottery / KBC Winner Bait",
    "Credit Card Reward Points Scammer"
]


def verify_sms_header(header: str) -> dict:
    """
    Validates an incoming SMS sender ID against TRAI DLT regulations.
    Legitimate headers follow the format: [XX]-[YYYYYY] (e.g. AD-HDFCBK, VM-SBIINB)
    """
    clean_hdr = (header or "").strip().upper()
    if not clean_hdr:
        return {"valid": False, "message": "Header is empty."}

    # Check if sender is a regular 10-digit personal phone number
    if re.match(r"^(\+91)?[6-9]\d{9}$", clean_hdr.replace(" ", "").replace("-", "")):
        return {
            "valid": False,
            "is_personal_sim": True,
            "risk_score": 95,
            "risk_level": "CRITICAL RISK",
            "verdict": "UNOFFICIAL / HIGHLY SUSPICIOUS SENDER",
            "explanation": "TRAI regulations strictly ban banks, utilities, and companies from sending official transactional or service SMS from standard 10-digit mobile SIMs.",
            "advice": "Any banking, KYC, or power-cut message from a 10-digit mobile number is 100% FRAUD. Do NOT respond or call back."
        }

    # Parse TRAI DLT format: 2-letter prefix + hyphen + 6-letter entity
    match = re.match(r"^([A-Z]{2})[-_]?([A-Z0-9]{3,8})$", clean_hdr)
    if match:
        prefix, entity = match.group(1), match.group(2)
        if entity in VERIFIED_ENTITY_HEADERS:
            return {
                "valid": True,
                "is_personal_sim": False,
                "risk_score": 5,
                "risk_level": "VERIFIED SAFE",
                "entity_name": VERIFIED_ENTITY_HEADERS[entity],
                "dlt_prefix": prefix,
                "verdict": "REGISTERED OFFICIAL SENDER",
                "explanation": f"This sender ID is registered with TRAI under '{VERIFIED_ENTITY_HEADERS[entity]}'.",
                "advice": "Legitimate channel. Note: Even from genuine senders, never disclose your OTP or UPI PIN."
            }
        else:
            return {
                "valid": True,
                "is_personal_sim": False,
                "risk_score": 45,
                "risk_level": "SUSPICIOUS / UNREGISTERED HEADER",
                "verdict": "UNVERIFIED COMMERCIAL HEADER",
                "explanation": f"Header '{clean_hdr}' follows corporate format but does not match top verified banking/government registries.",
                "advice": "Verify the contents independently before clicking any link."
            }

    return {
        "valid": False,
        "is_personal_sim": False,
        "risk_score": 85,
        "risk_level": "MALFORMED SENDER ID",
        "verdict": "NON-COMPLIANT / SUSPECT HEADER",
        "explanation": f"Header '{clean_hdr}' violates standard TRAI naming rules, often indicating VoIP spoofing.",
        "advice": "Treat as unsafe and do not click embedded links."
    }


def lookup_phone_number(phone: str) -> dict:
    """Validate an Indian mobile number without inventing reputation data.

    Actual community-report counts are attached by the API layer from its
    SQLite reports table. If no matching records exist, reputation remains unknown.
    """
    clean_phone = re.sub(r"[^\d+]", "", phone or "").strip()
    if clean_phone.startswith("+91"):
        digits = clean_phone[3:]
    elif clean_phone.startswith("91") and len(clean_phone) == 12:
        digits = clean_phone[2:]
    elif clean_phone.startswith("0") and len(clean_phone) == 11:
        digits = clean_phone[1:]
    else:
        digits = clean_phone

    if len(digits) != 10 or not digits.startswith(("6", "7", "8", "9")):
        return {
            "valid": False,
            "phone": phone,
            "message": "Enter a valid 10-digit Indian mobile number."
        }

    return {
        "valid": True,
        "phone": f"+91 {digits[:5]} {digits[5:]}",
        "raw_phone": digits,
        "carrier_circle": "India Telecom Circle",
        "risk_score": None,
        "risk_level": "UNKNOWN — NO REPUTATION DATA",
        "category": "No matching community reports found",
        "reports_count": 0,
        "recommended_action": "VERIFY INDEPENDENTLY",
        "reasons": ["ScamSathi has no matching community report for this number in its local database. This does not prove the number is safe."],
        "advice": "Do not share OTPs, UPI PINs, passwords, or money based only on a caller's claims. Verify the caller through an official channel.",
        "reputation_available": False,
        "checked_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    }
