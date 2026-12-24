from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from ..database import get_db
from .. import models, security, export_service

router = APIRouter(prefix="/api/export", tags=["Export"])


@router.get("/csv")
def export_csv(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(security.get_current_user)
):
    records = (
        db.query(models.BMIRecord)
        .filter(models.BMIRecord.user_id == current_user.id)
        .order_by(models.BMIRecord.recorded_at.desc())
        .all()
    )
    csv_io = export_service.generate_csv(records)
    return StreamingResponse(
        iter([csv_io.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=bmi_history.csv"}
    )


@router.get("/pdf")
def export_pdf(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(security.get_current_user)
):
    records = (
        db.query(models.BMIRecord)
        .filter(models.BMIRecord.user_id == current_user.id)
        .order_by(models.BMIRecord.recorded_at.desc())
        .all()
    )
    pdf_io = export_service.generate_pdf(current_user, records)
    return StreamingResponse(
        pdf_io,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=bmi_health_report.pdf"}
    )