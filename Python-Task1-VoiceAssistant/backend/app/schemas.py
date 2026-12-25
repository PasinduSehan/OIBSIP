from pydantic import BaseModel, Field
from typing import List, Optional


class ChatMessage(BaseModel):
    role: str
    text: str


class CommandRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=500)
    city: Optional[str] = "Colombo"
    history: List[ChatMessage] = Field(default_factory=list)


class CommandResponse(BaseModel):
    reply: str
    intent: str  # time, date, weather, wiki, calc, search, ai, fallback
    action_url: Optional[str] = None