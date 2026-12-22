# Pune Civic Pulse (CEP) — Two-Way Civic Engagement Platform

A full-stack, production-grade civic governance and two-way participatory democracy platform designed specifically for the **Pune Municipal Corporation (PMC)**.

---

## 🏛️ System Overview

1. **Geospatial Point-in-Polygon Engine (PostGIS):**
   - Automatically resolves citizen GPS coordinates (`ST_Contains`) into one of 6 administrative Pune wards:
     - **Ward 1:** Shivajinagar - Ghole Road
     - **Ward 2:** Kothrud - Bavdhan
     - **Ward 3:** Kasba Peth - Vishrambaug Wada
     - **Ward 4:** Aundh - Baner
     - **Ward 5:** Viman Nagar - Nagar Road
     - **Ward 6:** Hadapsar - Mundhwa

2. **Guaranteed Departmental SLA Timers:**
   - **Water Supply & Sewage:** 12 Hours Target SLA
   - **Solid Waste & Sanitation:** 24 Hours Target SLA
   - **Street Lighting & Electrical:** 24 Hours Target SLA
   - **Roads & Pavements:** 48 Hours Target SLA
   - Auto-escalates to Zonal Commissioner if resolution window breaches.

3. **Fraud-Proof Resolution Verification (<100m GPS Lock):**
   - Field operatives cannot mark tickets as closed without uploading photo proof taken physically within 100 meters of the reported location (`ST_DWithin` / Haversine distance verification).
   - Citizens have a **72-hour dispute window** to either confirm closure or challenge incomplete work.

4. **Participatory Scheme Polling & Community Ideas:**
   - Micro-democracy polling on municipal feeder bus routes, pedestrian crosswalks, and cycling lanes.
   - Citizen idea crowdsourcing with PMC departmental responses and committee adoption markers.

---

## 🚀 Quick Start Guide

### 1. Database & Cache (Docker Compose)
From the project root (`D:\CEP`):
```bash
docker compose up -d
```
Spins up:
- **PostgreSQL 16 + PostGIS 3.4** on port `5432` (`cep_pune_db`)
- **Redis 7** on port `6379`

---

### 2. Backend (FastAPI + GeoAlchemy2)
```bash
cd D:\CEP\backend
# Virtual environment is already configured in .venv:
.venv\Scripts\activate

# (Optional: If database container is running, seed initial wards, issues & accounts)
python -m app.data.seed_data

# Start FastAPI development server:
uvicorn app.main:app --reload --port 8000
```
Interactive API Swagger Docs: **[http://localhost:8000/docs](http://localhost:8000/docs)**

---

### 3. Frontend (Next.js PWA — Pune Civic Blue Theme)
```bash
cd D:\CEP\frontend
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 🔑 Pre-Seeded Demo Accounts (1-Click Login)

You can switch between these roles anytime in the UI via the **Role Switcher** in the navbar or on the **[Login Page](http://localhost:3000/login)**:

| Role | Name | Email | Password | What You Can Test |
| :--- | :--- | :--- | :--- | :--- |
| **Citizen** | Aarav Sharma | `citizen@pune.gov` | `CitizenDemo123!` | File reports, upvote issues, vote in scheme polls, confirm/dispute repairs. |
| **Field Worker** | Ramesh Shinde | `fieldworker@pune.gov` | `WorkerDemo123!` | Access assigned tickets, upload after-work photos with **100m GPS attestation**. |
| **Dept Admin** | Kavita Deshmukh | `admin.roads@pune.gov` | `AdminDemo123!` | Triage incoming tickets, override statuses, reassign contractors. |
| **Super Admin** | PMC Commissioner | `superadmin@pune.gov` | `SuperDemo123!` | View Pune Ward SLA leaderboard, track city KPIs, and invite new staff. |

---

## 📂 Project Structure

```
D:\CEP\
├── docker-compose.yml             # PostgreSQL 16 + PostGIS 3.4 + Redis 7
├── backend\
│   ├── app\
│   │   ├── main.py                # FastAPI entrypoint & CORS config
│   │   ├── core\                  # Config, Database engine, Security (JWT/Bcrypt)
│   │   ├── models\                # SQLAlchemy models (User, Ward, Dept, Issue, Timeline, Poll)
│   │   ├── schemas\               # Pydantic v2 validation models
│   │   ├── api\v1\                # REST endpoints (auth, issues, wards, depts, polls, admin)
│   │   ├── services\              # PostGIS routing, SLA timers, duplicate detection
│   │   └── data\
│   │       ├── pune_wards.geojson # 6 Pune administrative ward boundary polygons
│   │       └── seed_data.py       # Seed script with realistic Pune demo data
│   └── requirements.txt
└── frontend\
    ├── src\
    │   ├── app\                   # Next.js App Router (PWA ready)
    │   │   ├── page.tsx           # FixMyStreet-inspired Pune homepage
    │   │   ├── report\page.tsx    # Interactive complaint filing + auto-ward detection
    │   │   ├── issues\page.tsx    # All reports feed with search & ward filters
    │   │   ├── issues\[id]\       # Issue detail with before/after photos & dispute window
    │   │   ├── polls\page.tsx     # Public scheme voting with live percentage bars
    │   │   ├── proposals\page.tsx # Citizen proposals & official PMC responses
    │   │   ├── login\page.tsx     # Google OAuth & 1-click role switcher
    │   │   └── admin\page.tsx     # PMC Command Center with Ward SLA rankings & staff invite
    │   ├── components\            # Responsive Navbar & FixMyStreet-style 3-card Footer
    │   └── lib\                   # API client & Auth state context
    └── package.json
```
