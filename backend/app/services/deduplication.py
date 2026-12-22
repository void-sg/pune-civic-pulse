from typing import Optional, List
from uuid import UUID
from sqlalchemy.orm import Session
from app.models.issue import Issue, IssueStatus
from app.services.spatial_routing import calculate_haversine_meters

def find_spatial_duplicates(
    db: Session,
    department_id: Optional[UUID],
    latitude: float,
    longitude: float,
    radius_meters: float = 35.0
) -> List[Issue]:
    """
    Finds existing unresolved issues in the same department within radius_meters.
    Checks distance between points to group reports for the same physical pothole or broken light.
    """
    query = db.query(Issue).filter(
        Issue.status.in_([
            IssueStatus.SUBMITTED,
            IssueStatus.TRIAGE,
            IssueStatus.ASSIGNED,
            IssueStatus.IN_PROGRESS
        ])
    )
    if department_id:
        query = query.filter(Issue.department_id == department_id)

    candidates = query.all()
    duplicates = []
    
    for candidate in candidates:
        dist = calculate_haversine_meters(latitude, longitude, candidate.latitude, candidate.longitude)
        if dist <= radius_meters:
            duplicates.append(candidate)
            
    return duplicates
