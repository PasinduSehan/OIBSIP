from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routers import auth, bmi, analytics, export, notifications, health_logs, assistant, admin

app = FastAPI(
    title="Smart BMI & Personal Health Tracker API",
    description="Production-grade multi-user BMI, BMR/TDEE, action-plan, analytics, and report export API (OIBSIP Python Task 2 - Advanced).",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(bmi.router)
app.include_router(analytics.router)
app.include_router(export.router)
app.include_router(notifications.router)
app.include_router(health_logs.router)
app.include_router(assistant.router)
app.include_router(admin.router)


@app.get("/api/health", tags=["Health"])
def health_check():
    return {"status": "ok", "version": "2.0.0", "service": "bmi-tracker-backend"}