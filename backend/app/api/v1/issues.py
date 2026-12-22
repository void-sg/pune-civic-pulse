from typing import List, Optional
from uuid import UUID
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload
from geoalchemy2.functions import ST_SetSRID, ST_Point
from app.core.database import get_db
from app.models.issue import Issue, IssueMedia, IssueStatus, IssuePriority
from app.models.timeline import IssueTimeline
from app.models.department import Department
from app.models.user import User, UserRole
from app.schemas.issue import (
    IssueCreate,
    IssueOut,
    IssueStatusUpdate,
    IssueResolve,
    IssueDispute,
)
from app.api.v1.deps import get_current_user, require_roles
from app.services.spatial_routing import find_ward_for_coordinates, verify_resolution_proximity
from app.services.sla_engine import calculate_sla_deadline, is_sla_breached
from app.services.deduplication import find_spatial_duplicates

router = APIRouter(prefix="/issues", tags=["Civic Issues"])

def enrich_issue_out(issue: Issue) -> dict:
    """Helper to convert Issue model to dictionary with joined human-readable labels"""
    data = {
        "issue_id": issue.issue_id,
        "reporter_id": issue.reporter_id,
        "department_id": issue.department_id,
        "ward_id": issue.ward_id,
        "title": issue.title,
        "description": issue.description,
        "status": issue.status,
        "priority": issue.priority,
        "latitude": issue.latitude,
        "longitude": issue.longitude,
        "address_text": issue.address_text,
        "upvotes_count": issue.upvotes_count,
        "is_duplicate_of": issue.is_duplicate_of,
        "assigned_worker_id": issue.assigned_worker_id,
        "sla_deadline": issue.sla_deadline,
        "created_at": issue.created_at,
        "resolved_at": issue.resolved_at,
        "ward_name": issue.ward.ward_name if issue.ward else "Unassigned Ward",
        "department_name": issue.department.name if issue.department else "General Services",
        "reporter_name": issue.reporter.full_name if issue.reporter else "Anonymous Citizen",
        "is_sla_breached": is_sla_breached(issue.sla_deadline) if issue.status not in [IssueStatus.RESOLVED, IssueStatus.REJECTED] else False,
        "media": [
            {
                "media_id": m.media_id,
                "media_url": m.media_url,
                "media_type": m.media_type,
                "is_resolution_proof": m.is_resolution_proof,
                "uploaded_latitude": m.uploaded_latitude,
                "uploaded_longitude": m.uploaded_longitude,
                "uploaded_at": m.uploaded_at,
            }
            for m in (issue.media or [])
        ],
        "timeline": [
            {
                "timeline_id": t.timeline_id,
                "actor_id": t.actor_id,
                "previous_status": t.previous_status,
                "new_status": t.new_status,
                "comment": t.comment,
                "created_at": t.created_at,
            }
            for t in (issue.timeline or [])
        ],
    }
    return data

@router.post("/", response_model=IssueOut)
def create_issue(
    issue_in: IssueCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # 1. Automatic PostGIS Ward boundary lookup
    ward = find_ward_for_coordinates(db, issue_in.latitude, issue_in.longitude)
    ward_id = ward.ward_id if ward else None

    # 2. Department & SLA calculation
    department = None
    if issue_in.department_id:
        department = db.query(Department).filter(Department.department_id == issue_in.department_id).first()
    
    sla_deadline = calculate_sla_deadline(department, issue_in.priority) if department else None

    # 3. Spatial duplicate check (35 meter radius)
    duplicates = find_spatial_duplicates(
        db,
        department_id=issue_in.department_id,
        latitude=issue_in.latitude,
        longitude=issue_in.longitude,
        radius_meters=35.0,
    )
    duplicate_of_id = duplicates[0].issue_id if duplicates else None

    # 4. Construct PostGIS Point geometry (SRID 4326)
    point_geom = ST_SetSRID(ST_Point(issue_in.longitude, issue_in.latitude), 4326)

    new_issue = Issue(
        reporter_id=current_user.user_id,
        department_id=issue_in.department_id,
        ward_id=ward_id,
        title=issue_in.title,
        description=issue_in.description,
        status=IssueStatus.SUBMITTED,
        priority=issue_in.priority,
        location=point_geom,
        latitude=issue_in.latitude,
        longitude=issue_in.longitude,
        address_text=issue_in.address_text,
        is_duplicate_of=duplicate_of_id,
        sla_deadline=sla_deadline,
    )
    db.add(new_issue)
    db.commit()
    db.refresh(new_issue)

    # 5. Attach Media
    if issue_in.media_urls:
        for url in issue_in.media_urls:
            media_item = IssueMedia(
                issue_id=new_issue.issue_id,
                media_url=url,
                is_resolution_proof=False,
                uploaded_latitude=issue_in.latitude,
                uploaded_longitude=issue_in.longitude,
            )
            db.add(media_item)

    # 6. Audit Trail entry
    initial_comment = "Ticket registered by citizen."
    if duplicate_of_id:
        initial_comment += f" Auto-flagged as potential duplicate of #{str(duplicate_of_id)[:8]} within 35 meters."
    
    timeline_entry = IssueTimeline(
        issue_id=new_issue.issue_id,
        actor_id=current_user.user_id,
        previous_status=None,
        new_status=IssueStatus.SUBMITTED,
        comment=initial_comment,
    )
    db.add(timeline_entry)
    db.commit()
    db.refresh(new_issue)

    return enrich_issue_out(new_issue)

@router.get("/", response_model=List[IssueOut])
def list_issues(
    db: Session = Depends(get_db),
    ward_id: Optional[UUID] = Query(None),
    department_id: Optional[UUID] = Query(None),
    status: Optional[IssueStatus] = Query(None),
    priority: Optional[IssuePriority] = Query(None),
    search: Optional[str] = Query(None),
    limit: int = Query(50, le=100),
    offset: int = Query(0, ge=0),
):
    query = db.query(Issue).options(
        joinedload(Issue.ward),
        joinedload(Issue.department),
        joinedload(Issue.reporter),
        joinedload(Issue.media),
        joinedload(Issue.timeline),
    )

    if ward_id:
        query = query.filter(Issue.ward_id == ward_id)
    if department_id:
        query = query.filter(Issue.department_id == department_id)
    if status:
        query = query.filter(Issue.status == status)
    if priority:
        query = query.filter(Issue.priority == priority)
    if search:
        query = query.filter(Issue.title.ilike(f"%{search}%") | Issue.description.ilike(f"%{search}%"))

    issues = query.order_by(Issue.created_at.desc()).offset(offset).limit(limit).all()
    return [enrich_issue_out(i) for i in issues]

@router.get("/{issue_id}", response_model=IssueOut)
def get_issue(issue_id: UUID, db: Session = Depends(get_db)):
    issue = db.query(Issue).options(
        joinedload(Issue.ward),
        joinedload(Issue.department),
        joinedload(Issue.reporter),
        joinedload(Issue.media),
        joinedload(Issue.timeline),
    ).filter(Issue.issue_id == issue_id).first()

    if not issue:
        raise HTTPException(status_code=404, detail="Civic issue not found.")
    return enrich_issue_out(issue)

@router.post("/{issue_id}/upvote")
def upvote_issue(
    issue_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    issue = db.query(Issue).filter(Issue.issue_id == issue_id).first()
    if not issue:
        raise HTTPException(status_code=404, detail="Civic issue not found.")

    issue.upvotes_count += 1
    db.commit()
    return {"message": "Upvoted successfully", "upvotes_count": issue.upvotes_count}

@router.patch("/{issue_id}/status", response_model=IssueOut)
def update_issue_status(
    issue_id: UUID,
    update_data: IssueStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles([UserRole.FIELD_WORKER, UserRole.DEPARTMENT_ADMIN, UserRole.SUPER_ADMIN])),
):
    issue = db.query(Issue).filter(Issue.issue_id == issue_id).first()
    if not issue:
        raise HTTPException(status_code=404, detail="Civic issue not found.")

    prev_status = issue.status
    issue.status = update_data.status
    
    if update_data.assigned_worker_id:
        issue.assigned_worker_id = update_data.assigned_worker_id

    if update_data.status == IssueStatus.RESOLVED:
        issue.resolved_at = datetime.now(timezone.utc)

    # Add timeline entry
    timeline_entry = IssueTimeline(
        issue_id=issue.issue_id,
        actor_id=current_user.user_id,
        previous_status=prev_status,
        new_status=update_data.status,
        comment=update_data.comment or f"Status shifted to {update_data.status.value}",
    )
    db.add(timeline_entry)
    db.commit()
    db.refresh(issue)

    return enrich_issue_out(issue)

@router.post("/{issue_id}/resolve", response_model=IssueOut)
def resolve_issue_with_proof(
    issue_id: UUID,
    resolve_data: IssueResolve,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles([UserRole.FIELD_WORKER, UserRole.DEPARTMENT_ADMIN, UserRole.SUPER_ADMIN])),
):
    """
    Fraud prevention check: Validates that the field worker is physically located within 100 meters
    of the reported issue before permitting work completion proof upload.
    """
    issue = db.query(Issue).filter(Issue.issue_id == issue_id).first()
    if not issue:
        raise HTTPException(status_code=404, detail="Civic issue not found.")

    is_proximate, dist_meters = verify_resolution_proximity(
        issue_lat=issue.latitude,
        issue_lon=issue.longitude,
        proof_lat=resolve_data.proof_latitude,
        proof_lon=resolve_data.proof_longitude,
        max_radius_meters=100.0,
    )

    if not is_proximate:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Resolution rejected: GPS proof is {dist_meters:.1f}m away from the original issue location. Must be within 100m to prevent fraudulent closures.",
        )

    # Attach proof media
    proof_media = IssueMedia(
        issue_id=issue.issue_id,
        media_url=resolve_data.proof_media_url,
        is_resolution_proof=True,
        uploaded_latitude=resolve_data.proof_latitude,
        uploaded_longitude=resolve_data.proof_longitude,
    )
    db.add(proof_media)

    prev_status = issue.status
    issue.status = IssueStatus.PENDING_VERIFICATION
    
    # Audit log
    timeline = IssueTimeline(
        issue_id=issue.issue_id,
        actor_id=current_user.user_id,
        previous_status=prev_status,
        new_status=IssueStatus.PENDING_VERIFICATION,
        comment=f"{resolve_data.comment} (GPS verified on-site at {dist_meters:.1f}m distance)",
    )
    db.add(timeline)
    db.commit()
    db.refresh(issue)

    return enrich_issue_out(issue)

@router.post("/{issue_id}/confirm", response_model=IssueOut)
def citizen_confirm_resolution(
    issue_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Citizen confirms the resolution was completed satisfactory."""
    issue = db.query(Issue).filter(Issue.issue_id == issue_id).first()
    if not issue:
        raise HTTPException(status_code=404, detail="Civic issue not found.")

    prev_status = issue.status
    issue.status = IssueStatus.RESOLVED
    issue.resolved_at = datetime.now(timezone.utc)

    timeline = IssueTimeline(
        issue_id=issue.issue_id,
        actor_id=current_user.user_id,
        previous_status=prev_status,
        new_status=IssueStatus.RESOLVED,
        comment="Citizen confirmed work satisfactory. Issue formally closed.",
    )
    db.add(timeline)
    db.commit()
    db.refresh(issue)

    return enrich_issue_out(issue)

@router.post("/{issue_id}/dispute", response_model=IssueOut)
def citizen_dispute_resolution(
    issue_id: UUID,
    dispute_in: IssueDispute,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Citizen disputes the resolution proof (e.g. pothole not actually filled)."""
    issue = db.query(Issue).filter(Issue.issue_id == issue_id).first()
    if not issue:
        raise HTTPException(status_code=404, detail="Civic issue not found.")

    prev_status = issue.status
    issue.status = IssueStatus.DISPUTED

    timeline = IssueTimeline(
        issue_id=issue.issue_id,
        actor_id=current_user.user_id,
        previous_status=prev_status,
        new_status=IssueStatus.DISPUTED,
        comment=f"Dispute raised by citizen: {dispute_in.comment}",
    )
    db.add(timeline)
    db.commit()
    db.refresh(issue)

    return enrich_issue_out(issue)
