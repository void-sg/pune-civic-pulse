from typing import Optional, List
from uuid import UUID
from datetime import datetime
from pydantic import BaseModel, Field
from app.models.poll import PollStatus

class PollOptionCreate(BaseModel):
    option_text: str

class PollOptionOut(BaseModel):
    option_id: UUID
    poll_id: UUID
    option_text: str
    votes_count: int

    class Config:
        from_attributes = True

class PollCreate(BaseModel):
    title: str = Field(..., min_length=5, max_length=255)
    description: str
    target_ward_id: Optional[UUID] = None
    options: List[str] = Field(..., min_length=2)
    end_time: datetime

class PollVoteCreate(BaseModel):
    option_id: UUID

class PollOut(BaseModel):
    poll_id: UUID
    created_by: UUID
    title: str
    description: str
    target_ward_id: Optional[UUID] = None
    target_ward_name: Optional[str] = None
    status: PollStatus
    start_time: datetime
    end_time: datetime
    created_at: datetime
    options: List[PollOptionOut] = []
    total_votes: int = 0
    has_voted: Optional[bool] = False

    class Config:
        from_attributes = True
