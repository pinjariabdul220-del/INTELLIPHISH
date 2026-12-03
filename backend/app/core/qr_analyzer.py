import io
import re
from app.core.ml_engine import analyze_url_with_explainability

def decode_qr_from_bytes(image_bytes: bytes) -> str | None:
    """
    Attempts to decode a QR code from image bytes using pyzbar.
    Falls back to None if pyzbar is not installed or decoding fails.
    """
    extracted_url = None

    try:
        from PIL import Image
        from pyzbar.pyzbar import decode as pyzbar_decode
        image = Image.open(io.BytesIO(image_bytes))
        decoded_objects = pyzbar_decode(image)
        for obj in decoded_objects:
            data = obj.data.decode("utf-8", errors="ignore")
            if data.startswith("http://") or data.startswith("https://"):
                extracted_url = data
                break
            elif re.match(r'^[\w\-\.]+\.\w{2,}', data):
                extracted_url = "http://" + data
                break
    except ImportError:
        # pyzbar not installed — try cv2 QR detector as backup
        try:
            import cv2
            import numpy as np
            from PIL import Image
            image = Image.open(io.BytesIO(image_bytes))
            img_array = np.array(image)
            detector = cv2.QRCodeDetector()
            data, _, _ = detector.detectAndDecode(img_array)
            if data and (data.startswith("http://") or data.startswith("https://")):
                extracted_url = data
            elif data and re.match(r'^[\w\-\.]+\.\w{2,}', data):
                extracted_url = "http://" + data
        except ImportError:
            pass
    except Exception:
        pass

    return extracted_url


def analyze_qr_code_image(image_bytes: bytes = None, mock_url: str = None) -> dict:
    """
    Decodes QR code from uploaded image and analyzes the contained URL for phishing risk.
    If no QR code can be decoded, returns an appropriate error message.
    """
    extracted_url = None

    if mock_url:
        extracted_url = mock_url
    elif image_bytes:
        extracted_url = decode_qr_from_bytes(image_bytes)
        if not extracted_url:
            return {
                "qr_detected": False,
                "extracted_url": None,
                "error": "Could not decode a URL from the uploaded QR code image. Ensure the image is clear and contains a valid QR code.",
                "risk_score": 0,
                "verdict": "Unknown",
                "risk_category": "UNKNOWN",
                "shap_contributions": [],
                "explanations": ["No valid URL could be extracted from the QR image."]
            }
    else:
        return {
            "qr_detected": False,
            "extracted_url": None,
            "error": "No QR code image or URL was provided.",
            "risk_score": 0,
            "verdict": "Unknown",
            "risk_category": "UNKNOWN",
            "shap_contributions": [],
            "explanations": ["Please upload a QR code image or provide a URL to analyze."]
        }

    # Run ML analysis on extracted URL
    analysis = analyze_url_with_explainability(extracted_url)

    return {
        "qr_detected": True,
        "extracted_url": extracted_url,
        "qr_type": "URL Scheme (HTTP/HTTPS)",
        **analysis
    }
