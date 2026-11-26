import urllib.request
import json

def test():
    base = 'http://127.0.0.1:5000'
    
    # 1. Static HTML
    with urllib.request.urlopen(f'{base}/') as r:
        html = r.read().decode('utf-8')
        assert 'Quick Scam-Analysis Command Console' in html, 'Missing console in HTML'
        print('✓ Static index.html OK')

    # 2. Static CSS
    with urllib.request.urlopen(f'{base}/style.css') as r:
        css = r.read().decode('utf-8')
        assert 'quick-bar-wrapper' in css, 'Missing quick-bar-wrapper in CSS'
        print('✓ Static style.css OK')

    # 3. Static JS
    with urllib.request.urlopen(f'{base}/app.js') as r:
        js = r.read().decode('utf-8')
        assert 'quick-sample-btn' in js, 'Missing quick-sample-btn in JS'
        print('✓ Static app.js OK')

    # 4. Scan API
    sample_text = 'URGENT: CBI Narcotics Wing seized illegal drugs in your parcel under Aadhaar. Warrant issued. Join Skype video call: http://cbi-investigation.xyz/warrant.pdf'
    req = urllib.request.Request(
        f'{base}/api/scan',
        data=json.dumps({'text': sample_text, 'kind': 'quick_triage'}).encode('utf-8'),
        headers={'Content-Type': 'application/json'}
    )
    with urllib.request.urlopen(req) as r:
        data = json.loads(r.read().decode('utf-8'))
        assert data['score'] >= 60, f"Expected high risk, got {data['score']}"
        print(f"✓ /api/scan Threat score: {data['score']}, Level: {data['level']}")

    # 5. Auth API
    req = urllib.request.Request(
        f'{base}/api/auth/send-otp',
        data=json.dumps({'phone': '9876543210'}).encode('utf-8'),
        headers={'Content-Type': 'application/json'}
    )
    with urllib.request.urlopen(req) as r:
        otp_data = json.loads(r.read().decode('utf-8'))
        dev_otp = otp_data['dev_otp']
        print(f"✓ /api/auth/send-otp OK, Dev OTP: {dev_otp}")

    req = urllib.request.Request(
        f'{base}/api/auth/verify-otp',
        data=json.dumps({'phone': '9876543210', 'otp': dev_otp}).encode('utf-8'),
        headers={'Content-Type': 'application/json'}
    )
    with urllib.request.urlopen(req) as r:
        auth_data = json.loads(r.read().decode('utf-8'))
        assert auth_data['success'] is True
        print(f"✓ /api/auth/verify-otp OK, Token generated: {auth_data['session_token'][:12]}...")

    # 6. Dark Web API
    req = urllib.request.Request(
        f'{base}/api/darkweb-check',
        data=json.dumps({'query': 'victim@gmail.com'}).encode('utf-8'),
        headers={'Content-Type': 'application/json'}
    )
    with urllib.request.urlopen(req) as r:
        dw_data = json.loads(r.read().decode('utf-8'))
        print(f"✓ /api/darkweb-check OK, Breaches found: {dw_data['breach_count']}")

    # 7. Caller Radar API
    req = urllib.request.Request(
        f'{base}/api/caller-check',
        data=json.dumps({'header': 'AD-HDFCBK'}).encode('utf-8'),
        headers={'Content-Type': 'application/json'}
    )
    with urllib.request.urlopen(req) as r:
        caller_data = json.loads(r.read().decode('utf-8'))
        print(f"✓ /api/caller-check OK, Header Verdict: {caller_data['verdict']}")

    # 8. USSD Gateway API
    req = urllib.request.Request(
        f'{base}/api/keypad-ussd',
        data=json.dumps({'code': '*555#', 'session_id': 'SS-01', 'step': 1}).encode('utf-8'),
        headers={'Content-Type': 'application/json'}
    )
    with urllib.request.urlopen(req) as r:
        ussd_data = json.loads(r.read().decode('utf-8'))
        print(f"✓ /api/keypad-ussd OK, USSD Action: {ussd_data['action']}")

    # 8b. Keypad SMS Simulator API
    req = urllib.request.Request(
        f'{base}/api/keypad-sms',
        data=json.dumps({'sender_phone': '+919876543210', 'message': 'Disconnection alert pay now'}).encode('utf-8'),
        headers={'Content-Type': 'application/json'}
    )
    with urllib.request.urlopen(req) as r:
        sms_data = json.loads(r.read().decode('utf-8'))
        print(f"✓ /api/keypad-sms OK, Reply: {sms_data['response_sms'][:30]}...")

    # 9. Dossier Generator API
    dossier_payload = {
        'victim_name': 'Akshat Kumar',
        'victim_phone': '9876543210',
        'city': 'New Delhi',
        'state': 'Delhi',
        'fraud_type': 'digital-arrest',
        'loss_amount': '50000',
        'transaction_id': 'UPI987654321',
        'suspect_phone': '9123456789',
        'suspect_upi': 'cbi-officer@ybl',
        'chat_evidence': 'Threatened with Supreme Court digital arrest warrant'
    }
    req = urllib.request.Request(
        f'{base}/api/generate-dossier',
        data=json.dumps(dossier_payload).encode('utf-8'),
        headers={'Content-Type': 'application/json'}
    )
    with urllib.request.urlopen(req) as r:
        dos_data = json.loads(r.read().decode('utf-8'))
        assert 'complaint_letter' in dos_data
        print(f"✓ /api/generate-dossier OK, SHA-256 Hash: {dos_data['evidence_hash'][:16]}...")

    print('\n================ ALL 9 CRITICAL TESTS PASSED SUCCESSFULLY! ================')

if __name__ == '__main__':
    test()
