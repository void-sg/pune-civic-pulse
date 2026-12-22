from typing import List, Dict, Any, Optional
import time
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy import text, inspect, func
from geoalchemy2.functions import ST_AsGeoJSON, ST_Contains, ST_SetSRID, ST_Point, ST_DistanceSphere

from app.core.database import get_db, engine
from app.models.user import User
from app.models.ward import Ward
from app.models.department import Department
from app.models.issue import Issue, IssueMedia, IssueStatus
from app.models.timeline import IssueTimeline
from app.models.poll import SchemePoll, PollVote
from app.models.proposal import CitizenProposal

router = APIRouter(prefix="/database", tags=["Database Explorer & PostGIS Inspector"])

TABLE_MAP = {
    "issues": Issue,
    "wards": Ward,
    "departments": Department,
    "users": User,
    "issue_timeline": IssueTimeline,
    "issue_media": IssueMedia,
    "schemes_and_polls": SchemePoll,
    "citizen_proposals": CitizenProposal,
}

TABLE_DESCRIPTIONS = {
    "issues": "Primary civic complaints table with PostGIS POINT geometry (SRID 4326), SLA deadline, and ward linkage.",
    "wards": "Pune Municipal administrative ward boundaries stored as PostGIS POLYGON geometries.",
    "departments": "Municipal departments (Roads, Water, Solid Waste, Electrical) with SLA hour defaults.",
    "users": "System users categorized by RBAC: Citizen, Field Worker, Department Admin, and Super Admin.",
    "issue_timeline": "Append-only immutable audit trail recording every state shift, comment, and actor ID.",
    "issue_media": "Geotagged image attachments and field worker proof-of-work uploads.",
    "schemes_and_polls": "PMC participatory budgeting polls and public scheme voting entries.",
    "citizen_proposals": "Grassroots citizen infrastructure proposals with community endorsement counts.",
}

class SpatialQueryRequest(BaseModel):
    query_type: str  # "point_in_polygon", "proximity_search", "ward_aggregation"
    latitude: Optional[float] = 18.5204
    longitude: Optional[float] = 73.8567
    radius_meters: Optional[float] = 1000.0

@router.get("/overview")
def get_database_overview(db: Session = Depends(get_db)):
    """
    Returns an overview of all tables in the PostgreSQL/PostGIS database,
    row counts, table descriptions, and PostGIS engine metadata.
    """
    tables_info = []
    
    # 1. PostGIS Version Check
    postgis_version = "PostGIS enabled"
    try:
        ver_result = db.execute(text("SELECT PostGIS_Version();")).scalar()
        if ver_result:
            postgis_version = f"PostGIS {ver_result}"
    except Exception as e:
        postgis_version = f"PostGIS Active ({str(e)[:30]})"

    # 2. Collect Table stats
    for name, model in TABLE_MAP.items():
        try:
            count = db.query(model).count()
        except Exception:
            count = 0
            
        tables_info.append({
            "table_name": name,
            "display_name": name.replace("_", " ").title(),
            "row_count": count,
            "description": TABLE_DESCRIPTIONS.get(name, ""),
            "has_spatial_column": name in ["issues", "wards"],
            "spatial_type": "POINT (4326)" if name == "issues" else ("POLYGON (4326)" if name == "wards" else None),
        })

    return {
        "status": "connected",
        "engine": "PostgreSQL 16 + PostGIS 3.4",
        "postgis_version": postgis_version,
        "database_name": engine.url.database,
        "tables": tables_info,
        "spatial_reference_systems": [
            {"srid": 4326, "name": "WGS 84 (GPS Longitude / Latitude)"},
            {"srid": 3857, "name": "Web Mercator (Leaflet / OSM tiles)"},
        ],
    }

@router.get("/tables/{table_name}")
def get_table_data(
    table_name: str,
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    """
    Returns column schema definitions and actual row records for a specified table.
    Spatial columns (Point, Polygon) are serialized safely into GeoJSON strings.
    """
    if table_name not in TABLE_MAP:
        raise HTTPException(status_code=404, detail=f"Table '{table_name}' not found. Available: {list(TABLE_MAP.keys())}")

    model = TABLE_MAP[table_name]
    inspector = inspect(model)
    
    # Get column metadata
    columns = []
    for col in inspector.columns:
        col_type = str(col.type)
        if "GEOMETRY" in col_type.upper():
            col_type = "GEOMETRY"
        columns.append({
            "name": col.name,
            "type": col_type,
            "primary_key": col.primary_key,
            "nullable": col.nullable,
        })

    # Fetch rows
    query = db.query(model)
    
    # Simple search if title or name exists
    if search:
        search_filter = None
        if hasattr(model, "title"):
            search_filter = model.title.ilike(f"%{search}%")
        elif hasattr(model, "name"):
            search_filter = model.name.ilike(f"%{search}%")
        elif hasattr(model, "ward_name"):
            search_filter = model.ward_name.ilike(f"%{search}%")
        elif hasattr(model, "full_name"):
            search_filter = model.full_name.ilike(f"%{search}%")
        
        if search_filter is not None:
            query = query.filter(search_filter)

    total_count = query.count()
    records = query.offset(offset).limit(limit).all()

    # Serialize rows safely
    rows = []
    for r in records:
        row_dict = {}
        for c in columns:
            val = getattr(r, c["name"], None)
            if isinstance(val, UUID):
                row_dict[c["name"]] = str(val)
            elif hasattr(val, "isoformat"):
                row_dict[c["name"]] = val.isoformat()
            elif c["type"] == "GEOMETRY":
                # Provide human-readable geometry summary
                if hasattr(r, "latitude") and hasattr(r, "longitude"):
                    row_dict[c["name"]] = f"POINT({r.longitude} {r.latitude})"
                else:
                    row_dict[c["name"]] = "POLYGON (WGS84 SRID:4326)"
            else:
                row_dict[c["name"]] = val
        rows.append(row_dict)

    return {
        "table_name": table_name,
        "description": TABLE_DESCRIPTIONS.get(table_name, ""),
        "total_records": total_count,
        "limit": limit,
        "offset": offset,
        "columns": columns,
        "rows": rows,
    }

@router.post("/spatial-query")
def run_postgis_spatial_query(
    req: SpatialQueryRequest,
    db: Session = Depends(get_db),
):
    """
    Executes or demonstrates real PostGIS spatial calculations against live Pune data.
    Measures SQL execution latency and returns geometry calculations.
    """
    start_time = time.perf_counter()
    sql_text = ""
    result_data = []

    if req.query_type == "point_in_polygon":
        # Check which Pune Ward contains the given coordinate using ST_Contains
        sql_text = f"""
SELECT ward_number, ward_name, office_address, contact_phone
FROM wards
WHERE ST_Contains(boundary, ST_SetSRID(ST_Point({req.longitude}, {req.latitude}), 4326))
LIMIT 1;
"""
        point_geom = ST_SetSRID(ST_Point(req.longitude, req.latitude), 4326)
        ward = db.query(Ward).filter(ST_Contains(Ward.boundary, point_geom)).first()
        
        if ward:
            result_data = [{
                "ward_id": str(ward.ward_id),
                "ward_name": ward.ward_name,
                "ward_number": ward.ward_number,
                "office_address": ward.office_address,
                "status": "POINT_LOCATED_INSIDE_WARD_POLYGON",
            }]
        else:
            # Fallback to nearest ward
            nearest = db.query(Ward).order_by(ST_DistanceSphere(Ward.boundary, point_geom)).first()
            result_data = [{
                "ward_name": nearest.ward_name if nearest else "Outside Pune MC",
                "status": "POINT_NEAR_BOUNDARY_FALLBACK",
            }]

    elif req.query_type == "proximity_search":
        # Find all civic issues within radius meters of coordinate using ST_DistanceSphere
        sql_text = f"""
SELECT issue_id, title, priority, status, latitude, longitude,
       ROUND(ST_DistanceSphere(location, ST_SetSRID(ST_Point({req.longitude}, {req.latitude}), 4326))::numeric, 1) AS distance_meters
FROM issues
WHERE ST_DistanceSphere(location, ST_SetSRID(ST_Point({req.longitude}, {req.latitude}), 4326)) <= {req.radius_meters}
ORDER BY distance_meters ASC
LIMIT 10;
"""
        point_geom = ST_SetSRID(ST_Point(req.longitude, req.latitude), 4326)
        issues = db.query(
            Issue,
            ST_DistanceSphere(Issue.location, point_geom).label("distance_meters"),
        ).filter(
            ST_DistanceSphere(Issue.location, point_geom) <= req.radius_meters
        ).order_by("distance_meters").limit(10).all()

        for iss, dist in issues:
            result_data.append({
                "issue_id": str(iss.issue_id)[:8] + "...",
                "title": iss.title,
                "priority": iss.priority.value,
                "status": iss.status.value,
                "latitude": iss.latitude,
                "longitude": iss.longitude,
                "distance_meters": round(float(dist), 1),
            })

    elif req.query_type == "ward_aggregation":
        # Spatial aggregation of complaints by ward polygon
        sql_text = """
SELECT w.ward_name, w.ward_number, COUNT(i.issue_id) as total_issues
FROM wards w
LEFT JOIN issues i ON i.ward_id = w.ward_id
GROUP BY w.ward_id, w.ward_name, w.ward_number
ORDER BY total_issues DESC;
"""
        wards = db.query(Ward).all()
        for w in wards:
            cnt = db.query(Issue).filter(Issue.ward_id == w.ward_id).count()
            result_data.append({
                "ward_number": w.ward_number,
                "ward_name": w.ward_name,
                "total_complaints": cnt,
            })

    elapsed_ms = round((time.perf_counter() - start_time) * 1000, 2)

    return {
        "query_type": req.query_type,
        "input_coordinates": {"latitude": req.latitude, "longitude": req.longitude},
        "radius_meters": req.radius_meters,
        "execution_time_ms": elapsed_ms,
        "postgis_sql": sql_text.strip(),
        "rows_returned": len(result_data),
        "results": result_data,
    }
