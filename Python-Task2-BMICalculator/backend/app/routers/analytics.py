from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..database import get_db
from .. import models, schemas, security

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])


@router.get("/summary", response_model=schemas.AnalyticsSummary)
def get_summary(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(security.get_current_user)
):
    records = (
        db.query(models.BMIRecord)
        .filter(models.BMIRecord.user_id == current_user.id)
        .order_by(models.BMIRecord.recorded_at.asc())
        .all()
    )
    if not records:
        return schemas.AnalyticsSummary(
            total_records=0,
            latest_bmi=None,
            latest_category=None,
            average_bmi=None,
            min_bmi=None,
            max_bmi=None,
            latest_weight_kg=None,
            target_weight_kg=current_user.target_weight_kg,
            weight_to_target_kg=None,
            trend="insufficient_data",
        )

    bmis = [r.bmi for r in records]
    latest = records[-1]
    trend = "insufficient_data"
    if len(records) >= 2:
        diff = latest.bmi - records[0].bmi
        if abs(diff) < 0.2:
            trend = "stable"
        elif diff < 0:
            trend = "decreasing"
        else:
            trend = "increasing"

    weight_to_target = (
        round(latest.weight_kg - current_user.target_weight_kg, 2)
        if current_user.target_weight_kg is not None
        else None
    )

    return schemas.AnalyticsSummary(
        total_records=len(records),
        latest_bmi=latest.bmi,
        latest_category=latest.category,
        average_bmi=round(sum(bmis) / len(bmis), 2),
        min_bmi=min(bmis),
        max_bmi=max(bmis),
        latest_weight_kg=latest.weight_kg,
        target_weight_kg=current_user.target_weight_kg,
        weight_to_target_kg=weight_to_target,
        trend=trend,
    )