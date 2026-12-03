from fastapi import APIRouter, UploadFile, File, Form
from typing import Optional
from app.core.qr_analyzer import analyze_qr_code_image

router = APIRouter()

@router.post("/analyze-qr")
async def scan_qr(mock_url: Optional[str] = Form(None), file: Optional[UploadFile] = File(None)):
    """Analyze a QR code image for hidden phishing URLs."""
    image_bytes = None
    if file:
        image_bytes = await file.read()
    return analyze_qr_code_image(image_bytes=image_bytes, mock_url=mock_url)

@router.post("/scan-qr")
async def scan_qr_upload(file: UploadFile = File(...)):
    """Upload a QR code image file for URL extraction and phishing analysis."""
    image_bytes = await file.read()
    return analyze_qr_code_image(image_bytes=image_bytes)
