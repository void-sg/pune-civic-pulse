from typing import List
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from app.core.database import get_db
from app.models.proposal import CitizenProposal
from app.models.user import User, UserRole
from app.schemas.proposal import ProposalCreate, ProposalOut, ProposalResponse
from app.api.v1.deps import get_current_user, require_roles

router = APIRouter(prefix="/proposals", tags=["Citizen Ideas & Proposals"])

@router.get("/", response_model=List[ProposalOut])
def list_proposals(db: Session = Depends(get_db)):
    proposals = db.query(CitizenProposal).options(
        joinedload(CitizenProposal.author),
        joinedload(CitizenProposal.ward),
    ).order_by(CitizenProposal.upvote_count.desc(), CitizenProposal.created_at.desc()).all()

    return [
        ProposalOut(
            proposal_id=p.proposal_id,
            author_id=p.author_id,
            author_name=p.author.full_name if p.author else "Citizen",
            ward_id=p.ward_id,
            ward_name=p.ward.ward_name if p.ward else "Pune City-Wide",
            title=p.title,
            proposal_body=p.proposal_body,
            upvote_count=p.upvote_count,
            government_response=p.government_response,
            is_adopted=p.is_adopted,
            created_at=p.created_at,
        )
        for p in proposals
    ]

@router.post("/", response_model=ProposalOut)
def create_proposal(
    prop_in: ProposalCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    new_prop = CitizenProposal(
        author_id=current_user.user_id,
        ward_id=prop_in.ward_id,
        title=prop_in.title,
        proposal_body=prop_in.proposal_body,
        upvote_count=1,  # Author auto-upvotes
    )
    db.add(new_prop)
    db.commit()
    db.refresh(new_prop)

    return ProposalOut(
        proposal_id=new_prop.proposal_id,
        author_id=new_prop.author_id,
        author_name=current_user.full_name,
        ward_id=new_prop.ward_id,
        ward_name="Pune Ward",
        title=new_prop.title,
        proposal_body=new_prop.proposal_body,
        upvote_count=new_prop.upvote_count,
        government_response=new_prop.government_response,
        is_adopted=new_prop.is_adopted,
        created_at=new_prop.created_at,
    )

@router.post("/{proposal_id}/upvote")
def upvote_proposal(
    proposal_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    prop = db.query(CitizenProposal).filter(CitizenProposal.proposal_id == proposal_id).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Proposal not found.")

    prop.upvote_count += 1
    db.commit()
    return {"message": "Proposal upvoted", "upvote_count": prop.upvote_count}

@router.post("/{proposal_id}/respond", response_model=ProposalOut)
def respond_to_proposal(
    proposal_id: UUID,
    resp_in: ProposalResponse,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles([UserRole.DEPARTMENT_ADMIN, UserRole.SUPER_ADMIN])),
):
    prop = db.query(CitizenProposal).filter(CitizenProposal.proposal_id == proposal_id).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Proposal not found.")

    prop.government_response = resp_in.government_response
    prop.is_adopted = resp_in.is_adopted
    db.commit()
    db.refresh(prop)

    return ProposalOut(
        proposal_id=prop.proposal_id,
        author_id=prop.author_id,
        author_name="Citizen",
        ward_id=prop.ward_id,
        ward_name="Pune Ward",
        title=prop.title,
        proposal_body=prop.proposal_body,
        upvote_count=prop.upvote_count,
        government_response=prop.government_response,
        is_adopted=prop.is_adopted,
        created_at=prop.created_at,
    )
