"""
DLL Advanced Pricing Engine — FastAPI Backend
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import dealers, customers, equipment, pricing, hitl

app = FastAPI(
    title="DLL Advanced Pricing Engine API",
    description="AI-powered vendor finance pricing with AWS Bedrock agents",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175",
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(dealers.router,   prefix="/api/v1/dealers",   tags=["Dealers"])
app.include_router(customers.router, prefix="/api/v1/customers", tags=["Customers"])
app.include_router(equipment.router, prefix="/api/v1/equipment", tags=["Equipment"])
app.include_router(pricing.router,   prefix="/api/v1/pricing",   tags=["Pricing Engine"])
app.include_router(hitl.router,      prefix="/api/v1/hitl",      tags=["HITL Queue"])

@app.get("/health")
def health():
    return {"status": "ok", "service": "DLL Advanced Pricing Engine"}
