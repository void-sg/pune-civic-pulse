from typing import Optional, List
from uuid import UUID
from datetime import datetime
from pydantic import BaseModel, Field
from app.models.issue import IssueStatus, IssuePriority

class MediaCreate(BaseModel):
    media_url: str
    media_type: str = "image"
    is_resolution_proof: bool = False
    uploaded_latitude: Optional[float] = None
    uploaded_longitude: Optional[float] = None

class MediaOut(BaseModel):
    media_id: UUID
    media_url: str
    media_type: str
    is_resolution_proof: bool
    uploaded_latitude: Optional[float] = None
    uploaded_longitude: Optional[float] = None
    uploaded_at: datetime

    class Config:
        from_attributes = True

class TimelineOut(BaseModel):
    timeline_id: UUID
    actor_id: Optional[UUID] = None
    previous_status: Optional[IssueStatus] = None
    new_status: IssueStatus
    comment: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class IssueCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=200)
    description: str = Field(..., min_length=5)
    department_id: Optional[UUID] = None
    latitude: float
    longitude: float
    address_text: Optional[str] = None
    priority: IssuePriority = IssuePriority.MEDIUM
    media_urls: Optional[List[str]] = []

class IssueStatusUpdate(BaseModel):
    status: IssueStatus
    comment: Optional[str] = None
    assigned_worker_id: Optional[UUID] = None

class IssueResolve(BaseModel):
    proof_media_url: str
    proof_latitude: float
    proof_longitude: float
    comment: Optional[str] = "Work completed on site."

class IssueDispute(BaseModel):
    comment: str

class IssueOut(BaseModel):
    issue_id: UUID
    reporter_id: UUID
    department_id: Optional[UUID] = None
    ward_id: Optional[UUID] = None
    
    title: str
    description: str
    status: IssueStatus
    priority: IssuePriority
    
    latitude: float
    longitude: float
    address_text: Optional[str] = None
    
    upvotes_count: int
    is_duplicate_of: Optional[UUID] = None
    assigned_worker_id: Optional[UUID] = None
    sla_deadline: Optional[datetime] = None
    
    created_at: datetime
    resolved_at: Optional[datetime] = None
    
    # Extra joined fields
    ward_name: Optional[str] = None
    department_name: Optional[str] = None
    reporter_name: Optional[str] = None
    is_sla_breached: Optional[bool] = False
    
    media: List[MediaOut] = []
    timeline: List[TimelineOut] = []

    class Config:
        from_attributes = True
