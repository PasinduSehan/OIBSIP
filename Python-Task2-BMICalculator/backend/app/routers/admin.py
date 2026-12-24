from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from ..database import get_db
from .. import models, security

router = APIRouter(prefix="/api/admin", tags=["Admin Panel"])


@router.get("/stats")
def platform_stats(
    db: Session = Depends(get_db),
    _: models.User = Depends(security.require_admin),
):
    total_users = db.query(func.count(models.User.id)).scalar()
    total_records = db.query(func.count(models.BMIRecord.id)).scalar()
    category_counts = dict(
        db.query(models.BMIRecord.category, func.count(models.BMIRecord.id))
        .group_by(models.BMIRecord.category)
        .all()
    )
    return {
        "total_users": total_users,
        "total_records": total_records,
        "category_distribution": category_counts,
    }


@router.get("/users")
def list_all_users(
    db: Session = Depends(get_db),
    _: models.User = Depends(security.require_admin),
):
    users = db.query(models.User).order_by(models.User.created_at.desc()).all()
    return [
        {
            "id": u.id,
            "full_name": u.full_name,
            "email": u.email,
            "role": u.role,
            "records_count": len(u.records),
            "created_at": u.created_at,
        }
        for u in users
    ]


@router.delete("/users/{user_id}")
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    admin_user: models.User = Depends(security.require_admin),
):
    if user_id == admin_user.id:
        raise HTTPException(status_code=400, detail="Admin cannot delete themselves.")
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
    db.delete(user)
    db.commit()
    return {"message": f"User {user_id} deleted."}