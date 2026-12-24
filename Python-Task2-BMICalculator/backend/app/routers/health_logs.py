from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from ..database import get_db
from .. import models, schemas, security

router = APIRouter(prefix="/api/logs", tags=["Health Monitoring"])


@router.post("", response_model=schemas.HealthLogOut, status_code=status.HTTP_201_CREATED)
def create_health_log(
    payload: schemas.HealthLogCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(security.get_current_user),
):
    log = models.HealthLog(
        user_id=current_user.id,
        water_liters=payload.water_liters,
        calories_kcal=payload.calories_kcal,
        workout_minutes=payload.workout_minutes,
        steps=payload.steps,
    )
    db.add(log)
    db.commit()
    db.refresh(log)
    return log


@router.get("", response_model=List[schemas.HealthLogOut])
def list_health_logs(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(security.get_current_user),
):
    return (
        db.query(models.HealthLog)
        .filter(models.HealthLog.user_id == current_user.id)
        .order_by(models.HealthLog.logged_at.desc())
        .limit(30)
        .all()
    )