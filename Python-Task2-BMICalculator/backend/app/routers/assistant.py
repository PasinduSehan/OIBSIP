import os
import httpx
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..database import get_db
from .. import models, schemas, security

router = APIRouter(prefix="/api/assistant", tags=["AI Health Assistant"])

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")

GROQ_MODELS = [
    "openai/gpt-oss-20b",
    "qwen/qwen3.8-27b",
    "openai/gpt-oss-120b",
]


async def _call_llm(system_prompt: str, user_message: str) -> str | None:
    async with httpx.AsyncClient(timeout=20.0) as client:
        # 1. Try Groq using models available on this account
        if GROQ_API_KEY:
            for model_name in GROQ_MODELS:
                try:
                    res = await client.post(
                        "https://api.groq.com/openai/v1/chat/completions",
                        headers={"Authorization": f"Bearer {GROQ_API_KEY}"},
                        json={
                            "model": model_name,
                            "messages": [
                                {"role": "system", "content": system_prompt},
                                {"role": "user", "content": user_message},
                            ],
                            "temperature": 0.6,
                            "max_tokens": 400,
                        },
                    )
                    if res.status_code == 200:
                        content = (
                            res.json()["choices"][0]["message"].get("content") or ""
                        ).strip()
                        if content:
                            return content
                except Exception:
                    continue

        # 2. Try Google Gemini fallback
        if GEMINI_API_KEY:
            try:
                url = (
                    "https://generativelanguage.googleapis.com/v1beta/models/"
                    f"gemini-2.0-flash:generateContent?key={GEMINI_API_KEY}"
                )
                res = await client.post(
                    url,
                    json={
                        "contents": [
                            {
                                "parts": [
                                    {
                                        "text": f"{system_prompt}\n\nUser: {user_message}"
                                    }
                                ]
                            }
                        ]
                    },
                )
                if res.status_code == 200:
                    return (
                        res.json()["candidates"][0]["content"]["parts"][0]["text"]
                    ).strip()
            except Exception:
                pass
    return None


@router.post("/chat", response_model=schemas.AssistantResponse)
async def chat_with_assistant(
    payload: schemas.AssistantRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(security.get_current_user),
):
    latest = (
        db.query(models.BMIRecord)
        .filter(models.BMIRecord.user_id == current_user.id)
        .order_by(models.BMIRecord.recorded_at.desc())
        .first()
    )
    text = payload.message.strip()
    low = text.lower()

    ctx = {
        "latest_bmi": latest.bmi if latest else None,
        "category": latest.category if latest else None,
        "tdee": latest.tdee if latest else None,
        "target_weight_kg": current_user.target_weight_kg,
    }

    system_prompt = (
        f"You are Smart BMI Pro's friendly, concise AI Health & Fitness Coach. "
        f"User: {current_user.full_name}, Age: {current_user.age or 'unknown'}, "
        f"Activity: {current_user.activity_level or 'moderate'}, "
        f"Target Weight: {current_user.target_weight_kg or 'not set'} kg. "
        f"Latest BMI: {latest.bmi if latest else 'not logged yet'} "
        f"({latest.category if latest else 'N/A'}), "
        f"BMR: {latest.bmr if latest else 'N/A'} kcal, TDEE: {latest.tdee if latest else 'N/A'} kcal. "
        f"Give practical, structured, encouraging advice in under 150 words. "
        f"Never diagnose medical conditions."
    )

    # Try real LLM first
    ai_reply = await _call_llm(system_prompt, text)
    if ai_reply:
        return schemas.AssistantResponse(reply=ai_reply, context_used=ctx)

    # Smart fallback when no API key is available
    if any(g in low for g in ["hi", "hello", "hey", "ayubowan", "yo"]):
        if latest:
            reply = (
                f"Hey {current_user.full_name}! Your latest BMI is {latest.bmi} ({latest.category}). "
                f"Ask me about your daily calorie target (~{int(latest.tdee or 2000)} kcal), "
                "workout splits, meal ideas, or water intake."
            )
        else:
            reply = (
                f"Hey {current_user.full_name}! I'm your Smart Health Coach. "
                "You haven't logged a BMI record yet, but feel free to ask general questions about nutrition, "
                "hydration, sleep, or beginner workouts — or add a BMI entry on the Dashboard for tailored targets."
            )
    elif any(k in low for k in ["diet", "food", "eat", "meal", "calorie", "nutrition"]):
        tdee_val = int(latest.tdee) if latest and latest.tdee else 2000
        if latest and latest.category == "Underweight":
            reply = f"Target ~{tdee_val + 350} kcal/day. Add oats, eggs, nuts, peanut butter, avocado, and 1.6g protein/kg body weight."
        elif latest and latest.category in ("Overweight", "Obese"):
            reply = f"Target ~{max(1300, tdee_val - 400)} kcal/day. Focus on high-protein, high-fiber meals and cut liquid sugar."
        else:
            reply = f"Around ~{tdee_val} kcal/day keeps you balanced. Aim for lean protein, veggies, whole grains, and healthy fats."
    elif any(k in low for k in ["workout", "exercise", "gym", "walk", "run"]):
        reply = "Try 3–4 days of strength training (push/pull/legs or full-body) + 8,000–10,000 daily steps for sustainable fitness."
    elif any(k in low for k in ["water", "hydration", "drink"]):
        liters = round(latest.weight_kg * 0.035, 1) if latest else 2.5
        reply = f"Aim for ~{liters} L of water per day (more on heavy workout days)."
    else:
        reply = (
            "I'm currently running in offline smart mode. Add a `GROQ_API_KEY` or `GEMINI_API_KEY` to your `.env` "
            "for full conversational AI! In the meantime, ask me about: diet/calories, workouts, or hydration."
        )

    return schemas.AssistantResponse(reply=reply, context_used=ctx)