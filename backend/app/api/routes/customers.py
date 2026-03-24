from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional, Dict, Any, List

router = APIRouter()

# Import ML classifier
try:
    from app.services.ml_classifier import get_customer_classifier
    ML_CLASSIFIER_AVAILABLE = True
except ImportError:
    ML_CLASSIFIER_AVAILABLE = False

CUSTOMERS = [
    {"customer_id": "C001", "name": "Midwest Grain Co.",        "credit_rating": "A",   "industry": "Agriculture",      "annual_revenue_m": 85.5,  "yrs_in_business": 25, "existing_dll_exposure_m": 2.1},
    {"customer_id": "C002", "name": "Atlas Construction Group", "credit_rating": "BBB", "industry": "Construction",     "annual_revenue_m": 42.3,  "yrs_in_business": 12, "existing_dll_exposure_m": 1.5},
    {"customer_id": "C003", "name": "Regional Medical Center",  "credit_rating": "AA",  "industry": "Healthcare",       "annual_revenue_m": 320.0, "yrs_in_business": 45, "existing_dll_exposure_m": 8.2},
    {"customer_id": "C004", "name": "DataCore Technologies",    "credit_rating": "A",   "industry": "Technology",       "annual_revenue_m": 125.8, "yrs_in_business": 8,  "existing_dll_exposure_m": 3.5},
    {"customer_id": "C005", "name": "National Freight Lines",   "credit_rating": "A",   "industry": "Transportation",   "annual_revenue_m": 210.4, "yrs_in_business": 32, "existing_dll_exposure_m": 5.8},
    {"customer_id": "C006", "name": "SunVenture Energy LLC",    "credit_rating": "BBB", "industry": "Clean Energy",     "annual_revenue_m": 28.9,  "yrs_in_business": 5,  "existing_dll_exposure_m": 0.8},
    {"customer_id": "C007", "name": "DocuFlow Inc.",            "credit_rating": "BB",  "industry": "Office Equipment", "annual_revenue_m": 15.2,  "yrs_in_business": 3,  "existing_dll_exposure_m": 0.2},
    {"customer_id": "C008", "name": "Prairie Harvest Farms",    "credit_rating": "A",   "industry": "Agriculture",      "annual_revenue_m": 52.1,  "yrs_in_business": 18, "existing_dll_exposure_m": 1.8},
    {"customer_id": "C009", "name": "Vertex Infrastructure",    "credit_rating": "BBB", "industry": "Construction",     "annual_revenue_m": 68.7,  "yrs_in_business": 15, "existing_dll_exposure_m": 2.4},
    {"customer_id": "C010", "name": "ClearPath Diagnostics",    "credit_rating": "AA",  "industry": "Healthcare",       "annual_revenue_m": 95.3,  "yrs_in_business": 22, "existing_dll_exposure_m": 4.1},
]


def classify_customer_credit_ml(customer_data: Dict[str, Any]) -> Dict[str, Any]:
    """XGBoost ML-based credit rating classification with SHAP explainability."""
    if ML_CLASSIFIER_AVAILABLE:
        classifier = get_customer_classifier()
        prediction = classifier.predict(customer_data)
        return prediction
    else:
        # Fallback to rule-based
        return classify_customer_credit_rules(customer_data)


def classify_customer_credit_rules(customer_data: Dict[str, Any]) -> Dict[str, Any]:
    """Fallback rule-based credit rating classification."""
    revenue = customer_data.get("annual_revenue_m", 50)
    years = customer_data.get("yrs_in_business", 5)
    
    if revenue >= 200 and years >= 20:
        rating, conf = "AA", 0.80
    elif revenue >= 100 and years >= 10:
        rating, conf = "A", 0.75
    elif revenue >= 50 and years >= 5:
        rating, conf = "BBB", 0.70
    elif revenue >= 20:
        rating, conf = "BB", 0.65
    else:
        rating, conf = "B", 0.60
    
    return {
        "predicted_credit_rating": rating,
        "confidence": conf,
        "explanation": f"Rule-based: ${revenue}M revenue, {years} years in business",
        "top_factors": [
            {"feature": "annual_revenue_m", "value": revenue, "impact": "positive" if revenue >= 50 else "negative"},
            {"feature": "yrs_in_business", "value": years, "impact": "positive" if years >= 10 else "negative"},
        ],
    }


class CustomerCreate(BaseModel):
    name: str
    credit_rating: Optional[str] = None  # Optional - will use ML prediction if not provided
    industry: str
    annual_revenue_m: float = 0.0
    yrs_in_business: int = 1
    existing_dll_exposure_m: float = 0.0


class CustomerResponse(BaseModel):
    customer_id: str
    name: str
    credit_rating: str
    industry: str
    annual_revenue_m: float
    yrs_in_business: int
    existing_dll_exposure_m: float
    ml_prediction: Optional[Dict[str, Any]] = None


@router.get("/")
def list_customers():
    return CUSTOMERS


@router.post("/", response_model=CustomerResponse)
def create_customer(customer: CustomerCreate):
    """Create a new customer with XGBoost ML-based credit rating prediction and SHAP explanation."""
    max_id = max(int(c["customer_id"][1:]) for c in CUSTOMERS)
    new_id = f"C{max_id + 1:03d}"
    
    # Prepare customer data for ML prediction
    customer_data = {
        "customer_id": new_id,
        "name": customer.name,
        "industry": customer.industry,
        "annual_revenue_m": customer.annual_revenue_m,
        "yrs_in_business": customer.yrs_in_business,
        "existing_dll_exposure_m": customer.existing_dll_exposure_m,
    }
    
    # Get ML prediction with SHAP explanation
    ml_prediction = classify_customer_credit_ml(customer_data)
    
    # Use provided credit_rating or ML-predicted rating
    credit_rating = customer.credit_rating if customer.credit_rating else ml_prediction["predicted_credit_rating"]
    
    new_customer = {
        "customer_id": new_id,
        "name": customer.name,
        "credit_rating": credit_rating,
        "industry": customer.industry,
        "annual_revenue_m": customer.annual_revenue_m,
        "yrs_in_business": customer.yrs_in_business,
        "existing_dll_exposure_m": customer.existing_dll_exposure_m,
        "ml_prediction": ml_prediction,
    }
    
    # Store without ml_prediction for the list
    CUSTOMERS.append({k: v for k, v in new_customer.items() if k != "ml_prediction"})
    
    return new_customer


@router.post("/predict-credit")
def predict_customer_credit(customer_data: Dict[str, Any]) -> Dict[str, Any]:
    """Get ML credit rating prediction for a customer without creating it."""
    return classify_customer_credit_ml(customer_data)
