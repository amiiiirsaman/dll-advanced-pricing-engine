"""
Pricing Engine Routes — Core orchestrator endpoint
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from app.services.pricing_engine import evaluate_deal

router = APIRouter()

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
    # Build a unified lookup combining MOCK_DB seed + any dynamically added entities
    from app.api.routes.dealers import DEALERS
    from app.api.routes.customers import CUSTOMERS as CUST_LIST
    from app.api.routes.equipment import EQUIPMENT as EQUIP_LIST

    # Build full lookup dicts from live in-memory lists
    all_dealers   = {d["dealer_id"]: d for d in DEALERS}
    all_customers = {c["customer_id"]: c for c in CUST_LIST}
    all_equipment = {e["equip_id"]: e for e in EQUIP_LIST}

    # Seed IDs are D001-D010, C001-C010, E001-E010 (existing DLL relationships)
    SEED_DEALER_IDS   = {f"D{i:03d}" for i in range(1, 11)}
    SEED_CUSTOMER_IDS = {f"C{i:03d}" for i in range(1, 11)}

    dealer   = all_dealers.get(req.dealer_id)
    customer = all_customers.get(req.customer_id)
    equip    = all_equipment.get(req.equip_id)

    if not dealer or not customer or not equip:
        raise HTTPException(status_code=404, detail="Dealer, Customer, or Equipment not found.")

    # is_existing = True for seed entities (established DLL relationships)
    # is_existing = False for newly added entities via Add modal (new relationships)
    dealer_with_meta   = {**dealer,   "is_existing": req.dealer_id in SEED_DEALER_IDS}
    customer_with_meta = {**customer, "is_existing": req.customer_id in SEED_CUSTOMER_IDS}

    db_context = {"dealer": dealer_with_meta, "customer": customer_with_meta, "equipment": equip}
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
