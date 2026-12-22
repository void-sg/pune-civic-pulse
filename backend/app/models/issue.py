import enum
import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, Float, Text, Boolean, DateTime, Enum, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from geoalchemy2 import Geometry
from app.core.database import Base

class IssueStatus(str, enum.Enum):
    SUBMITTED = "submitted"
    TRIAGE = "triage"
    ASSIGNED = "assigned"
    IN_PROGRESS = "in_progress"
    PENDING_VERIFICATION = "pending_verification"
    RESOLVED = "resolved"
    DISPUTED = "disputed"
    REJECTED = "rejected"
    ESCALATED = "escalated"

class IssuePriority(str, enum.Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    EMERGENCY = "emergency"

class Issue(Base):
    __tablename__ = "issues"

    issue_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    reporter_id = Column(UUID(as_uuid=True), ForeignKey("users.user_id"), nullable=False, index=True)
    department_id = Column(UUID(as_uuid=True), ForeignKey("departments.department_id"), nullable=True, index=True)
    ward_id = Column(UUID(as_uuid=True), ForeignKey("wards.ward_id"), nullable=True, index=True)
    
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    status = Column(Enum(IssueStatus), default=IssueStatus.SUBMITTED, nullable=False, index=True)
    priority = Column(Enum(IssuePriority), default=IssuePriority.MEDIUM, nullable=False, index=True)
    
    # PostGIS Point location (SRID 4326: WGS84)
    location = Column(Geometry("POINT", srid=4326), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    address_text = Column(Text, nullable=True)
    
    upvotes_count = Column(Integer, default=0, nullable=False)
    is_duplicate_of = Column(UUID(as_uuid=True), ForeignKey("issues.issue_id"), nullable=True)
    
    assigned_worker_id = Column(UUID(as_uuid=True), ForeignKey("users.user_id"), nullable=True, index=True)
    sla_deadline = Column(DateTime(timezone=True), nullable=True, index=True)
    
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), index=True)
    resolved_at = Column(DateTime(timezone=True), nullable=True)

    # Relationships
    reporter = relationship("User", foreign_keys=[reporter_id], back_populates="reported_issues")
    assigned_worker = relationship("User", foreign_keys=[assigned_worker_id], back_populates="assigned_issues")
    department = relationship("Department", back_populates="issues")
    ward = relationship("Ward")
    media = relationship("IssueMedia", back_populates="issue", cascade="all, delete-orphan")
    timeline = relationship("IssueTimeline", back_populates="issue", order_by="IssueTimeline.created_at", cascade="all, delete-orphan")

class IssueMedia(Base):
    __tablename__ = "issue_media"

    media_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    issue_id = Column(UUID(as_uuid=True), ForeignKey("issues.issue_id", ondelete="CASCADE"), nullable=False, index=True)
    media_url = Column(Text, nullable=False)
    media_type = Column(String(20), default="image", nullable=False)
    is_resolution_proof = Column(Boolean, default=False, nullable=False)
    
    uploaded_latitude = Column(Float, nullable=True)
    uploaded_longitude = Column(Float, nullable=True)
    uploaded_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    # Relationships
    issue = relationship("Issue", back_populates="media")
