from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .schemas import CommandRequest, CommandResponse
from .assistant_engine import process_command

app = FastAPI(title="AuraVoice AI Assistant API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "AuraVoice AI"}


@app.post("/api/command", response_model=CommandResponse)
async def handle_command(payload: CommandRequest):
    reply, intent, action_url = await process_command(
        payload.text,
        city=payload.city or "Colombo",
        history=[m.model_dump() for m in payload.history],
    )
    return CommandResponse(reply=reply, intent=intent, action_url=action_url)