from typing import Optional, Any
from uuid import UUID
from datetime import datetime
from pydantic import BaseModel

class WardBase(BaseModel):
    ward_name: str
    ward_number: int
    office_address: Optional[str] = None
    contact_phone: Optional[str] = None
    officer_in_charge: Optional[str] = None

class WardOut(WardBase):
    ward_id: UUID
    created_at: datetime

    class Config:
        from_attributes = True

class WardGeoJSONOut(WardOut):
    geojson: Optional[Any] = None
