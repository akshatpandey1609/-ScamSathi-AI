"""Dependency-free regression tests for ScamSathi's heuristic services."""
import unittest
from services.threat_service import analyze_text
from services.caller_service import lookup_phone_number


class ThreatScoringTests(unittest.TestCase):
    def test_bank_kyc_url_is_not_low_risk(self):
        result = analyze_text("http://bank-kyc-update.example.invalid/verify")
        self.assertEqual(result["score"], 50)
        self.assertEqual(result["level"], "SUSPICIOUS")

    def test_full_bank_kyc_message_is_critical(self):
        message = (
            "BANK SECURITY ALERT. Your bank account access will be suspended today! "
            "Your KYC verification has expired. Verify your account immediately: "
            "http://bank-kyc-update.example.invalid/verify. Do not delay."
        )
        result = analyze_text(message)
        self.assertEqual(result["score"], 78)
        self.assertEqual(result["level"], "CRITICAL RISK")

    def test_clean_https_url_stays_low_risk(self):
        result = analyze_text("https://chatgpt.com")
        self.assertEqual(result["score"], 0)
        self.assertEqual(result["level"], "LOW RISK")


class CallerReputationTests(unittest.TestCase):
    def test_valid_number_does_not_get_fabricated_reports(self):
        result = lookup_phone_number("9876543210")
        self.assertTrue(result["valid"])
        self.assertIsNone(result["risk_score"])
        self.assertEqual(result["reports_count"], 0)
        self.assertFalse(result["reputation_available"])

    def test_invalid_number_is_rejected(self):
        result = lookup_phone_number("12345")
        self.assertFalse(result["valid"])


if __name__ == "__main__":
    unittest.main()
