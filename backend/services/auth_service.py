"""
Authentication & User Identity Service (Truecaller-Style Phone + OTP Flow)
Handles mobile number verification, secure OTP generation, session tokens,
and citizen user profiles for ScamSathi AI.
"""

import random
import sqlite3
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
DB_PATH = ROOT_DIR / "scamsathi.db"


def init_auth_tables():
    """Creates user profiles and OTP verification tables."""
    with sqlite3.connect(DB_PATH) as conn:
        cursor = conn.cursor()
        
        # User profiles table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                uuid TEXT UNIQUE NOT NULL,
                phone_number TEXT UNIQUE NOT NULL,
                full_name TEXT DEFAULT 'Citizen User',
                city TEXT DEFAULT 'India',
                state TEXT DEFAULT 'India',
                trust_badge TEXT DEFAULT 'Verified Citizen Guard',
                is_verified INTEGER DEFAULT 1,
                created_at TEXT NOT NULL
            )
        """)

        # OTP session table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS otp_sessions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                phone_number TEXT NOT NULL,
                otp_code TEXT NOT NULL,
                expires_at TEXT NOT NULL,
                is_used INTEGER DEFAULT 0,
                created_at TEXT NOT NULL
            )
        """)

        # Active user sessions
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS user_sessions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                session_token TEXT UNIQUE NOT NULL,
                user_uuid TEXT NOT NULL,
                created_at TEXT NOT NULL,
                expires_at TEXT NOT NULL
            )
        """)
        conn.commit()


def send_otp(phone_number: str) -> dict:
    """
    Generates and records a secure 6-digit OTP for the given Indian mobile number.
    Simulates SMS gateway delivery.
    """
    clean_phone = phone_number.strip().replace(" ", "").replace("-", "")
    if clean_phone.startswith("+91"):
        clean_phone = clean_phone[3:]
    elif clean_phone.startswith("91") and len(clean_phone) == 12:
        clean_phone = clean_phone[2:]

    if len(clean_phone) != 10 or not clean_phone.isdigit() or not clean_phone.startswith(("6", "7", "8", "9")):
        return {
            "success": False,
            "message": "Enter a valid 10-digit Indian mobile number."
        }

    # Generate 6-digit OTP
    otp = str(random.randint(100000, 999999))
    now = datetime.now(timezone.utc)
    expires = now + timedelta(minutes=10)

    now_iso = now.isoformat()
    expires_iso = expires.isoformat()

    with sqlite3.connect(DB_PATH) as conn:
        cursor = conn.cursor()
        cursor.execute(
            "UPDATE otp_sessions SET is_used = 1 WHERE phone_number = ? AND is_used = 0",
            (clean_phone,)
        )
        cursor.execute(
            """INSERT INTO otp_sessions (phone_number, otp_code, expires_at, is_used, created_at)
               VALUES (?, ?, ?, 0, ?)""",
            (clean_phone, otp, expires_iso, now_iso)
        )
        conn.commit()

    return {
        "success": True,
        "phone_number": clean_phone,
        "formatted_phone": f"+91 {clean_phone[:5]} {clean_phone[5:]}",
        "message": f"OTP sent to +91 {clean_phone[:2]}******{clean_phone[-2:]}. Valid for 10 minutes.",
        "dev_otp": otp
    }


def verify_otp(phone_number: str, otp_code: str, full_name: str = "", city: str = "") -> dict:
    """
    Validates submitted OTP and provisions/retrieves authenticated citizen profile.
    """
    clean_phone = phone_number.strip().replace(" ", "").replace("-", "")
    if clean_phone.startswith("+91"):
        clean_phone = clean_phone[3:]

    now_iso = datetime.now(timezone.utc).isoformat()

    with sqlite3.connect(DB_PATH) as conn:
        cursor = conn.cursor()
        
        row = cursor.execute(
            """SELECT id, expires_at FROM otp_sessions 
               WHERE phone_number = ? AND otp_code = ? AND is_used = 0
               ORDER BY id DESC LIMIT 1""",
            (clean_phone, otp_code.strip())
        ).fetchone()

        if not row:
            return {
                "success": False,
                "message": "Invalid OTP code. Please check and try again."
            }

        otp_id, expires_at = row
        if expires_at < now_iso:
            return {
                "success": False,
                "message": "OTP has expired. Please request a new OTP."
            }

        cursor.execute("UPDATE otp_sessions SET is_used = 1 WHERE id = ?", (otp_id,))

        user = cursor.execute(
            "SELECT uuid, full_name, city, trust_badge, created_at FROM users WHERE phone_number = ?",
            (clean_phone,)
        ).fetchone()

        if not user:
            user_uuid = f"USER-{uuid.uuid4().hex[:12].upper()}"
            name = full_name.strip() if full_name.strip() else f"Citizen +91-{clean_phone[-4:]}"
            user_city = city.strip() if city.strip() else "New Delhi, India"
            badge = "Verified Citizen Shield"

            cursor.execute(
                """INSERT INTO users (uuid, phone_number, full_name, city, trust_badge, is_verified, created_at)
                   VALUES (?, ?, ?, ?, ?, 1, ?)""",
                (user_uuid, clean_phone, name, user_city, badge, now_iso)
            )
            created_at = now_iso
        else:
            user_uuid, name, user_city, badge, created_at = user
            if full_name.strip():
                cursor.execute(
                    "UPDATE users SET full_name = ?, city = ? WHERE uuid = ?",
                    (full_name.strip(), city.strip() if city.strip() else user_city, user_uuid)
                )
                name = full_name.strip()

        session_token = f"SS-AUTH-{uuid.uuid4().hex.upper()}"
        session_expires = (datetime.now(timezone.utc) + timedelta(days=30)).isoformat()

        cursor.execute(
            """INSERT INTO user_sessions (session_token, user_uuid, created_at, expires_at)
               VALUES (?, ?, ?, ?)""",
            (session_token, user_uuid, now_iso, session_expires)
        )
        conn.commit()

    return {
        "success": True,
        "session_token": session_token,
        "user": {
            "uuid": user_uuid,
            "phone_number": f"+91 {clean_phone[:5]} {clean_phone[5:]}",
            "full_name": name,
            "city": user_city,
            "trust_badge": badge,
            "member_since": created_at[:10]
        },
        "message": "Authentication successful. Welcome to ScamSathi Cyber Shield!"
    }


def get_current_user(session_token: str) -> dict:
    """Validates session token and returns active citizen profile."""
    if not session_token:
        return {"authenticated": False}

    now_iso = datetime.now(timezone.utc).isoformat()

    with sqlite3.connect(DB_PATH) as conn:
        cursor = conn.cursor()
        session = cursor.execute(
            """SELECT user_uuid FROM user_sessions 
               WHERE session_token = ? AND expires_at > ?""",
            (session_token.strip(), now_iso)
        ).fetchone()

        if not session:
            return {"authenticated": False}

        user_uuid = session[0]
        user = cursor.execute(
            """SELECT uuid, phone_number, full_name, city, trust_badge, created_at 
               FROM users WHERE uuid = ?""",
            (user_uuid,)
        ).fetchone()

        if not user:
            return {"authenticated": False}

        return {
            "authenticated": True,
            "user": {
                "uuid": user[0],
                "phone_number": user[1],
                "full_name": user[2],
                "city": user[3],
                "trust_badge": user[4],
                "member_since": user[5][:10]
            }
        }


init_auth_tables()
