from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional, Dict, Any, List

router = APIRouter()

# Import ML classifier
try:
    from app.services.ml_classifier import get_dealer_classifier
    ML_CLASSIFIER_AVAILABLE = True
except ImportError:
    ML_CLASSIFIER_AVAILABLE = False

DEALERS = [
    {"dealer_id": "D001", "name": "AgriPower Solutions",       "tier": "Tier 1", "segment": "Agriculture",      "region": "Midwest",   "yrs_relationship": 8,  "portfolio_volume_m": 45.2},
    {"dealer_id": "D002", "name": "SiteForce Equipment",       "tier": "Tier 2", "segment": "Construction",     "region": "Northeast", "yrs_relationship": 4,  "portfolio_volume_m": 22.1},
    {"dealer_id": "D003", "name": "MedTech Finance Partners",  "tier": "Tier 1", "segment": "Healthcare",       "region": "West",      "yrs_relationship": 12, "portfolio_volume_m": 78.5},
    {"dealer_id": "D004", "name": "TechCapital Group",         "tier": "Tier 2", "segment": "Technology",       "region": "West",      "yrs_relationship": 3,  "portfolio_volume_m": 18.3},
    {"dealer_id": "D005", "name": "FleetPro Leasing",          "tier": "Tier 1", "segment": "Transportation",   "region": "Southeast", "yrs_relationship": 10, "portfolio_volume_m": 62.8},
    {"dealer_id": "D006", "name": "GreenCapital Finance",      "tier": "Tier 2", "segment": "Clean Energy",     "region": "Southwest", "yrs_relationship": 2,  "portfolio_volume_m": 12.4},
    {"dealer_id": "D007", "name": "PrintPro Capital",          "tier": "Tier 3", "segment": "Office Equipment", "region": "Midwest",   "yrs_relationship": 1,  "portfolio_volume_m": 5.1},
    {"dealer_id": "D008", "name": "HarvestTech Funding",       "tier": "Tier 1", "segment": "Agriculture",      "region": "Central",   "yrs_relationship": 7,  "portfolio_volume_m": 38.9},
    {"dealer_id": "D009", "name": "BuildRight Capital",        "tier": "Tier 2", "segment": "Construction",     "region": "Northeast", "yrs_relationship": 5,  "portfolio_volume_m": 28.6},
    {"dealer_id": "D010", "name": "HealthFirst Equipment",     "tier": "Tier 1", "segment": "Healthcare",       "region": "Southeast", "yrs_relationship": 9,  "portfolio_volume_m": 55.2},
]


def classify_dealer_tier_ml(dealer_data: Dict[str, Any]) -> Dict[str, Any]:
    """XGBoost ML-based tier classification with SHAP explainability."""
    if ML_CLASSIFIER_AVAILABLE:
        classifier = get_dealer_classifier()
        prediction = classifier.predict(dealer_data)
        return prediction
    else:
        # Fallback to rule-based
        return classify_dealer_tier_rules(dealer_data)


def classify_dealer_tier_rules(dealer_data: Dict[str, Any]) -> Dict[str, Any]:
    """Fallback rule-based tier classification."""
    yrs = dealer_data.get("yrs_relationship", 1)
    volume = dealer_data.get("portfolio_volume_m", 0)
    
    if yrs >= 6 and volume >= 30:
        tier, conf = "Tier 1", 0.85
    elif yrs >= 2 and volume >= 10:
        tier, conf = "Tier 2", 0.75
    else:
        tier, conf = "Tier 3", 0.70
    
    return {
        "predicted_tier": tier,
        "confidence": conf,
        "explanation": f"Rule-based: {yrs} years relationship, ${volume}M portfolio",
        "top_factors": [
            {"feature": "yrs_relationship", "value": yrs, "impact": "positive" if yrs >= 5 else "negative"},
            {"feature": "portfolio_volume_m", "value": volume, "impact": "positive" if volume >= 20 else "negative"},
        ],
    }


class DealerCreate(BaseModel):
    name: str
    segment: str
    region: str
    yrs_relationship: int = 1
    portfolio_volume_m: float = 0.0
    tier: Optional[str] = None


class DealerResponse(BaseModel):
    dealer_id: str
    name: str
    tier: str
    segment: str
    region: str
    yrs_relationship: int
    portfolio_volume_m: float
    ml_prediction: Optional[Dict[str, Any]] = None


@router.get("/")
def list_dealers():
    return DEALERS


@router.post("/", response_model=DealerResponse)
def create_dealer(dealer: DealerCreate):
    """Create a new dealer with XGBoost ML-based tier classification and SHAP explanation."""
    max_id = max(int(d["dealer_id"][1:]) for d in DEALERS)
    new_id = f"D{max_id + 1:03d}"
    
    # Prepare dealer data for ML prediction
    dealer_data = {
        "dealer_id": new_id,
        "name": dealer.name,
        "segment": dealer.segment,
        "region": dealer.region,
        "yrs_relationship": dealer.yrs_relationship,
        "portfolio_volume_m": dealer.portfolio_volume_m,
    }
    
    # Get ML prediction with SHAP explanation
    ml_prediction = classify_dealer_tier_ml(dealer_data)
    
    # Use provided tier or ML-predicted tier
    tier = dealer.tier if dealer.tier else ml_prediction["predicted_tier"]
    
    new_dealer = {
        "dealer_id": new_id,
        "name": dealer.name,
        "tier": tier,
        "segment": dealer.segment,
        "region": dealer.region,
        "yrs_relationship": dealer.yrs_relationship,
        "portfolio_volume_m": dealer.portfolio_volume_m,
        "ml_prediction": ml_prediction,
    }
    
    # Store without ml_prediction for the list
    DEALERS.append({k: v for k, v in new_dealer.items() if k != "ml_prediction"})
    
    return new_dealer


@router.post("/predict-tier")
def predict_dealer_tier(dealer_data: Dict[str, Any]) -> Dict[str, Any]:
    """Get ML tier prediction for a dealer without creating it."""
    return classify_dealer_tier_ml(dealer_data)
