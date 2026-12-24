import os
os.environ["DATABASE_URL"] = "sqlite:///./test_bmi.db"

from fastapi.testclient import TestClient
from app.database import Base, engine, SessionLocal
from app import models
from app.main import app

Base.metadata.drop_all(bind=engine)
Base.metadata.create_all(bind=engine)

client = TestClient(app)


def test_health_check():
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_full_auth_bmi_analytics_export_flow():
    # 1. Register user
    reg = client.post("/api/auth/register", json={
        "full_name": "Pasindu Test",
        "email": "pasindu@test.com",
        "password": "Password123",
        "age": 24,
        "gender": "male",
        "activity_level": "moderate",
        "target_weight_kg": 68.0
    })
    assert reg.status_code == 201
    token = reg.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 2. Create BMI record
    bmi_res = client.post(
        "/api/bmi",
        json={"weight_kg": 74.0, "height_m": 1.75, "notes": "Morning check"},
        headers=headers,
    )
    assert bmi_res.status_code == 201
    data = bmi_res.json()
    assert data["bmi"] == 24.16
    assert data["category"] == "Normal"
    assert "action_plan" in data

    # 3. Auto-created notification check
    notifs = client.get("/api/notifications", headers=headers)
    assert notifs.status_code == 200
    assert len(notifs.json()) >= 1
    assert notifs.json()[0]["is_read"] is False

    mark_all = client.post("/api/notifications/mark-all-read", headers=headers)
    assert mark_all.status_code == 200

    # 4. Daily Health Monitoring Log
    log_res = client.post(
        "/api/logs",
        json={"water_liters": 2.5, "calories_kcal": 2100, "workout_minutes": 45, "steps": 8500},
        headers=headers,
    )
    assert log_res.status_code == 201
    logs_list = client.get("/api/logs", headers=headers)
    assert logs_list.status_code == 200
    assert len(logs_list.json()) == 1

    # 5. AI Health Assistant
    chat_res = client.post(
        "/api/assistant/chat",
        json={"message": "What diet should I follow?"},
        headers=headers,
    )
    assert chat_res.status_code == 200
    assert "reply" in chat_res.json()

    # 6. Analytics summary
    summary = client.get("/api/analytics/summary", headers=headers)
    assert summary.status_code == 200
    assert summary.json()["total_records"] == 1
    assert summary.json()["weight_to_target_kg"] == 6.0

    # 7. Export CSV & PDF
    csv_res = client.get("/api/export/csv", headers=headers)
    assert csv_res.status_code == 200
    assert "text/csv" in csv_res.headers["content-type"]

    pdf_res = client.get("/api/export/pdf", headers=headers)
    assert pdf_res.status_code == 200
    assert "application/pdf" in pdf_res.headers["content-type"]

    # 8. Admin RBAC: normal user should be forbidden (403)
    forbidden = client.get("/api/admin/stats", headers=headers)
    assert forbidden.status_code == 403

    # Promote user to admin in test DB and verify access
    db = SessionLocal()
    u = db.query(models.User).filter(models.User.email == "pasindu@test.com").first()
    u.role = "admin"
    db.commit()
    db.close()

    admin_stats = client.get("/api/admin/stats", headers=headers)
    assert admin_stats.status_code == 200
    assert admin_stats.json()["total_users"] == 1
    assert admin_stats.json()["total_records"] == 1