from pydantic import BaseModel, Field
from typing import List, Optional


class PasswordRequest(BaseModel):
    length: int = Field(default=16, ge=6, le=128)
    uppercase: bool = True
    lowercase: bool = True
    numbers: bool = True
    symbols: bool = True
    exclude_ambiguous: bool = False
    count: int = Field(default=1, ge=1, le=20)


class PassphraseRequest(BaseModel):
    words: int = Field(default=4, ge=3, le=10)
    separator: str = Field(default="-", max_length=2)
    capitalize: bool = True
    include_number: bool = True


class AnalyzeRequest(BaseModel):
    password: str = Field(..., min_length=1, max_length=256)


class StrengthReport(BaseModel):
    score: int  # 0 to 100
    label: str
    entropy_bits: float
    crack_time_display: str
    has_upper: bool
    has_lower: bool
    has_digit: bool
    has_symbol: bool
    length: int
    suggestions: List[str]


class PasswordResult(BaseModel):
    value: str
    analysis: StrengthReport


class GenerateResponse(BaseModel):
    results: List[PasswordResult]