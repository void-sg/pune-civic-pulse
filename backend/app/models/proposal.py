import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, Text, Boolean, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.core.database import Base

class CitizenProposal(Base):
    __tablename__ = "citizen_proposals"

    proposal_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    author_id = Column(UUID(as_uuid=True), ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False, index=True)
    ward_id = Column(UUID(as_uuid=True), ForeignKey("wards.ward_id"), nullable=True, index=True)
    
    title = Column(String(255), nullable=False)
    proposal_body = Column(Text, nullable=False)
    upvote_count = Column(Integer, default=0, nullable=False)
    government_response = Column(Text, nullable=True)
    is_adopted = Column(Boolean, default=False, nullable=False)
    
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), index=True)

    # Relationships
    author = relationship("User")
    ward = relationship("Ward")
