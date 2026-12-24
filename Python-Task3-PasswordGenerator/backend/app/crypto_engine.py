import math
import secrets
import string
from typing import List
from .schemas import PasswordRequest, PassphraseRequest, StrengthReport

AMBIGUOUS = set("0O1lI|`'\"")

WORDLIST = [
    "anchor", "aurora", "beacon", "cipher", "cobalt", "cosmos", "crimson", "crystal",
    "dagger", "delta", "ember", "falcon", "fjord", "forest", "galaxy", "glacier",
    "harbor", "horizon", "ivory", "jungle", "karma", "knight", "lagoon", "lantern",
    "matrix", "meadow", "meteor", "mirage", "nebula", "nomad", "obsidian", "onyx",
    "oracle", "orbit", "panther", "phoenix", "pixel", "planet", "prism", "pulse",
    "quantum", "quartz", "raven", "ripple", "rocket", "safari", "sapphire", "shadow",
    "shield", "signal", "silver", "solstice", "spark", "spectra", "summit", "tensor",
    "thunder", "timber", "titan", "tundra", "utopia", "vector", "velvet", "vertex",
    "vortex", "voyager", "whisper", "zenith", "zephyr", "zodiac",
]


def _humanize_seconds(seconds: float) -> str:
    if seconds < 1:
        return "Instant"
    if seconds < 60:
        return f"{int(seconds)} seconds"
    minutes = seconds / 60
    if minutes < 60:
        return f"{int(minutes)} minutes"
    hours = minutes / 60
    if hours < 24:
        return f"{int(hours)} hours"
    days = hours / 24
    if days < 365:
        return f"{int(days)} days"
    years = days / 365
    if years < 1_000:
        return f"{int(years):,} years"
    if years < 1_000_000:
        return f"{years / 1_000:.1f}K years"
    if years < 1_000_000_000:
        return f"{years / 1_000_000:.1f}M years"
    if years < 1_000_000_000_000:
        return f"{years / 1_000_000_000:.1f}B years"
    return "Centuries+"


def analyze_password(password: str) -> StrengthReport:
    length = len(password)
    has_upper = any(c in string.ascii_uppercase for c in password)
    has_lower = any(c in string.ascii_lowercase for c in password)
    has_digit = any(c in string.digits for c in password)
    has_symbol = any(c in string.punctuation for c in password)

    pool = 0
    if has_upper:
        pool += 26
    if has_lower:
        pool += 26
    if has_digit:
        pool += 10
    if has_symbol:
        pool += 32

    entropy = round(length * math.log2(pool), 2) if pool > 0 else 0.0
    # Estimate against fast offline GPU cracking (~10^10 guesses/sec)
    guesses_per_sec = 1e10
    avg_guesses = (2 ** entropy) / 2 if entropy < 100 else 2 ** 99
    crack_seconds = avg_guesses / guesses_per_sec

    suggestions: List[str] = []
    if length < 12:
        suggestions.append("Increase length to at least 12–16 characters.")
    if not has_upper:
        suggestions.append("Add uppercase letters (A-Z).")
    if not has_lower:
        suggestions.append("Add lowercase letters (a-z).")
    if not has_digit:
        suggestions.append("Include numbers (0-9).")
    if not has_symbol:
        suggestions.append("Include special symbols (!@#$%).")

    if entropy < 36:
        label, score = "Weak", min(30, int(entropy))
    elif entropy < 56:
        label, score = "Moderate", min(55, int(entropy))
    elif entropy < 78:
        label, score = "Strong", min(82, int(entropy))
    else:
        label, score = "Uncrackable", min(100, int(entropy))

    return StrengthReport(
        score=score,
        label=label,
        entropy_bits=entropy,
        crack_time_display=_humanize_seconds(crack_seconds),
        has_upper=has_upper,
        has_lower=has_lower,
        has_digit=has_digit,
        has_symbol=has_symbol,
        length=length,
        suggestions=suggestions,
    )


def generate_password(req: PasswordRequest) -> str:
    pools: List[str] = []
    required_chars: List[str] = []

    def _clean(chars: str) -> str:
        return "".join(c for c in chars if not (req.exclude_ambiguous and c in AMBIGUOUS))

    if req.uppercase:
        p = _clean(string.ascii_uppercase)
        if p:
            pools.append(p)
            required_chars.append(secrets.choice(p))
    if req.lowercase:
        p = _clean(string.ascii_lowercase)
        if p:
            pools.append(p)
            required_chars.append(secrets.choice(p))
    if req.numbers:
        p = _clean(string.digits)
        if p:
            pools.append(p)
            required_chars.append(secrets.choice(p))
    if req.symbols:
        p = _clean("!@#$%^&*()-_=+[]{}<>?/~")
        if p:
            pools.append(p)
            required_chars.append(secrets.choice(p))

    if not pools:
        fallback = _clean(string.ascii_lowercase + string.digits)
        pools = [fallback]
        required_chars = [secrets.choice(fallback)]

    all_chars = "".join(pools)
    remaining = max(0, req.length - len(required_chars))
    chars = required_chars + [secrets.choice(all_chars) for _ in range(remaining)]

    # Cryptographically secure shuffle (Fisher-Yates with secrets)
    for i in range(len(chars) - 1, 0, -1):
        j = secrets.randbelow(i + 1)
        chars[i], chars[j] = chars[j], chars[i]

    return "".join(chars[: req.length])


def generate_passphrase(req: PassphraseRequest) -> str:
    words = [secrets.choice(WORDLIST) for _ in range(req.words)]
    if req.capitalize:
        words = [w.capitalize() for w in words]
    phrase = req.separator.join(words)
    if req.include_number:
        phrase = f"{phrase}{req.separator}{secrets.randbelow(90) + 10}"
    return phrase
