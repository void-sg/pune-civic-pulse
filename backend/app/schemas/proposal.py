from typing import Optional
from uuid import UUID
from datetime import datetime
from pydantic import BaseModel, Field

class ProposalCreate(BaseModel):
    title: str = Field(..., min_length=5, max_length=255)
    proposal_body: str = Field(..., min_length=10)
    ward_id: Optional[UUID] = None

class ProposalResponse(BaseModel):
    government_response: str
    is_adopted: bool = False

class ProposalOut(BaseModel):
    proposal_id: UUID
    author_id: UUID
    author_name: Optional[str] = None
    ward_id: Optional[UUID] = None
    ward_name: Optional[str] = None
    title: str
    proposal_body: str
    upvote_count: int
    government_response: Optional[str] = None
    is_adopted: bool
    created_at: datetime

    class Config:
        from_attributes = True
