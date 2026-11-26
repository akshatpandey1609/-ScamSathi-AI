"""
Keypad Mobile (Feature Phone) USSD & SMS Gateway Service
Provides USSD session management and SMS auto-responder capabilities
for keypad phone users across rural and non-smartphone environments in India.
"""

from .threat_service import analyze_text
from .caller_service import lookup_phone_number, verify_sms_header


def handle_ussd_session(session_id: str, user_input: str, step: int = 1) -> dict:
    """
    Handles interactive USSD session dialogs (e.g. *555# or *99*1#).
    Simulates telecom USSD gateway response.
    """
    input_clean = (user_input or "").strip()

    if step == 1 or not input_clean:
        return {
            "session_id": session_id,
            "step": 2,
            "action": "CON",  # Continue session
            "message": (
                "ScamSathi Bharat Guard\n"
                "1. Check Mobile Number\n"
                "2. Check SMS Sender Header\n"
                "3. Check Suspicious SMS Text\n"
                "4. Emergency 1930 Helpline Info\n"
                "Reply with option (1-4):"
            )
        }

    # Step 2: Option selection
    if step == 2:
        if input_clean == "1":
            return {
                "session_id": session_id,
                "step": 3,
                "selected_menu": "phone",
                "action": "CON",
                "message": "Enter 10-digit mobile number to verify:"
            }
        elif input_clean == "2":
            return {
                "session_id": session_id,
                "step": 3,
                "selected_menu": "header",
                "action": "CON",
                "message": "Enter SMS Header (e.g. AD-HDFCBK or 9876543210):"
            }
        elif input_clean == "3":
            return {
                "session_id": session_id,
                "step": 3,
                "selected_menu": "sms",
                "action": "CON",
                "message": "Type or paste suspicious SMS text:"
            }
        elif input_clean == "4":
            return {
                "session_id": session_id,
                "step": 4,
                "action": "END",
                "message": (
                    "[EMERGENCY 1930]\n"
                    "If defrauded, call 1930 immediately within 2 hours.\n"
                    "Keep transaction UTR and suspect UPI ready to freeze transfer.\n"
                    "Portal: cybercrime.gov.in"
                )
            }
        else:
            return {
                "session_id": session_id,
                "step": 1,
                "action": "END",
                "message": "Invalid option. Please dial *555# again."
            }

    # Step 3: Processing Input
    if step == 3:
        # Check input content
        if len(input_clean) == 10 and input_clean.isdigit():
            # Phone lookup
            res = lookup_phone_number(input_clean)
            return {
                "session_id": session_id,
                "step": 4,
                "action": "END",
                "message": f"[SCAMSATHI RESULT]\nNumber: {input_clean}\nRisk: {res['risk_level']} ({res['risk_score']}%)\nCategory: {res['category']}\nAction: {res['recommended_action']}"
            }
        elif "-" in input_clean or (len(input_clean) <= 11 and not " " in input_clean):
            # Header check
            hdr_res = verify_sms_header(input_clean)
            return {
                "session_id": session_id,
                "step": 4,
                "action": "END",
                "message": f"[SCAMSATHI RESULT]\nHeader: {input_clean}\nVerdict: {hdr_res['verdict']}\nRisk: {hdr_res['risk_level']}\nAdvice: {hdr_res['advice'][:80]}..."
            }
        else:
            # Text scan
            scan_res = analyze_text(input_clean)
            return {
                "session_id": session_id,
                "step": 4,
                "action": "END",
                "message": f"[SCAMSATHI RESULT]\nRisk: {scan_res['level']} ({scan_res['score']}%)\nVerdict: {scan_res['summary'][:75]}\nAdvice: {scan_res['advice'][:70]}"
            }

    return {
        "session_id": session_id,
        "step": 1,
        "action": "END",
        "message": "Session timed out. Dial *555# to start again."
    }


def handle_sms_gateway(sender_phone: str, message_body: str) -> dict:
    """
    Simulates incoming SMS auto-responder for feature phone subscribers.
    User forwards suspicious SMS -> ScamSathi responds with concise 160-char verdict.
    """
    clean_text = (message_body or "").strip()
    if not clean_text:
        return {
            "to": sender_phone,
            "response_sms": "ScamSathi: Please send the suspicious SMS content or phone number to analyze."
        }

    analysis = analyze_text(clean_text)
    risk_score = analysis["score"]
    level = analysis["level"]

    if risk_score >= 60:
        sms_text = f"[SCAMSATHI ⚠️ ALERT] Risk: {risk_score}% ({level}). High scam probability detected! Do NOT click links or share OTP. Call 1930 if money was lost."
    elif risk_score >= 25:
        sms_text = f"[SCAMSATHI ⚠️ CAUTION] Risk: {risk_score}% ({level}). Suspicious pattern detected. Verify via your official bank branch or official app."
    else:
        sms_text = f"[SCAMSATHI SAFE] Risk: {risk_score}% ({level}). No known fraud patterns detected. Never share OTP or PIN with anyone."

    # Keep under standard single SMS payload (160 chars)
    if len(sms_text) > 160:
        sms_text = sms_text[:157] + "..."

    return {
        "from": "SCAMSATHI",
        "to": sender_phone,
        "risk_score": risk_score,
        "level": level,
        "response_sms": sms_text
    }
