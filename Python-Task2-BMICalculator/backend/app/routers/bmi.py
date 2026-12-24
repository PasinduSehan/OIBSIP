from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..database import get_db
from .. import models, schemas, services, health_engine, security

router = APIRouter(prefix="/api/bmi", tags=["BMI Records"])


def _build_response(record: models.BMIRecord) -> schemas.BMIRecordResponse:
    meta = services.classify_bmi(record.bmi)
    healthy_range = health_engine.get_healthy_weight_range(record.height_m)
    action_plan = health_engine.get_action_plan(
        record.category, record.weight_kg, record.height_m, record.tdee
    )
    return schemas.BMIRecordResponse(
        id=record.id,
        weight_kg=record.weight_kg,
        height_m=record.height_m,
        bmi=record.bmi,
        category=record.category,
        color=meta["color"],
        advice=meta["advice"],
        bmr=record.bmr,
        tdee=record.tdee,
        healthy_range_kg=healthy_range,
        action_plan=action_plan,
        notes=record.notes,
        recorded_at=record.recorded_at,
    )


@router.post("", response_model=schemas.BMIRecordResponse, status_code=status.HTTP_201_CREATED)
def create_bmi_record(
    payload: schemas.BMICreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(security.get_current_user)
):
    bmi_val = services.calculate_bmi(payload.weight_kg, payload.height_m)
    classification = services.classify_bmi(bmi_val)
    bmr = health_engine.calculate_bmr(payload.weight_kg, payload.height_m, current_user.age, current_user.gender)
    tdee = health_engine.calculate_tdee(bmr, current_user.activity_level)

    record = models.BMIRecord(
        user_id=current_user.id,
        weight_kg=payload.weight_kg,
        height_m=payload.height_m,
        bmi=bmi_val,
        category=classification["category"],
        bmr=bmr,
        tdee=tdee,
        notes=payload.notes,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    notif_type = "success" if classification["category"] == "Normal" else "warning"
    db.add(models.Notification(
        user_id=current_user.id,
        title=f"New BMI Logged: {bmi_val} ({classification['category']})",
        message=classification["advice"],
        type=notif_type,
    ))
    db.commit()
    return _build_response(record)


@router.get("/history", response_model=List[schemas.BMIRecordResponse])
def get_my_history(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(security.get_current_user)
):
    records = (
        db.query(models.BMIRecord)
        .filter(models.BMIRecord.user_id == current_user.id)
        .order_by(models.BMIRecord.recorded_at.asc())
        .all()
    )
    return [_build_response(r) for r in records]


@router.delete("/{record_id}", status_code=status.HTTP_200_OK)
def delete_my_record(
    record_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(security.get_current_user)
):
    record = (
        db.query(models.BMIRecord)
        .filter(models.BMIRecord.id == record_id, models.BMIRecord.user_id == current_user.id)
        .first()
    )
    if not record:
        raise HTTPException(status_code=404, detail="BMI record not found.")
    db.delete(record)
    db.commit()
    return {"message": f"Record {record_id} deleted successfully."}