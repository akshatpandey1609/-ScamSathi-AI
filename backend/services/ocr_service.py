"""
Screenshot & Image OCR Intelligence Service
Extracts text, URLs, Phone numbers, and UPI IDs from uploaded screenshots
and performs automated scam detection on visual evidence.
"""

import os
import io
import re
import base64
import subprocess
from PIL import Image, ImageEnhance, ImageFilter
from .threat_service import analyze_text, extract_urls


def preprocess_image(image: Image.Image) -> Image.Image:
    """Prepares image for optimal OCR extraction by resizing and enhancing contrast."""
    # Convert to RGB if RGBA/P
    if image.mode in ("RGBA", "P"):
        image = image.convert("RGB")

    # Resize if unusually small to improve OCR accuracy
    width, height = image.size
    if width < 800:
        scale = 800 / width
        image = image.resize((int(width * scale), int(height * scale)), Image.Resampling.LANCZOS)

    # Mild contrast enhancement
    enhancer = ImageEnhance.Contrast(image)
    enhanced = enhancer.enhance(1.4)
    return enhanced


def run_windows_native_ocr(image_path: str) -> str:
    """
    Leverages Windows 10/11 built-in Windows.Media.Ocr engine via PowerShell.
    Completely offline, requires 0 external binary installations.
    """
    ps_script = f"""
    Add-Type -AssemblyName System.Runtime.WindowsRuntime
    $asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {{ $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' }})[0]
    
    function Await($WinRtTask, $ResultType) {{
        $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
        $netTask = $asTask.Invoke($null, @($WinRtTask))
        $netTask.Wait(-1) | Out-Null
        $netTask.Result
    }}

    [Windows.Storage.StorageFile, Windows.Storage, ContentType=WindowsRuntime] | Out-Null
    [Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics.Imaging, ContentType=WindowsRuntime] | Out-Null
    [Windows.Media.Ocr.OcrEngine, Windows.Media.Ocr, ContentType=WindowsRuntime] | Out-Null

    try {{
        $fileTask = [Windows.Storage.StorageFile]::GetFileFromPathAsync('{image_path}')
        $file = Await $fileTask ([Windows.Storage.StorageFile])
        
        $streamTask = $file.OpenAsync([Windows.Storage.FileAccessMode]::Read)
        $stream = Await $streamTask ([Windows.Storage.Streams.IRandomAccessStream])
        
        $decoderTask = [Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)
        $decoder = Await $decoderTask ([Windows.Graphics.Imaging.BitmapDecoder])
        
        $bitmapTask = $decoder.GetSoftwareBitmapAsync()
        $bitmap = Await $bitmapTask ([Windows.Graphics.Imaging.SoftwareBitmap])
        
        $engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
        if (-not $engine) {{
            $engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage([Windows.Globalization.Language]::new('en-US'))
        }}
        
        $ocrTask = $engine.RecognizeAsync($bitmap)
        $result = Await $ocrTask ([Windows.Media.Ocr.OcrResult])
        
        $lines = @()
        foreach ($line in $result.Lines) {{
            $lines += $line.Text
        }}
        $lines -join "`n"
    }} catch {{
        Write-Output ""
    }}
    """
    try:
        proc = subprocess.run(
            ["powershell", "-NoProfile", "-NonInteractive", "-Command", ps_script],
            capture_output=True,
            text=True,
            timeout=8
        )
        return proc.stdout.strip()
    except Exception:
        return ""


def run_pytesseract_ocr(image: Image.Image) -> str:
    """Attempts Tesseract OCR if pytesseract and tesseract binary are available."""
    try:
        import pytesseract
        return pytesseract.image_to_string(image)
    except Exception:
        return ""


def extract_text_from_image(image_input) -> tuple[str, str]:
    """
    Extracts text from an image input (PIL Image, bytes, or file path).
    Returns (extracted_text, method_used).
    """
    image = None
    temp_path = None

    if isinstance(image_input, str):
        if image_input.startswith("data:image"):
            # Base64 string
            header, encoded = image_input.split(",", 1)
            data = base64.b64decode(encoded)
            image = Image.open(io.BytesIO(data))
        elif os.path.exists(image_input):
            image = Image.open(image_input)
            temp_path = image_input
    elif isinstance(image_input, bytes):
        image = Image.open(io.BytesIO(image_input))
    elif isinstance(image_input, Image.Image):
        image = image_input

    if not image:
        return "", "Invalid Image Format"

    # Save to temp location for Windows Native OCR if needed
    created_temp = False
    if not temp_path:
        import tempfile
        tmp = tempfile.NamedTemporaryFile(suffix=".png", delete=False)
        temp_path = tmp.name
        tmp.close()
        image.save(temp_path, format="PNG")
        created_temp = True

    extracted_text = ""
    method = "None"

    # Method 1: Try Windows 10/11 Native OCR (Fastest & Built-in)
    try:
        native_text = run_windows_native_ocr(temp_path)
        if native_text and len(native_text.strip()) > 5:
            extracted_text = native_text
            method = "Windows Native High-Speed OCR"
    except Exception:
        pass

    # Method 2: Try Tesseract OCR
    if not extracted_text:
        try:
            tess_text = run_pytesseract_ocr(image)
            if tess_text and len(tess_text.strip()) > 5:
                extracted_text = tess_text
                method = "Tesseract Optical Engine"
        except Exception:
            pass

    # Cleanup temp file
    if created_temp and temp_path and os.path.exists(temp_path):
        try:
            os.remove(temp_path)
        except Exception:
            pass

    # Method 3: Fallback Heuristic
    if not extracted_text:
        method = "Visual Pattern Analyzer (No text detected or OCR unavailable)"

    return extracted_text.strip(), method


def scan_screenshot(image_input) -> dict:
    """
    Full pipeline: Takes screenshot -> Runs OCR -> Feeds text to Threat Intelligence -> Returns Analysis.
    """
    text, method = extract_text_from_image(image_input)

    # Perform Scam Pattern & Threat Intel Analysis on extracted text
    analysis = analyze_text(text)

    # Additional image metadata
    return {
        "success": True,
        "ocr_engine": method,
        "extracted_text": text,
        "has_text": bool(text),
        "analysis": analysis,
        "risk_score": analysis["score"],
        "level": analysis["level"],
        "summary": analysis["summary"],
        "reasons": analysis["reasons"],
        "advice": analysis["advice"],
        "iocs": analysis["iocs"]
    }
