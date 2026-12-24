from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .schemas import (
    PasswordRequest,
    PassphraseRequest,
    AnalyzeRequest,
    GenerateResponse,
    PasswordResult,
    StrengthReport,
)
from .crypto_engine import generate_password, generate_passphrase, analyze_password

app = FastAPI(title="CipherVault Password Engine API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "CipherVault Engine"}


@app.post("/api/generate", response_model=GenerateResponse)
def api_generate(req: PasswordRequest):
    results = []
    for _ in range(req.count):
        pw = generate_password(req)
        results.append(PasswordResult(value=pw, analysis=analyze_password(pw)))
    return GenerateResponse(results=results)


@app.post("/api/passphrase", response_model=PasswordResult)
def api_passphrase(req: PassphraseRequest):
    phrase = generate_passphrase(req)
    return PasswordResult(value=phrase, analysis=analyze_password(phrase))


@app.post("/api/analyze", response_model=StrengthReport)
def api_analyze(req: AnalyzeRequest):
    return analyze_password(req.password)