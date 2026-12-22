import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Text, DateTime, ForeignKey, Enum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.core.database import Base
from app.models.issue import IssueStatus

class IssueTimeline(Base):
    __tablename__ = "issue_timeline"

    timeline_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    issue_id = Column(UUID(as_uuid=True), ForeignKey("issues.issue_id", ondelete="CASCADE"), nullable=False, index=True)
    actor_id = Column(UUID(as_uuid=True), ForeignKey("users.user_id"), nullable=True)
    
    previous_status = Column(Enum(IssueStatus), nullable=True)
    new_status = Column(Enum(IssueStatus), nullable=False)
    comment = Column(Text, nullable=True)
    
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), index=True)

    # Relationships
    issue = relationship("Issue", back_populates="timeline")
    actor = relationship("User")
