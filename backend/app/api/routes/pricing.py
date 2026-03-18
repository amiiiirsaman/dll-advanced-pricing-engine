"""
Pricing Engine Routes — Core orchestrator endpoint
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from app.services.pricing_engine import evaluate_deal

router = APIRouter()

# Mock DB lookup (replace with real SQLAlchemy queries in production)
MOCK_DB = {
    "dealers": {
        "D001": {"name": "AgriPower Solutions",      "tier": "Tier 1", "segment": "Agriculture"},
        "D002": {"name": "SiteForce Equipment",      "tier": "Tier 2", "segment": "Construction"},
        "D003": {"name": "MedTech Finance Partners", "tier": "Tier 1", "segment": "Healthcare"},
        "D004": {"name": "TechCapital Group",        "tier": "Tier 2", "segment": "Technology"},
        "D005": {"name": "FleetPro Leasing",         "tier": "Tier 1", "segment": "Transportation"},
        "D006": {"name": "GreenCapital Finance",     "tier": "Tier 2", "segment": "Clean Energy"},
        "D007": {"name": "PrintPro Capital",         "tier": "Tier 3", "segment": "Office Equipment"},
        "D008": {"name": "HarvestTech Funding",      "tier": "Tier 1", "segment": "Agriculture"},
        "D009": {"name": "BuildRight Capital",       "tier": "Tier 2", "segment": "Construction"},
        "D010": {"name": "HealthFirst Equipment",    "tier": "Tier 1", "segment": "Healthcare"},
    },
    "customers": {
        "C001": {"name": "Midwest Grain Co.",        "credit_rating": "A"},
        "C002": {"name": "Atlas Construction Group", "credit_rating": "BBB"},
        "C003": {"name": "Regional Medical Center",  "credit_rating": "AA"},
        "C004": {"name": "DataCore Technologies",    "credit_rating": "A"},
        "C005": {"name": "National Freight Lines",   "credit_rating": "A"},
        "C006": {"name": "SunVenture Energy LLC",    "credit_rating": "BBB"},
        "C007": {"name": "DocuFlow Inc.",            "credit_rating": "BB"},
        "C008": {"name": "Prairie Harvest Farms",    "credit_rating": "A"},
        "C009": {"name": "Vertex Infrastructure",    "credit_rating": "BBB"},
        "C010": {"name": "ClearPath Diagnostics",    "credit_rating": "AA"},
    },
    "equipment": {
        "E001": {"name": "John Deere 8R Tractor",          "manufacturer": "John Deere"},
        "E002": {"name": "Caterpillar 320 Excavator",      "manufacturer": "Caterpillar"},
        "E003": {"name": "Siemens MAGNETOM MRI Scanner",   "manufacturer": "Siemens Healthineers"},
        "E004": {"name": "HPE ProLiant DL380 Server Rack", "manufacturer": "HPE"},
        "E005": {"name": "Kenworth T680 Semi-Truck",       "manufacturer": "Kenworth"},
        "E006": {"name": "SMA Sunny Tripower Solar Array", "manufacturer": "SMA Solar"},
        "E007": {"name": "Canon varioPRINT Production Press","manufacturer": "Canon"},
        "E008": {"name": "AGCO Fendt 900 Combine",         "manufacturer": "AGCO"},
        "E009": {"name": "Komatsu PC360 Excavator",        "manufacturer": "Komatsu"},
        "E010": {"name": "GE Voluson E10 Ultrasound",      "manufacturer": "GE Healthcare"},
    },
}

class EvaluateRequest(BaseModel):
    dealer_id:    str
    customer_id:  str
    equip_id:     str
    deal_size:    float
    term_months:  int
    deal_type:    str  # "Flow" or "Structured"
    advance_rate: Optional[float] = 0.78
    residual_value: Optional[float] = 0.25

@router.post("/evaluate")
async def evaluate(req: EvaluateRequest):
    dealer   = MOCK_DB["dealers"].get(req.dealer_id)
    customer = MOCK_DB["customers"].get(req.customer_id)
    equip    = MOCK_DB["equipment"].get(req.equip_id)

    if not dealer or not customer or not equip:
        raise HTTPException(status_code=404, detail="Dealer, Customer, or Equipment not found.")

    db_context = {"dealer": dealer, "customer": customer, "equipment": equip}
    result = await evaluate_deal(req.dict(), db_context)
    return result

@router.get("/demo/{scenario_label}")
async def get_demo_scenario(scenario_label: str):
    """Load a pre-seeded hero scenario by label for the demo."""
    import json, os
    path = os.path.join(os.path.dirname(__file__), "../../../../data/output/demo_scenarios.json")
    if not os.path.exists(path):
        raise HTTPException(status_code=404, detail="Demo scenarios file not found. Run data/generate_demo_data.py first.")
    with open(path) as f:
        scenarios = json.load(f)
    match = next((s for s in scenarios if s["label"] == scenario_label), None)
    if not match:
        raise HTTPException(status_code=404, detail=f"Scenario '{scenario_label}' not found.")
    return match
