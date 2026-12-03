from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
from app.core.ai_assistant import get_ai_assistant_response

router = APIRouter()

class AssistantRequest(BaseModel):
    query: str
    context_url: Optional[str] = None

@router.post("/ai-assistant")
def ask_assistant(req: AssistantRequest):
    return get_ai_assistant_response(req.query, req.context_url)
