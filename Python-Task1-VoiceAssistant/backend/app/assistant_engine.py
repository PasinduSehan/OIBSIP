import ast
import datetime
import operator
import os
import re
from typing import List, Optional, Tuple
import httpx

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_MODELS = [
    "openai/gpt-oss-20b",
    "qwen/qwen3.8-27b",
    "openai/gpt-oss-120b",
]

# Sri Lanka Standard Time (UTC+5:30)
SL_TZ = datetime.timezone(datetime.timedelta(hours=5, minutes=30))

SAFE_OPS = {
    ast.Add: operator.add,
    ast.Sub: operator.sub,
    ast.Mult: operator.mul,
    ast.Div: operator.truediv,
    ast.Pow: operator.pow,
    ast.Mod: operator.mod,
}


def _safe_eval(expr: str) -> Optional[float]:
    def _eval(node):
        if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)):
            return node.value
        if isinstance(node, ast.BinOp) and type(node.op) in SAFE_OPS:
            return SAFE_OPS[type(node.op)](_eval(node.left), _eval(node.right))
        raise ValueError("Unsupported expression")

    try:
        tree = ast.parse(expr, mode="eval")
        return round(_eval(tree.body), 4)
    except Exception:
        return None


async def _get_weather(city: str) -> str:
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            geo = await client.get(
                "https://geocoding-api.open-meteo.com/v1/search",
                params={"name": city, "count": 1},
            )
            results = geo.json().get("results") or []
            if not results:
                return f"I couldn't find weather data for {city}."
            lat = results[0]["latitude"]
            lon = results[0]["longitude"]
            name = results[0]["name"]

            w = await client.get(
                "https://api.open-meteo.com/v1/forecast",
                params={
                    "latitude": lat,
                    "longitude": lon,
                    "current": "temperature_2m,relative_humidity_2m,wind_speed_10m",
                },
            )
            cur = w.json().get("current", {})
            return (
                f"In {name}, it's currently {cur.get('temperature_2m')}°C "
                f"with {cur.get('relative_humidity_2m')}% humidity and wind at "
                f"{cur.get('wind_speed_10m')} km/h."
            )
    except Exception:
        return "I couldn't reach the weather service right now."


async def _get_usd_lkr_rate() -> Optional[str]:
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            res = await client.get("https://open.er-api.com/v6/latest/USD")
            if res.status_code == 200:
                rates = res.json().get("rates", {})
                lkr = rates.get("LKR")
                if lkr:
                    return f"1 USD is currently approximately {lkr:.2f} LKR (Sri Lankan Rupees)."
    except Exception:
        pass
    return None


async def _get_wikipedia_summary(topic: str) -> Optional[str]:
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            url = f"https://en.wikipedia.org/api/rest_v1/page/summary/{topic.replace(' ', '_')}"
            res = await client.get(
                url,
                headers={"User-Agent": "AuraVoiceAI/1.0 (https://github.com/PasinduSehan/OIBSIP)"},
            )
            if res.status_code == 200:
                extract = res.json().get("extract", "")
                if extract:
                    return extract[:280].rsplit(" ", 1)[0] + "..."
    except Exception:
        pass
    return None


async def _call_groq(user_text: str, history: List[dict]) -> Optional[str]:
    if not GROQ_API_KEY:
        return None

    now_sl = datetime.datetime.now(SL_TZ).strftime("%A, %B %d, %Y %I:%M %p")
    messages = [
        {
            "role": "system",
            "content": (
                f"You are AuraVoice, a helpful, concise voice assistant. "
                f"Current local time (Asia/Colombo): {now_sl}. "
                "Respond in clear, natural plain text without Markdown tables, asterisks, or heavy formatting "
                "so replies look clean and sound natural when spoken aloud. "
                "Keep replies concise (2-4 sentences unless the user asks for examples or a list). "
                "If you are unsure about live prices, exchange rates, or very recent events, "
                "say so clearly instead of guessing."
            ),
        }
    ]
    for msg in history[-6:]:
        role = "assistant" if msg.get("role") == "bot" else "user"
        text = (msg.get("text") or "").strip()
        if text:
            messages.append({"role": role, "content": text})
    messages.append({"role": "user", "content": user_text})

    async with httpx.AsyncClient(timeout=18.0) as client:
        for model in GROQ_MODELS:
            try:
                res = await client.post(
                    "https://api.groq.com/openai/v1/chat/completions",
                    headers={"Authorization": f"Bearer {GROQ_API_KEY}"},
                    json={
                        "model": model,
                        "messages": messages,
                        "temperature": 0.4,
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
    return None


async def process_command(
    text: str,
    city: str = "Colombo",
    history: Optional[List[dict]] = None,
) -> Tuple[str, str, Optional[str]]:
    clean = text.strip()
    low = clean.lower()
    hist = history or []

    # 1. Time (Sri Lanka Time)
    if re.search(r"\b(what time|what's the time|current time\?|tell me the time|time now|time is it)\b", low) or low in ("time", "what time"):
        now = datetime.datetime.now(SL_TZ).strftime("%I:%M %p")
        return f"The current time is {now} (Sri Lanka Time).", "time", None

    # 2. Date / Day
    if re.search(r"\b(what date|what's the date|today's date|what day is it|what day is today)\b", low) or low in ("date", "today", "day"):
        today = datetime.datetime.now(SL_TZ).strftime("%A, %B %d, %Y")
        return f"Today is {today}.", "date", None

    # 3. Live USD to LKR Exchange Rate
    if ("dollar" in low or "usd" in low) and ("rupee" in low or "lkr" in low or "rate" in low or "price" in low):
        rate_msg = await _get_usd_lkr_rate()
        if rate_msg:
            return rate_msg, "currency", None

    # 4. Weather
    if "weather" in low or "temperature" in low:
        match = re.search(r"(?:in|at|for)\s+([a-zA-Z\s]+)", clean)
        target_city = match.group(1).strip() if match else (city or "Colombo")
        reply = await _get_weather(target_city)
        return reply, "weather", None

    # 5. Explicit Wikipedia request only
    if low.startswith("wikipedia ") or low.startswith("search wikipedia for "):
        topic = re.sub(r"^(search wikipedia for|wikipedia)\s+", "", low).strip(" ?")
        if topic:
            summary = await _get_wikipedia_summary(topic)
            if summary:
                return summary, "wiki", f"https://en.wikipedia.org/wiki/{topic.replace(' ', '_')}"

    # 6. Calculator
    if low.startswith("calculate ") or re.fullmatch(r"[\d\s+\-*/().%]+", clean):
        expr = re.sub(r"^calculate\s+", "", low).strip()
        val = _safe_eval(expr)
        if val is not None:
            return f"The result of {expr} is {val}.", "calc", None

    # 7. Web Search
    if low.startswith("search ") or low.startswith("google "):
        query = re.sub(r"^(search for|search|google)\s+", "", low).strip()
        url = f"https://www.google.com/search?q={query.replace(' ', '+')}"
        return f"Here is a web search for {query}.", "search", url

    # 8. Conversational AI (Groq with history context)
    ai_reply = await _call_groq(clean, hist)
    if ai_reply:
        return ai_reply, "ai", None

    return (
        f"I heard you say: '{clean}'. Try asking about the time, date, weather, or USD to LKR rate.",
        "fallback",
        None,
    )