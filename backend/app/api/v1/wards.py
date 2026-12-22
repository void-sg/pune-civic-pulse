import json
import os
from typing import List
from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.ward import Ward
from app.schemas.ward import WardOut
from app.services.spatial_routing import find_ward_for_coordinates

router = APIRouter(prefix="/wards", tags=["Wards & Spatial Routing"])

class CoordinateLookup(BaseModel):
    latitude: float
    longitude: float

@router.get("/", response_model=List[WardOut])
def get_wards(db: Session = Depends(get_db)):
    return db.query(Ward).order_by(Ward.ward_number).all()

@router.get("/geojson")
def get_wards_geojson():
    """
    Returns the official GeoJSON boundary features for map rendering in the frontend.
    """
    geojson_path = os.path.join(os.path.dirname(__file__), "..", "..", "data", "pune_wards.geojson")
    if os.path.exists(geojson_path):
        with open(geojson_path, "r", encoding="utf-8") as f:
            return json.load(f)
    return {"type": "FeatureCollection", "features": []}

@router.post("/lookup")
def lookup_ward_by_coordinates(coords: CoordinateLookup, db: Session = Depends(get_db)):
    """
    Geospatial boundary lookup: Automatically routes GPS coordinates to the correct PMC Ward.
    """
    ward = find_ward_for_coordinates(db, coords.latitude, coords.longitude)
    if not ward:
        raise HTTPException(
            status_code=404,
            detail="The given coordinates do not fall within any registered Pune municipal wards."
        )
    return {
        "ward_id": ward.ward_id,
        "ward_name": ward.ward_name,
        "ward_number": ward.ward_number,
        "officer_in_charge": ward.officer_in_charge,
        "office_address": ward.office_address,
        "contact_phone": ward.contact_phone,
    }
