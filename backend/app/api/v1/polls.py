from typing import List, Optional
from uuid import UUID
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from app.core.database import get_db
from app.models.poll import SchemePoll, PollOption, PollVote, PollStatus
from app.models.user import User, UserRole
from app.schemas.poll import PollCreate, PollOut, PollVoteCreate
from app.api.v1.deps import get_current_user, require_roles

router = APIRouter(prefix="/polls", tags=["Public Scheme Polling"])

@router.get("/", response_model=List[PollOut])
def list_polls(
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user),
):
    polls = db.query(SchemePoll).options(
        joinedload(SchemePoll.options),
        joinedload(SchemePoll.ward),
    ).order_by(SchemePoll.created_at.desc()).all()

    result = []
    for poll in polls:
        total = sum(opt.votes_count for opt in poll.options)
        has_voted = False
        if current_user:
            vote_exists = db.query(PollVote).filter(
                PollVote.poll_id == poll.poll_id,
                PollVote.voter_id == current_user.user_id,
            ).first()
            has_voted = bool(vote_exists)

        result.append(
            PollOut(
                poll_id=poll.poll_id,
                created_by=poll.created_by,
                title=poll.title,
                description=poll.description,
                target_ward_id=poll.target_ward_id,
                target_ward_name=poll.ward.ward_name if poll.ward else "Pune City-Wide",
                status=poll.status,
                start_time=poll.start_time,
                end_time=poll.end_time,
                created_at=poll.created_at,
                options=[
                    {
                        "option_id": opt.option_id,
                        "poll_id": opt.poll_id,
                        "option_text": opt.option_text,
                        "votes_count": opt.votes_count,
                    }
                    for opt in poll.options
                ],
                total_votes=total,
                has_voted=has_voted,
            )
        )
    return result

@router.post("/", response_model=PollOut)
def create_poll(
    poll_in: PollCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles([UserRole.DEPARTMENT_ADMIN, UserRole.SUPER_ADMIN])),
):
    new_poll = SchemePoll(
        created_by=current_user.user_id,
        title=poll_in.title,
        description=poll_in.description,
        target_ward_id=poll_in.target_ward_id,
        status=PollStatus.ACTIVE,
        start_time=datetime.now(timezone.utc),
        end_time=poll_in.end_time,
    )
    db.add(new_poll)
    db.commit()
    db.refresh(new_poll)

    for opt_text in poll_in.options:
        opt = PollOption(poll_id=new_poll.poll_id, option_text=opt_text.strip(), votes_count=0)
        db.add(opt)

    db.commit()
    db.refresh(new_poll)

    return PollOut(
        poll_id=new_poll.poll_id,
        created_by=new_poll.created_by,
        title=new_poll.title,
        description=new_poll.description,
        target_ward_id=new_poll.target_ward_id,
        target_ward_name="Pune City-Wide",
        status=new_poll.status,
        start_time=new_poll.start_time,
        end_time=new_poll.end_time,
        created_at=new_poll.created_at,
        options=[
            {
                "option_id": o.option_id,
                "poll_id": o.poll_id,
                "option_text": o.option_text,
                "votes_count": o.votes_count,
            }
            for o in new_poll.options
        ],
        total_votes=0,
        has_voted=False,
    )

@router.post("/{poll_id}/vote")
def vote_poll(
    poll_id: UUID,
    vote_in: PollVoteCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    poll = db.query(SchemePoll).filter(SchemePoll.poll_id == poll_id).first()
    if not poll:
        raise HTTPException(status_code=404, detail="Poll not found.")

    if poll.status != PollStatus.ACTIVE:
        raise HTTPException(status_code=400, detail="This poll is no longer active.")

    existing_vote = db.query(PollVote).filter(
        PollVote.poll_id == poll_id,
        PollVote.voter_id == current_user.user_id,
    ).first()
    if existing_vote:
        raise HTTPException(status_code=400, detail="You have already cast your vote in this civic poll.")

    option = db.query(PollOption).filter(
        PollOption.option_id == vote_in.option_id,
        PollOption.poll_id == poll_id,
    ).first()
    if not option:
        raise HTTPException(status_code=404, detail="Invalid poll option.")

    vote = PollVote(
        poll_id=poll_id,
        option_id=vote_in.option_id,
        voter_id=current_user.user_id,
    )
    db.add(vote)
    option.votes_count += 1
    db.commit()

    return {"message": "Vote recorded successfully", "new_vote_count": option.votes_count}
