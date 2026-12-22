import json
import os
from datetime import datetime, timedelta, timezone
from shapely.geometry import shape
from geoalchemy2.shape import from_shape
from sqlalchemy import text
from app.core.database import SessionLocal, engine, Base
from app.core.security import get_password_hash
from app.models.user import User, UserRole
from app.models.department import Department
from app.models.ward import Ward
from app.models.issue import Issue, IssueMedia, IssueStatus, IssuePriority
from app.models.timeline import IssueTimeline
from app.models.poll import SchemePoll, PollOption, PollVote, PollStatus
from app.models.proposal import CitizenProposal
from geoalchemy2.functions import ST_SetSRID, ST_Point

def seed_database():
    print("Initiating Pune Civic Pulse database seeding...")
    db = SessionLocal()

    try:
        # 1. Enable PostGIS extension
        try:
            db.execute(text("CREATE EXTENSION IF NOT EXISTS postgis;"))
            db.commit()
            print("✓ PostGIS extension enabled.")
        except Exception as e:
            db.rollback()
            print(f"! Notice on PostGIS extension creation: {e}")

        # 2. Create tables
        Base.metadata.create_all(bind=engine)
        print("✓ Database tables verified.")

        # 3. Seed Departments
        dept_data = [
            {
                "name": "Roads & Pavements Department",
                "code": "ROADS",
                "contact_email": "roads@pune.gov.in",
                "sla_hours_default": 48,
                "description": "Repairs of arterial roads, potholes, pedestrian footpaths, and storm dividers.",
            },
            {
                "name": "Solid Waste & Sanitation Department",
                "code": "SAN",
                "contact_email": "sanitation@pune.gov.in",
                "sla_hours_default": 24,
                "description": "Garbage clearing, street sweeping, community dumpsters, and waste management.",
            },
            {
                "name": "Street Lighting & Electrical Department",
                "code": "LIGHT",
                "contact_email": "lighting@pune.gov.in",
                "sla_hours_default": 24,
                "description": "LED streetlights, electrical poles, dark spots, and transformer maintenance.",
            },
            {
                "name": "Water Supply & Sewage Department",
                "code": "WATER",
                "contact_email": "water@pune.gov.in",
                "sla_hours_default": 12,
                "description": "Potable water pipeline bursts, drainage blockages, low pressure, and sewage overflow.",
            },
        ]

        departments_map = {}
        for d in dept_data:
            existing = db.query(Department).filter(Department.code == d["code"]).first()
            if not existing:
                dept = Department(**d)
                db.add(dept)
                db.commit()
                db.refresh(dept)
                departments_map[d["code"]] = dept
            else:
                departments_map[d["code"]] = existing
        print(f"✓ {len(dept_data)} municipal departments seeded.")

        # 4. Seed Pune Wards from GeoJSON
        geojson_path = os.path.join(os.path.dirname(__file__), "pune_wards.geojson")
        wards_map = {}
        if os.path.exists(geojson_path):
            with open(geojson_path, "r", encoding="utf-8") as f:
                geo_data = json.load(f)

            for feat in geo_data.get("features", []):
                props = feat["properties"]
                geom = feat["geometry"]
                shapely_poly = shape(geom)
                geoalchemy_geom = from_shape(shapely_poly, srid=4326)

                existing_ward = db.query(Ward).filter(Ward.ward_number == props["ward_number"]).first()
                if not existing_ward:
                    new_ward = Ward(
                        ward_name=props["ward_name"],
                        ward_number=props["ward_number"],
                        office_address=props.get("office_address"),
                        contact_phone=props.get("contact_phone"),
                        officer_in_charge=props.get("officer_in_charge"),
                        boundary=geoalchemy_geom,
                    )
                    db.add(new_ward)
                    db.commit()
                    db.refresh(new_ward)
                    wards_map[props["ward_number"]] = new_ward
                else:
                    wards_map[props["ward_number"]] = existing_ward
            print(f"✓ {len(geo_data.get('features', []))} Pune administrative wards loaded with spatial boundaries.")

        # 5. Seed Pre-configured Demo Accounts
        demo_users = [
            {
                "full_name": "Aarav Sharma",
                "email": "citizen@pune.gov",
                "phone_number": "+91 98220 11001",
                "password": "CitizenDemo123!",
                "role": UserRole.CITIZEN,
                "ward_number": 1,
            },
            {
                "full_name": "Ramesh Shinde",
                "email": "fieldworker@pune.gov",
                "phone_number": "+91 98220 11002",
                "password": "WorkerDemo123!",
                "role": UserRole.FIELD_WORKER,
                "dept_code": "ROADS",
                "ward_number": 1,
            },
            {
                "full_name": "Kavita Deshmukh",
                "email": "admin.roads@pune.gov",
                "phone_number": "+91 98220 11003",
                "password": "AdminDemo123!",
                "role": UserRole.DEPARTMENT_ADMIN,
                "dept_code": "ROADS",
            },
            {
                "full_name": "PMC Municipal Commissioner",
                "email": "superadmin@pune.gov",
                "phone_number": "+91 98220 11004",
                "password": "SuperDemo123!",
                "role": UserRole.SUPER_ADMIN,
            },
        ]

        users_map = {}
        for u in demo_users:
            existing = db.query(User).filter(User.email == u["email"]).first()
            if not existing:
                dept_id = departments_map.get(u.get("dept_code")).department_id if u.get("dept_code") else None
                ward_id = wards_map.get(u.get("ward_number")).ward_id if u.get("ward_number") else None
                user = User(
                    full_name=u["full_name"],
                    email=u["email"],
                    phone_number=u["phone_number"],
                    password_hash=get_password_hash(u["password"]),
                    role=u["role"],
                    department_id=dept_id,
                    current_ward_id=ward_id,
                    national_id_verified=True,
                )
                db.add(user)
                db.commit()
                db.refresh(user)
                users_map[u["role"]] = user
            else:
                users_map[u["role"]] = existing
        print("✓ Pre-seeded demo accounts created.")

        # 6. Seed Realistic Pune Civic Issues
        citizen_user = users_map.get(UserRole.CITIZEN)
        worker_user = users_map.get(UserRole.FIELD_WORKER)

        sample_issues = [
            {
                "title": "Severe Pothole Cluster near Goodluck Cafe, FC Road",
                "description": "Deep asphalt crater formed post-monsoon causing two-wheeler skids opposite Goodluck Chowk.",
                "dept_code": "ROADS",
                "ward_num": 1,
                "lat": 18.5284,
                "lng": 73.8425,
                "address": "Fergusson College Rd, Deccan Gymkhana, Pune 411004",
                "status": IssueStatus.IN_PROGRESS,
                "priority": IssuePriority.HIGH,
                "upvotes": 28,
                "media_url": "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=60",
            },
            {
                "title": "Overflowing Public Waste Bins near Karve Statue",
                "description": "Garbage has spilled over into the primary pedestrian walkway for two days.",
                "dept_code": "SAN",
                "ward_num": 2,
                "lat": 18.5020,
                "lng": 73.8150,
                "address": "Karve Rd, Kothrud, Pune 411038",
                "status": IssueStatus.SUBMITTED,
                "priority": IssuePriority.MEDIUM,
                "upvotes": 14,
                "media_url": "https://images.unsplash.com/photo-1530587191325-3db32d826c18?w=800&auto=format&fit=crop&q=60",
            },
            {
                "title": "Non-Functional Streetlights on Baner High Street",
                "description": "Entire stretch of 8 streetlights between Balewadi Phata and High Street is pitch dark at night.",
                "dept_code": "LIGHT",
                "ward_num": 4,
                "lat": 18.5601,
                "lng": 73.7885,
                "address": "Baner High St, Baner, Pune 411045",
                "status": IssueStatus.ASSIGNED,
                "priority": IssuePriority.MEDIUM,
                "upvotes": 35,
                "media_url": "https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=800&auto=format&fit=crop&q=60",
            },
            {
                "title": "High-Pressure Main Pipeline Leakage near Shaniwar Wada",
                "description": "Clean potable water continuously flooding the street near the Delhi Darwaza gate.",
                "dept_code": "WATER",
                "ward_num": 3,
                "lat": 18.5196,
                "lng": 73.8553,
                "address": "Shaniwar Peth, Kasba Peth, Pune 411030",
                "status": IssueStatus.RESOLVED,
                "priority": IssuePriority.EMERGENCY,
                "upvotes": 52,
                "media_url": "https://images.unsplash.com/photo-1584467735871-8e85353a8413?w=800&auto=format&fit=crop&q=60",
            },
        ]

        for s in sample_issues:
            existing_issue = db.query(Issue).filter(Issue.title == s["title"]).first()
            if not existing_issue and citizen_user:
                dept = departments_map.get(s["dept_code"])
                ward = wards_map.get(s["ward_num"])
                pt = ST_SetSRID(ST_Point(s["lng"], s["lat"]), 4326)
                
                sla = datetime.now(timezone.utc) + timedelta(hours=dept.sla_hours_default if dept else 24)
                
                issue = Issue(
                    reporter_id=citizen_user.user_id,
                    department_id=dept.department_id if dept else None,
                    ward_id=ward.ward_id if ward else None,
                    title=s["title"],
                    description=s["description"],
                    status=s["status"],
                    priority=s["priority"],
                    location=pt,
                    latitude=s["lat"],
                    longitude=s["lng"],
                    address_text=s["address"],
                    upvotes_count=s["upvotes"],
                    assigned_worker_id=worker_user.user_id if worker_user and s["status"] in [IssueStatus.IN_PROGRESS, IssueStatus.ASSIGNED] else None,
                    sla_deadline=sla,
                    resolved_at=datetime.now(timezone.utc) if s["status"] == IssueStatus.RESOLVED else None,
                )
                db.add(issue)
                db.commit()
                db.refresh(issue)

                # Add initial photo
                media = IssueMedia(
                    issue_id=issue.issue_id,
                    media_url=s["media_url"],
                    is_resolution_proof=False,
                    uploaded_latitude=s["lat"],
                    uploaded_longitude=s["lng"],
                )
                db.add(media)

                # Add timeline history
                tl = IssueTimeline(
                    issue_id=issue.issue_id,
                    actor_id=citizen_user.user_id,
                    previous_status=None,
                    new_status=s["status"],
                    comment="Initial civic complaint filed via citizen portal.",
                )
                db.add(tl)
                db.commit()
        print("✓ Realistic Pune civic complaints seeded.")

        # 7. Seed Public Scheme Polls
        admin_user = users_map.get(UserRole.DEPARTMENT_ADMIN) or users_map.get(UserRole.SUPER_ADMIN)
        if admin_user:
            existing_poll = db.query(SchemePoll).filter(SchemePoll.title.like("%Metro Feeder%")).first()
            if not existing_poll:
                poll = SchemePoll(
                    created_by=admin_user.user_id,
                    title="Proposed PMC Electric Feeder Bus Route: Kothrud Stand to Deccan Gymkhana",
                    description="The PMC Transport Division is planning a dedicated low-floor AC electric bus shuttle every 7 minutes connecting Paud Road to Deccan Gymkhana Metro station. We invite citizen feedback on route viability.",
                    target_ward_id=wards_map.get(2).ward_id if wards_map.get(2) else None,
                    status=PollStatus.ACTIVE,
                    start_time=datetime.now(timezone.utc),
                    end_time=datetime.now(timezone.utc) + timedelta(days=14),
                )
                db.add(poll)
                db.commit()
                db.refresh(poll)

                options = [
                    "Strongly Support (Frequency is key)",
                    "Support, but extend route to Karvenagar",
                    "Oppose (Prioritize fixing cycling paths instead)",
                ]
                counts = [142, 89, 21]
                for text_opt, count in zip(options, counts):
                    opt = PollOption(poll_id=poll.poll_id, option_text=text_opt, votes_count=count)
                    db.add(opt)
                db.commit()
                print("✓ Public Scheme Polls seeded.")

        # 8. Seed Citizen Proposals
        if citizen_user:
            existing_prop = db.query(CitizenProposal).filter(CitizenProposal.title.like("%FC Road%")).first()
            if not existing_prop:
                prop = CitizenProposal(
                    author_id=citizen_user.user_id,
                    ward_id=wards_map.get(1).ward_id if wards_map.get(1) else None,
                    title="Install Raised Tabletop Pedestrian Crosswalks on FC Road & JM Road",
                    proposal_body="Pedestrians face high vehicle speeds while crossing between Goodluck Cafe and Modern College. Raised tabletop crossings with solar-lit cat-eyes will calm traffic and make Deccan Gymkhana pedestrian-friendly.",
                    upvote_count=87,
                    government_response="PMC Road Department is inspecting traffic count at Goodluck Chowk; proposal submitted to the Urban Mobility Committee for tender.",
                    is_adopted=True,
                )
                db.add(prop)
                db.commit()
                print("✓ Citizen community proposals seeded.")

        print("\n Seeding completed successfully!")
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
