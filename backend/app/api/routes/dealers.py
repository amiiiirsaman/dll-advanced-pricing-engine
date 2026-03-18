from fastapi import APIRouter
router = APIRouter()

DEALERS = [
    {"dealer_id": "D001", "name": "AgriPower Solutions",       "tier": "Tier 1", "segment": "Agriculture"},
    {"dealer_id": "D002", "name": "SiteForce Equipment",       "tier": "Tier 2", "segment": "Construction"},
    {"dealer_id": "D003", "name": "MedTech Finance Partners",  "tier": "Tier 1", "segment": "Healthcare"},
    {"dealer_id": "D004", "name": "TechCapital Group",         "tier": "Tier 2", "segment": "Technology"},
    {"dealer_id": "D005", "name": "FleetPro Leasing",          "tier": "Tier 1", "segment": "Transportation"},
    {"dealer_id": "D006", "name": "GreenCapital Finance",      "tier": "Tier 2", "segment": "Clean Energy"},
    {"dealer_id": "D007", "name": "PrintPro Capital",          "tier": "Tier 3", "segment": "Office Equipment"},
    {"dealer_id": "D008", "name": "HarvestTech Funding",       "tier": "Tier 1", "segment": "Agriculture"},
    {"dealer_id": "D009", "name": "BuildRight Capital",        "tier": "Tier 2", "segment": "Construction"},
    {"dealer_id": "D010", "name": "HealthFirst Equipment",     "tier": "Tier 1", "segment": "Healthcare"},
]

@router.get("/")
def list_dealers():
    return DEALERS
