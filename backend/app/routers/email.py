from fastapi import APIRouter
from pydantic import BaseModel
from app.core.email_analyzer import analyze_email_content

router = APIRouter()

class EmailScanRequest(BaseModel):
    sender: str
    subject: str
    body: str

@router.post("/analyze-email")
def scan_email(req: EmailScanRequest):
    return analyze_email_content(req.sender, req.subject, req.body)
