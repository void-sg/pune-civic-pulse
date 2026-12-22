from typing import Optional
from uuid import UUID
from datetime import datetime
from pydantic import BaseModel

class DepartmentBase(BaseModel):
    name: str
    code: str
    contact_email: str
    sla_hours_default: int = 24
    description: Optional[str] = None

class DepartmentCreate(DepartmentBase):
    pass

class DepartmentOut(DepartmentBase):
    department_id: UUID
    created_at: datetime

    class Config:
        from_attributes = True
