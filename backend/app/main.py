import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.core.config import settings
from app.api.v1 import auth, issues, wards, departments, polls, proposals, admin, database_explorer

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Backend API for Pune Civic Engagement Platform (CEP) - PostGIS enabled civic reporting, SLA tracking, and public polling.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Permits Next.js dev server and mobile PWA
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static file serving for uploads (issue photos, proof of work)
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# Include API v1 Routers
app.include_router(auth.router, prefix=settings.API_V1_STR)
app.include_router(issues.router, prefix=settings.API_V1_STR)
app.include_router(wards.router, prefix=settings.API_V1_STR)
app.include_router(departments.router, prefix=settings.API_V1_STR)
app.include_router(polls.router, prefix=settings.API_V1_STR)
app.include_router(proposals.router, prefix=settings.API_V1_STR)
app.include_router(admin.router, prefix=settings.API_V1_STR)
app.include_router(database_explorer.router, prefix=settings.API_V1_STR)

@app.get("/")
def root():
    return {
        "platform": "Pune Civic Pulse - Two-Way Governance Platform",
        "jurisdiction": "Pune Municipal Corporation (PMC)",
        "status": "operational",
        "documentation": "/docs",
        "api_version": "v1",
    }

@app.get("/health")
def health():
    return {"status": "healthy"}
