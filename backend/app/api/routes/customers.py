from fastapi import APIRouter
router = APIRouter()

CUSTOMERS = [
    {"customer_id": "C001", "name": "Midwest Grain Co.",        "credit_rating": "A",   "industry": "Agriculture"},
    {"customer_id": "C002", "name": "Atlas Construction Group", "credit_rating": "BBB", "industry": "Construction"},
    {"customer_id": "C003", "name": "Regional Medical Center",  "credit_rating": "AA",  "industry": "Healthcare"},
    {"customer_id": "C004", "name": "DataCore Technologies",    "credit_rating": "A",   "industry": "Technology"},
    {"customer_id": "C005", "name": "National Freight Lines",   "credit_rating": "A",   "industry": "Transportation"},
    {"customer_id": "C006", "name": "SunVenture Energy LLC",    "credit_rating": "BBB", "industry": "Clean Energy"},
    {"customer_id": "C007", "name": "DocuFlow Inc.",            "credit_rating": "BB",  "industry": "Office Equipment"},
    {"customer_id": "C008", "name": "Prairie Harvest Farms",    "credit_rating": "A",   "industry": "Agriculture"},
    {"customer_id": "C009", "name": "Vertex Infrastructure",    "credit_rating": "BBB", "industry": "Construction"},
    {"customer_id": "C010", "name": "ClearPath Diagnostics",    "credit_rating": "AA",  "industry": "Healthcare"},
]

@router.get("/")
def list_customers():
    return CUSTOMERS
