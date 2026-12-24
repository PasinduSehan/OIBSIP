from datetime import datetime
from typing import List
from pydantic import BaseModel, EmailStr, Field, ConfigDict


class UserRegister(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=100)
    age: int | None = Field(default=None, ge=10, le=120)
    gender: str | None = Field(default=None, pattern="^(male|female|other)$")
    activity_level: str = Field(default="moderate", pattern="^(sedentary|light|moderate|active|very_active)$")
    target_weight_kg: float | None = Field(default=None, gt=20, le=400)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserProfileUpdate(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=100)
    age: int | None = Field(default=None, ge=10, le=120)
    gender: str | None = Field(default=None, pattern="^(male|female|other)$")
    activity_level: str | None = Field(default=None, pattern="^(sedentary|light|moderate|active|very_active)$")
    target_weight_kg: float | None = Field(default=None, gt=20, le=400)


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    role: str
    full_name: str
    email: str
    age: int | None
    gender: str | None
    activity_level: str | None
    target_weight_kg: float | None
    created_at: datetime


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class BMICreate(BaseModel):
    weight_kg: float = Field(..., gt=10, le=500, examples=[70.5])
    height_m: float = Field(..., gt=0.5, le=2.8, examples=[1.75])
    notes: str | None = Field(default=None, max_length=300)


class ActionPlan(BaseModel):
    goal: str
    daily_calorie_guidance: str
    estimated_weeks: int
    hydration_liters: float
    diet_tips: List[str]
    workout_tips: List[str]
    warning: str | None


class BMIRecordResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    weight_kg: float
    height_m: float
    bmi: float
    category: str
    color: str
    advice: str
    bmr: float | None
    tdee: float | None
    healthy_range_kg: dict
    action_plan: ActionPlan
    notes: str | None
    recorded_at: datetime


class AnalyticsSummary(BaseModel):
    total_records: int
    latest_bmi: float | None
    latest_category: str | None
    average_bmi: float | None
    min_bmi: float | None
    max_bmi: float | None
    latest_weight_kg: float | None
    target_weight_kg: float | None
    weight_to_target_kg: float | None
    trend: str  # improving / stable / increasing / insufficient_data


class NotificationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    message: str
    type: str
    is_read: bool
    created_at: datetime


class HealthLogCreate(BaseModel):
    water_liters: float = Field(default=0.0, ge=0, le=20)
    calories_kcal: int = Field(default=0, ge=0, le=15000)
    workout_minutes: int = Field(default=0, ge=0, le=600)
    steps: int = Field(default=0, ge=0, le=100000)


class HealthLogOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    water_liters: float
    calories_kcal: int
    workout_minutes: int
    steps: int
    logged_at: datetime


class AssistantRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=500)


class AssistantResponse(BaseModel):
    reply: str
    context_used: dict