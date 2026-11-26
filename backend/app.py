"""
ScamSathi AI - Enterprise Backend Application
Central API Gateway for Scam Detection, Screenshot OCR, Dark Web Intelligence,
Caller/SMS Protection, Cyber Crime Dossier, and Keypad Mobile Gateways.
"""

import os
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS

# Import Modular Cyber Intelligence Services
from services.threat_service import analyze_text, extract_urls, analyze_url
from services.ocr_service import scan_screenshot
from services.darkweb_service import check_darkweb
from services.caller_service import lookup_phone_number, verify_sms_header
from services.dossier_service import generate_cybercell_dossier
from services.keypad_service import handle_ussd_session, handle_sms_gateway
from services.auth_service import send_otp, verify_otp, get_current_user

ROOT_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = ROOT_DIR.parent / "frontend"
DB_PATH = ROOT_DIR / "scamsathi.db"

app = Flask(__name__, static_folder=str(FRONTEND_DIR), static_url_path="")
CORS(app)


def init_db():
    """Initializes SQLite database schema for persistent records and migrates old schemas."""
    with sqlite3.connect(DB_PATH) as conn:
        cursor = conn.cursor()
        
        # Scans table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS scans (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                scan_type TEXT DEFAULT 'General',
                input_sample TEXT NOT NULL,
                risk_score INTEGER NOT NULL,
                verdict TEXT NOT NULL,
                summary TEXT,
                indicators TEXT,
                created_at TEXT NOT NULL
            )
        """)

        cursor.execute("PRAGMA table_info(scans)")
        existing_cols = [row[1] for row in cursor.fetchall()]
        if "input_text" in existing_cols:
            cursor.execute("DROP TABLE scans")
            cursor.execute("""
                CREATE TABLE scans (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    scan_type TEXT DEFAULT 'General',
                    input_sample TEXT NOT NULL,
                    risk_score INTEGER NOT NULL,
                    verdict TEXT NOT NULL,
                    summary TEXT,
                    indicators TEXT,
                    created_at TEXT NOT NULL
                )
            """)

        # Community threat reports table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS reports (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                kind TEXT NOT NULL,
                indicator TEXT NOT NULL,
                description TEXT,
                status TEXT DEFAULT 'Needs Review',
                created_at TEXT NOT NULL,
                fingerprint TEXT UNIQUE
            )
        """)

        # Generated Cyber Cell Dossiers
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS dossiers (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                case_ref_id TEXT UNIQUE NOT NULL,
                victim_name TEXT NOT NULL,
                fraud_type TEXT NOT NULL,
                loss_amount TEXT,
                suspect_phone TEXT,
                suspect_upi TEXT,
                evidence_hash TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
        """)

        # Dark web breach query logs
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS darkweb_queries (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                query TEXT NOT NULL,
                breach_count INTEGER NOT NULL,
                exposure_score INTEGER NOT NULL,
                created_at TEXT NOT NULL
            )
        """)
        conn.commit()


# Serve Frontend Web App
@app.route("/")
def serve_index():
    if (FRONTEND_DIR / "index.html").exists():
        return send_from_directory(FRONTEND_DIR, "index.html")
    return jsonify({
        "status": "online",
        "service": "ScamSathi AI Cyber Intelligence Core",
        "message": "Backend API is running. Frontend files are located in ../frontend"
    })


@app.route("/<path:path>")
def serve_static(path):
    if (FRONTEND_DIR / path).exists():
        return send_from_directory(FRONTEND_DIR, path)
    return jsonify({"error": "Resource not found"}), 404


# Health & Capabilities Endpoint
@app.get("/api/health")
def health():
    return jsonify({
        "status": "online",
        "system": "ScamSathi Enterprise Cyber Defense",
        "version": "2.0.0-PRO",
        "modules": [
            "Screenshot OCR & Visual Threat Parser",
            "Multi-vector Threat Intelligence & Safe Browsing",
            "Dark Web Breach & Identity Exposure Engine",
            "Truecaller-style Caller & TRAI SMS Header Guard",
            "Cyber Cell (1930 / cybercrime.gov.in) FIR Dossier Generator",
            "Keypad Mobile USSD & SMS Gateway Simulator"
        ],
        "database": "SQLite (Active)",
        "timestamp": datetime.now(timezone.utc).isoformat()
    })


# Authentication Endpoints (Truecaller-Style Phone + OTP Flow)
@app.post("/api/auth/send-otp")
def api_send_otp():
    data = request.get_json(silent=True) or {}
    phone = data.get("phone", "")
    res = send_otp(phone)
    status_code = 200 if res.get("success") else 400
    return jsonify(res), status_code


@app.post("/api/auth/verify-otp")
def api_verify_otp():
    data = request.get_json(silent=True) or {}
    phone = data.get("phone", "")
    otp = data.get("otp", "")
    name = data.get("name", "")
    city = data.get("city", "")
    res = verify_otp(phone, otp, name, city)
    status_code = 200 if res.get("success") else 400
    return jsonify(res), status_code


@app.get("/api/auth/me")
def api_auth_me():
    token = request.headers.get("Authorization", "").replace("Bearer ", "").strip()
    if not token:
        token = request.args.get("token", "").strip()
    res = get_current_user(token)
    return jsonify(res)


# 1. Text & URL Scam Analysis Endpoint
@app.post("/api/scan")
def api_scan_text():
    data = request.get_json(silent=True) or {}
    text = data.get("text", "")
    scan_type = data.get("kind", "Message / General")

    if not isinstance(text, str) or not text.strip():
        return jsonify({"error": "Please provide content or URL to scan."}), 400

    result = analyze_text(text.strip())
    created_at = datetime.now(timezone.utc).isoformat()

    # Save to database
    with sqlite3.connect(DB_PATH) as conn:
        cursor = conn.cursor()
        cursor.execute(
            """INSERT INTO scans
               (scan_type, input_sample, risk_score, verdict, summary, indicators, created_at)
               VALUES (?, ?, ?, ?, ?, ?, ?)""",
            (
                scan_type,
                text.strip()[:500],
                result["score"],
                result["level"],
                result["summary"],
                "\n".join(r["title"] for r in result["reasons"]),
                created_at
            )
        )
        scan_id = cursor.lastrowid

    result["scan_id"] = scan_id
    result["created_at"] = created_at
    return jsonify(result)


# 2. Screenshot & Visual Evidence OCR Scan Endpoint
@app.post("/api/scan-image")
def api_scan_image():
    image_input = None

    # Check for multipart file upload
    if "image" in request.files:
        file = request.files["image"]
        if file.filename:
            image_input = file.read()

    # Check for Base64 image in JSON body (from Android or Web Canvas)
    if not image_input:
        data = request.get_json(silent=True) or {}
        image_input = data.get("image_base64")

    if not image_input:
        return jsonify({"error": "No image uploaded. Send multipart 'image' or 'image_base64' in JSON."}), 400

    try:
        result = scan_screenshot(image_input)
        created_at = datetime.now(timezone.utc).isoformat()

        # Log scan in database
        with sqlite3.connect(DB_PATH) as conn:
            cursor = conn.cursor()
            cursor.execute(
                """INSERT INTO scans
                   (scan_type, input_sample, risk_score, verdict, summary, indicators, created_at)
                   VALUES (?, ?, ?, ?, ?, ?, ?)""",
                (
                    "Screenshot OCR",
                    (result.get("extracted_text") or "No text recognized")[:500],
                    result["risk_score"],
                    result["level"],
                    result["summary"],
                    "\n".join(r["title"] for r in result["reasons"]),
                    created_at
                )
            )
            result["scan_id"] = cursor.lastrowid

        result["created_at"] = created_at
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": f"Failed to process image: {str(e)}"}), 500


# 3. Dark Web Breach Intelligence Endpoint
@app.post("/api/darkweb-check")
def api_darkweb_check():
    data = request.get_json(silent=True) or {}
    query = data.get("query", "").strip()

    if not query:
        return jsonify({"error": "Enter an email address or phone number to check."}), 400

    result = check_darkweb(query)
    created_at = datetime.now(timezone.utc).isoformat()

    # Save query stats
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute(
            """INSERT INTO darkweb_queries
               (query, breach_count, exposure_score, created_at)
               VALUES (?, ?, ?, ?)""",
            (query, result["breach_count"], result["exposure_score"], created_at)
        )

    return jsonify(result)


# 4. Caller & TRAI SMS Header Protection Endpoint
@app.post("/api/caller-check")
def api_caller_check():
    data = request.get_json(silent=True) or {}
    phone = data.get("phone", "").strip()
    header = data.get("header", "").strip()

    if phone:
        res = lookup_phone_number(phone)
        if res.get("valid"):
            digits = res["raw_phone"]
            # Count only records actually submitted to this project's community reports table.
            with sqlite3.connect(DB_PATH) as conn:
                rows = conn.execute(
                    "SELECT indicator, status FROM reports WHERE lower(kind) IN ('phone', 'phone number', 'caller')"
                ).fetchall()
            matches = []
            for indicator, status in rows:
                reported_digits = "".join(ch for ch in (indicator or "") if ch.isdigit())
                if reported_digits.endswith(digits):
                    matches.append(status or "Needs Review")
            if matches:
                res["reports_count"] = len(matches)
                res["category"] = "Community reports (not independently verified)"
                res["risk_level"] = "UNVERIFIED COMMUNITY REPORTS"
                res["reasons"] = [
                    f"{len(matches)} matching report(s) exist in this project's local community database.",
                    "These reports have not been independently verified; treat them as allegations, not proof."
                ]
                res["reputation_available"] = True
            return jsonify(res)
        return jsonify(res)
    elif header:
        res = verify_sms_header(header)
        return jsonify(res)
    else:
        return jsonify({"error": "Provide either 'phone' or 'header' parameter."}), 400


# 5. Cyber Cell 1930 FIR Evidence Dossier Generator Endpoint
@app.post("/api/generate-dossier")
def api_generate_dossier():
    data = request.get_json(silent=True) or {}
    dossier = generate_cybercell_dossier(data)

    created_at = datetime.now(timezone.utc).isoformat()

    # Save dossier reference to database
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute(
            """INSERT INTO dossiers
               (case_ref_id, victim_name, fraud_type, loss_amount, suspect_phone, suspect_upi, evidence_hash, created_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                dossier["case_ref_id"],
                dossier["victim_name"],
                dossier["fraud_type"],
                dossier["loss_amount"],
                dossier["suspect_phone"],
                dossier["suspect_upi"],
                dossier["evidence_hash"],
                created_at
            )
        )

    return jsonify(dossier)


# 6. Keypad Mobile (Feature Phone) Gateways
@app.post("/api/keypad-ussd")
def api_keypad_ussd():
    data = request.get_json(silent=True) or {}
    session_id = data.get("session_id", "SS-USSD-01")
    user_input = data.get("input", "")
    step = int(data.get("step", 1))

    resp = handle_ussd_session(session_id, user_input, step)
    return jsonify(resp)


@app.post("/api/keypad-sms")
def api_keypad_sms():
    data = request.get_json(silent=True) or {}
    sender = data.get("sender_phone", "+919800000000")
    message = data.get("message", "")

    resp = handle_sms_gateway(sender, message)
    return jsonify(resp)


# 7. System Dashboard Statistics
@app.get("/api/stats")
def api_stats():
    with sqlite3.connect(DB_PATH) as conn:
        c = conn.cursor()
        total_scans = c.execute("SELECT COUNT(*) FROM scans").fetchone()[0]
        total_reports = c.execute("SELECT COUNT(*) FROM reports").fetchone()[0]
        total_dossiers = c.execute("SELECT COUNT(*) FROM dossiers").fetchone()[0]
        high_risk_count = c.execute("SELECT COUNT(*) FROM scans WHERE risk_score >= 60").fetchone()[0]

        recent_scans = c.execute(
            "SELECT id, scan_type, input_sample, risk_score, verdict, created_at FROM scans ORDER BY id DESC LIMIT 10"
        ).fetchall()

        recent_reports = c.execute(
            "SELECT id, kind, indicator, status, created_at FROM reports ORDER BY id DESC LIMIT 20"
        ).fetchall()

    return jsonify({
        "total_scans": total_scans,
        "total_reports": total_reports,
        "total_dossiers": total_dossiers,
        "high_risk_count": high_risk_count,
        "recent_scans": [
            {
                "id": r[0],
                "type": r[1],
                "sample": r[2],
                "score": r[3],
                "verdict": r[4],
                "created_at": r[5]
            }
            for r in recent_scans
        ],
        "reports": [
            {
                "id": r[0],
                "kind": r[1],
                "indicator": r[2],
                "status": r[3],
                "created_at": r[4]
            }
            for r in recent_reports
        ]
    })


# 8. Community Report Submission
@app.post("/api/report")
def api_report():
    data = request.get_json(silent=True) or {}
    kind = data.get("kind", "URL")[:30]
    indicator = (data.get("indicator") or "").strip()[:500]
    description = (data.get("description") or "").strip()[:1500]

    if len(indicator) < 3:
        return jsonify({"ok": False, "message": "Indicator must be at least 3 characters."}), 400

    import hashlib
    fp = hashlib.sha256(f"{kind.lower()}|{indicator.lower()}".encode()).hexdigest()
    created_at = datetime.now(timezone.utc).isoformat()

    with sqlite3.connect(DB_PATH) as conn:
        old = conn.execute("SELECT id FROM reports WHERE fingerprint = ?", (fp,)).fetchone()
        if old:
            return jsonify({
                "ok": True,
                "duplicate": True,
                "message": f"Grouped with existing community report #{old[0]}.",
                "id": old[0]
            })

        cursor = conn.execute(
            """INSERT INTO reports (kind, indicator, description, created_at, fingerprint)
               VALUES (?, ?, ?, ?, ?)""",
            (kind, indicator, description, created_at, fp)
        )
        new_id = cursor.lastrowid

    return jsonify({
        "ok": True,
        "duplicate": False,
        "message": "Report logged in ScamSathi Threat Network for verification.",
        "id": new_id
    })


# 9. Scan History
@app.get("/api/history")
def api_history():
    with sqlite3.connect(DB_PATH) as conn:
        rows = conn.execute(
            """SELECT id, scan_type, input_sample, risk_score, verdict, created_at
               FROM scans ORDER BY id DESC LIMIT 25"""
        ).fetchall()

    return jsonify([
        {
            "id": r[0],
            "type": r[1],
            "sample": r[2],
            "score": r[3],
            "verdict": r[4],
            "created_at": r[5]
        }
        for r in rows
    ])


init_db()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    print(f"🚀 ScamSathi AI Enterprise Gateway running on http://127.0.0.1:{port}")
    app.run(host="127.0.0.1", port=port, debug=False)
