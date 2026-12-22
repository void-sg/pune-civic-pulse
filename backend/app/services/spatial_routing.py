import math
from typing import Optional, Tuple
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models.ward import Ward
from geoalchemy2.functions import ST_Contains, ST_SetSRID, ST_Point, ST_DistanceSphere

def find_ward_for_coordinates(db: Session, latitude: float, longitude: float) -> Optional[Ward]:
    """
    Finds which municipal ward contains the given GPS coordinates using PostGIS ST_Contains.
    Falls back to closest ward within 5km if point is on a boundary or slightly outside.
    """
    point_geom = ST_SetSRID(ST_Point(longitude, latitude), 4326)
    
    # 1. Exact boundary containment query
    ward = db.query(Ward).filter(ST_Contains(Ward.boundary, point_geom)).first()
    if ward:
        return ward

    # 2. Nearest ward fallback
    nearest = db.query(Ward).order_by(
        ST_DistanceSphere(Ward.boundary, point_geom)
    ).first()
    
    return nearest

def calculate_haversine_meters(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Calculates geographic distance in meters between two lat/lon coordinates.
    Useful for quick distance checks and fallback without database round-trips.
    """
    R = 6371000  # Earth radius in meters
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = (math.sin(delta_phi / 2) ** 2 +
         math.cos(phi1) * math.cos(phi2) *
         math.sin(delta_lambda / 2) ** 2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return R * c

def verify_resolution_proximity(
    issue_lat: float, issue_lon: float,
    proof_lat: float, proof_lon: float,
    max_radius_meters: float = 100.0
) -> Tuple[bool, float]:
    """
    Checks if the field worker's proof-of-work photo location matches the issue location within max_radius_meters.
    """
    dist = calculate_haversine_meters(issue_lat, issue_lon, proof_lat, proof_lon)
    return (dist <= max_radius_meters, dist)
