import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, DateTime
from sqlalchemy.dialects.postgresql import UUID
from geoalchemy2 import Geometry
from app.core.database import Base

class Ward(Base):
    __tablename__ = "wards"

    ward_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    ward_name = Column(String(100), nullable=False)
    ward_number = Column(Integer, unique=True, nullable=False, index=True)
    office_address = Column(String(255), nullable=True)
    contact_phone = Column(String(50), nullable=True)
    officer_in_charge = Column(String(100), nullable=True)
    
    # PostGIS Polygon boundary (SRID 4326)
    boundary = Column(Geometry("POLYGON", srid=4326), nullable=False)
    
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
