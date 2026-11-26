@echo off
title ScamSathi AI - Enterprise Cyber Defense Platform
echo =======================================================================
echo          SCAMSATHI AI - NATIONAL CYBER DEFENSE ECOSYSTEM
echo   India's 1st AI Multi-Vector Anti-Fraud ^& Cyber Cell Dossier Platform
echo =======================================================================
echo.

cd /d "%~dp0\backend"
echo [*] Checking Python environment...
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [!] Python is not installed or not in PATH! Please install Python 3.10+
    pause
    exit /b
)

echo [*] Starting ScamSathi Enterprise Gateway...
echo [*] Opening http://127.0.0.1:5000 in your browser...
start http://127.0.0.1:5000
python app.py
pause
