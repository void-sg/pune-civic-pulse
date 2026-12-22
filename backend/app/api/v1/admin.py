from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.core.database import get_db
from app.core.security import get_password_hash
from app.models.user import User, UserRole
from app.models.issue import Issue, IssueStatus
from app.models.ward import Ward
from app.models.department import Department
from app.schemas.user import InviteCreate, UserOut
from app.api.v1.deps import require_roles
from app.services.sla_engine import is_sla_breached

router = APIRouter(prefix="/admin", tags=["Super Admin & Analytics"])

@router.post("/invite", response_model=UserOut)
def invite_staff_member(
    invite_in: InviteCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles([UserRole.SUPER_ADMIN, UserRole.DEPARTMENT_ADMIN])),
):
    """
    Allows Super Admin or Department Admin to provision new Field Workers or Department Staff.
    """
    existing = db.query(User).filter(User.email == invite_in.email.lower()).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A staff user with this email already exists.",
        )

    # Temporary initial password (can be changed on first login)
    default_pw = "PuneStaff@2026!"
    new_staff = User(
        full_name=invite_in.full_name,
        email=invite_in.email.lower(),
        password_hash=get_password_hash(default_pw),
        role=invite_in.role,
        department_id=invite_in.department_id,
        current_ward_id=invite_in.current_ward_id,
        national_id_verified=True,
    )
    db.add(new_staff)
    db.commit()
    db.refresh(new_staff)

    return new_staff

@router.get("/stats")
def get_governance_scorecard(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles([UserRole.SUPER_ADMIN, UserRole.DEPARTMENT_ADMIN])),
):
    """
    City-wide Pune governance scorecard:
    Calculates SLA resolution compliance, department load, and ward rankings.
    """
    total_issues = db.query(Issue).count()
    resolved_issues = db.query(Issue).filter(Issue.status == IssueStatus.RESOLVED).count()
    in_progress = db.query(Issue).filter(Issue.status.in_([IssueStatus.IN_PROGRESS, IssueStatus.ASSIGNED])).count()
    pending = db.query(Issue).filter(Issue.status == IssueStatus.SUBMITTED).count()
    escalated = db.query(Issue).filter(Issue.status == IssueStatus.ESCALATED).count()

    # Active SLA breach calculation
    open_issues = db.query(Issue).filter(
        Issue.status.notin_([IssueStatus.RESOLVED, IssueStatus.REJECTED])
    ).all()
    breached_count = sum(1 for i in open_issues if is_sla_breached(i.sla_deadline))

    sla_compliance_rate = 100.0
    if total_issues > 0:
        sla_compliance_rate = round(max(0.0, 100.0 - (breached_count / total_issues * 100.0)), 1)

    # Ward breakdown
    wards = db.query(Ward).all()
    ward_stats = []
    for w in wards:
        w_total = db.query(Issue).filter(Issue.ward_id == w.ward_id).count()
        w_resolved = db.query(Issue).filter(Issue.ward_id == w.ward_id, Issue.status == IssueStatus.RESOLVED).count()
        ward_stats.append({
            "ward_id": str(w.ward_id),
            "ward_name": w.ward_name,
            "ward_number": w.ward_number,
            "total_issues": w_total,
            "resolved_issues": w_resolved,
            "resolution_rate": round((w_resolved / w_total * 100.0) if w_total > 0 else 100.0, 1),
        })

    # Department breakdown
    depts = db.query(Department).all()
    dept_stats = []
    for d in depts:
        d_total = db.query(Issue).filter(Issue.department_id == d.department_id).count()
        d_resolved = db.query(Issue).filter(Issue.department_id == d.department_id, Issue.status == IssueStatus.RESOLVED).count()
        dept_stats.append({
            "department_id": str(d.department_id),
            "name": d.name,
            "code": d.code,
            "sla_hours_default": d.sla_hours_default,
            "total_issues": d_total,
            "resolved_issues": d_resolved,
        })

    return {
        "city": "Pune Municipal Corporation (PMC)",
        "summary": {
            "total_reports": total_issues,
            "resolved_count": resolved_issues,
            "in_progress_count": in_progress,
            "submitted_pending_count": pending,
            "escalated_count": escalated,
            "sla_breached_count": breached_count,
            "sla_compliance_rate": f"{sla_compliance_rate}%",
        },
        "wards": sorted(ward_stats, key=lambda x: x["resolution_rate"], reverse=True),
        "departments": dept_stats,
    }
