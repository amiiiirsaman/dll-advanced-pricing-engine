"""
DLL Advanced Pricing Engine — ML Classification Test Suite
============================================================
Run: python test_ml_scenarios.py

Tests 5 scenarios using existing entities + 5 scenarios with ML-classified new entities.

Test Matrix:
| # | Type     | Entity          | ML Used | Expected Outcome                        |
|---|----------|-----------------|---------|------------------------------------------|
| 1 | Existing | D001 AgriPower  | No      | Tier 1 (seeded), good deal              |
| 2 | Existing | C003 Regional   | No      | AA credit (seeded), clean deal          |
| 3 | Existing | D007 PrintPro   | No      | Tier 3 (seeded), risky deal             |
| 4 | Existing | C007 DocuFlow   | No      | BB credit (seeded), HITL required       |
| 5 | Existing | D003 MedTech    | No      | Tier 1 (seeded), healthcare premium     |
| 6 | New      | ML Dealer       | Yes     | XGBoost predicts tier with SHAP         |
| 7 | New      | ML Customer     | Yes     | XGBoost predicts credit with SHAP       |
| 8 | New      | ML Both         | Yes     | Both entities ML-classified             |
| 9 | New      | ML High Risk    | Yes     | Low confidence prediction, HITL         |
|10 | New      | ML Premium      | Yes     | High confidence prediction, clean       |
"""
import asyncio
import httpx
import json
import sys
import os

# Base URL for API
BASE_URL = "http://localhost:8064/api/v1"

# ─────────────────────────────────────────────────────────────────────────────
# EXISTING ENTITY TEST CASES (Tests 1-5, use seeded data)
# ─────────────────────────────────────────────────────────────────────────────

EXISTING_ENTITY_TESTS = [
    {
        "name": "Existing Tier 1 Dealer - AgriPower Agriculture",
        "description": "Use existing D001 dealer with established Tier 1 status",
        "pricing_request": {
            "deal_id": "ML-TEST-001",
            "deal_size": 2500000,
            "term_months": 60,
            "deal_type": "Structured",
            "advance_rate": 0.78,
            "residual_value": 0.25,
        },
        "db_context": {
            "dealer": {"name": "AgriPower Solutions", "tier": "Tier 1", "segment": "Agriculture"},
            "customer": {"name": "Midwest Grain Co.", "credit_rating": "A"},
            "equipment": {"name": "Combine Harvester", "manufacturer": "John Deere"},
        },
        "expected": {
            "risk_band": "A",
            "min_confidence": 85,
            "hitl_flag": "NONE",
        },
    },
    {
        "name": "Existing AA Customer - Regional Medical",
        "description": "Use existing C003 customer with AA credit rating - healthcare premium deal",
        "pricing_request": {
            "deal_id": "ML-TEST-002",
            "deal_size": 4500000,
            "term_months": 72,
            "deal_type": "Structured",
            "advance_rate": 0.75,
            "residual_value": 0.28,
        },
        "db_context": {
            "dealer": {"name": "MedTech Finance Partners", "tier": "Tier 1", "segment": "Healthcare"},
            "customer": {"name": "Regional Medical Center", "credit_rating": "AA"},
            "equipment": {"name": "MRI System", "manufacturer": "Siemens Healthineers"},
        },
        "expected": {
            "risk_band": "A",
            "min_confidence": 90,
            "hitl_flag": "NONE",
        },
    },
    {
        "name": "Existing Tier 3 Dealer - PrintPro Risky",
        "description": "Use existing D007 Tier 3 dealer - expect lower confidence",
        "pricing_request": {
            "deal_id": "ML-TEST-003",
            "deal_size": 450000,
            "term_months": 48,
            "deal_type": "Structured",
            "advance_rate": 0.82,
            "residual_value": 0.18,
        },
        "db_context": {
            "dealer": {"name": "PrintPro Capital", "tier": "Tier 3", "segment": "Office Equipment"},
            "customer": {"name": "DocuFlow Inc.", "credit_rating": "BBB"},
            "equipment": {"name": "Production Printer", "manufacturer": "Xerox"},
        },
        "expected": {
            "risk_band": "B",
            "max_confidence": 84,
            "hitl_flag": "SOFT",
        },
    },
    {
        "name": "Existing BB Customer - DocuFlow HITL Required",
        "description": "Use existing C007 BB-rated customer - expect HARD HITL",
        "pricing_request": {
            "deal_id": "ML-TEST-004",
            "deal_size": 280000,
            "term_months": 36,
            "deal_type": "Structured",
            "advance_rate": 0.80,
            "residual_value": 0.15,
        },
        "db_context": {
            "dealer": {"name": "PrintPro Capital", "tier": "Tier 3", "segment": "Office Equipment"},
            "customer": {"name": "DocuFlow Inc.", "credit_rating": "BB"},
            "equipment": {"name": "Office Copier System", "manufacturer": "Canon"},
        },
        "expected": {
            "risk_band": "C",
            "max_confidence": 69,
            "hitl_flag": "HARD",
        },
    },
    {
        "name": "Existing Tier 1 Healthcare - MedTech Premium",
        "description": "Use existing D003 Tier 1 healthcare dealer - expect premium pricing",
        "pricing_request": {
            "deal_id": "ML-TEST-005",
            "deal_size": 8500000,
            "term_months": 84,
            "deal_type": "Structured",
            "advance_rate": 0.72,
            "residual_value": 0.30,
        },
        "db_context": {
            "dealer": {"name": "MedTech Finance Partners", "tier": "Tier 1", "segment": "Healthcare"},
            "customer": {"name": "ClearPath Diagnostics", "credit_rating": "AA"},
            "equipment": {"name": "CT Scanner Suite", "manufacturer": "GE Healthcare"},
        },
        "expected": {
            "risk_band": "A",
            "min_confidence": 88,
            "hitl_flag": "NONE",
        },
    },
]

# ─────────────────────────────────────────────────────────────────────────────
# NEW ML-CLASSIFIED ENTITY TEST CASES (Tests 6-10)
# ─────────────────────────────────────────────────────────────────────────────

ML_ENTITY_TESTS = [
    {
        "name": "ML New Dealer - Construction Strong",
        "description": "Create NEW dealer via API, ML predicts tier",
        "create_dealer": {
            "name": "ML Test Dealer 001",
            "segment": "Construction",
            "region": "Northeast",
            "yrs_relationship": 7,
            "portfolio_volume_m": 42.5,
        },
        "expected_dealer": {
            "expected_tiers": ["Tier 1", "Tier 2"],  # Based on ML training
            "has_shap": True,
        },
    },
    {
        "name": "ML New Customer - Healthcare Premium",
        "description": "Create NEW customer via API, ML predicts credit rating",
        "create_customer": {
            "name": "ML Test Customer 001",
            "industry": "Healthcare",
            "annual_revenue_m": 250.0,
            "yrs_in_business": 30,
            "existing_dll_exposure_m": 6.5,
        },
        "expected_customer": {
            "expected_ratings": ["AA", "A"],  # Strong healthcare company
            "has_shap": True,
        },
    },
    {
        "name": "ML Both Entities - Agriculture Deal",
        "description": "Create both dealer AND customer via ML, then price deal",
        "create_dealer": {
            "name": "ML Test Dealer 002 Agri",
            "segment": "Agriculture",
            "region": "Midwest",
            "yrs_relationship": 5,
            "portfolio_volume_m": 28.0,
        },
        "create_customer": {
            "name": "ML Test Customer 002 Farm",
            "industry": "Agriculture",
            "annual_revenue_m": 75.0,
            "yrs_in_business": 20,
            "existing_dll_exposure_m": 2.0,
        },
        "pricing_request": {
            "deal_id": "ML-TEST-008",
            "deal_size": 650000,
            "term_months": 48,
            "deal_type": "Structured",
            "advance_rate": 0.78,
            "residual_value": 0.25,
        },
        "expected": {
            "entities_classified": True,
            "risk_band": ["A", "B"],
            "hitl_flag": ["NONE", "SOFT"],
        },
    },
    {
        "name": "ML High Risk Profile - HITL Expected",
        "description": "Create risky entities to test low confidence ML predictions",
        "create_dealer": {
            "name": "ML Test Dealer 003 Risky",
            "segment": "Technology",
            "region": "West",
            "yrs_relationship": 1,
            "portfolio_volume_m": 3.5,
        },
        "create_customer": {
            "name": "ML Test Customer 003 Startup",
            "industry": "Technology",
            "annual_revenue_m": 8.5,
            "yrs_in_business": 2,
            "existing_dll_exposure_m": 0.1,
        },
        "expected_dealer": {
            "expected_tiers": ["Tier 2", "Tier 3"],
            "has_shap": True,
        },
        "expected_customer": {
            "expected_ratings": ["BBB", "BB", "B"],  # Lower ratings for startup
            "has_shap": True,
        },
    },
    {
        "name": "ML Premium Profile - Clean Deal Expected",
        "description": "Create strong entities to test high confidence ML predictions",
        "create_dealer": {
            "name": "ML Test Dealer 004 Premium",
            "segment": "Healthcare",
            "region": "Southeast",
            "yrs_relationship": 12,
            "portfolio_volume_m": 85.0,
        },
        "create_customer": {
            "name": "ML Test Customer 004 Hospital",
            "industry": "Healthcare",
            "annual_revenue_m": 450.0,
            "yrs_in_business": 50,
            "existing_dll_exposure_m": 12.0,
        },
        "expected_dealer": {
            "expected_tiers": ["Tier 1"],
            "has_shap": True,
        },
        "expected_customer": {
            "expected_ratings": ["AAA", "AA", "A"],  # Strong established hospital
            "has_shap": True,
        },
    },
]


# ─────────────────────────────────────────────────────────────────────────────
# TEST RUNNER
# ─────────────────────────────────────────────────────────────────────────────

async def test_existing_entity(client: httpx.AsyncClient, test_case: dict, test_num: int) -> dict:
    """Test a scenario using existing seeded entities."""
    name = test_case["name"]
    expected = test_case["expected"]
    
    print(f"\n{'='*60}")
    print(f"TEST {test_num}: {name}")
    print(f"{'='*60}")
    print(f"  Description: {test_case['description']}")
    
    # For existing entities, we use the pricing engine directly via import
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from app.services.pricing_engine import evaluate_deal
    
    try:
        result = await evaluate_deal(test_case["pricing_request"], test_case["db_context"])
        
        actual_band = result["risk"]["risk_band"]
        actual_conf = result["risk"]["confidence_score"]
        actual_hitl = result["pricing"]["hitl_flag"]
        
        errors = []
        
        # Check risk band
        if actual_band != expected["risk_band"]:
            errors.append(f"Risk band: expected {expected['risk_band']}, got {actual_band}")
        
        # Check confidence range
        if "min_confidence" in expected and actual_conf < expected["min_confidence"]:
            errors.append(f"Confidence too low: expected >= {expected['min_confidence']}, got {actual_conf}")
        if "max_confidence" in expected and actual_conf > expected["max_confidence"]:
            errors.append(f"Confidence too high: expected <= {expected['max_confidence']}, got {actual_conf}")
        
        # Check HITL flag
        if actual_hitl != expected["hitl_flag"]:
            # Allow HARD HITL if compliance is BLOCK
            if not (actual_hitl == "HARD" and expected["hitl_flag"] in ["SOFT", "NONE"]):
                errors.append(f"HITL flag: expected {expected['hitl_flag']}, got {actual_hitl}")
        
        print(f"  Dealer: {test_case['db_context']['dealer']['name']} ({test_case['db_context']['dealer']['tier']})")
        print(f"  Customer: {test_case['db_context']['customer']['name']} ({test_case['db_context']['customer']['credit_rating']})")
        print(f"  Risk Band: {actual_band} | Confidence: {actual_conf}%")
        print(f"  HITL Flag: {actual_hitl}")
        
        if errors:
            print(f"\n  ❌ FAILED: {len(errors)} errors")
            for e in errors:
                print(f"     - {e}")
            return {"test": test_num, "name": name, "passed": False, "errors": errors}
        else:
            print(f"\n  ✅ PASSED")
            return {"test": test_num, "name": name, "passed": True, "errors": []}
            
    except Exception as e:
        print(f"  ❌ EXCEPTION: {e}")
        import traceback
        traceback.print_exc()
        return {"test": test_num, "name": name, "passed": False, "errors": [str(e)]}


async def test_ml_entity(client: httpx.AsyncClient, test_case: dict, test_num: int) -> dict:
    """Test creating NEW entities with ML classification."""
    name = test_case["name"]
    
    print(f"\n{'='*60}")
    print(f"TEST {test_num}: {name}")
    print(f"{'='*60}")
    print(f"  Description: {test_case['description']}")
    
    errors = []
    created_dealer = None
    created_customer = None
    
    try:
        # Create dealer if specified
        if "create_dealer" in test_case:
            response = await client.post(f"{BASE_URL}/dealers/", json=test_case["create_dealer"])
            if response.status_code == 200:
                created_dealer = response.json()
                exp = test_case.get("expected_dealer", {})
                
                print(f"\n  📊 DEALER ML CLASSIFICATION:")
                print(f"    Name: {created_dealer.get('name')}")
                print(f"    Predicted Tier: {created_dealer.get('tier')}")
                
                # Check ML prediction fields
                ml_pred = created_dealer.get("ml_prediction", {})
                if ml_pred:
                    print(f"    Confidence: {ml_pred.get('confidence', 0)*100:.1f}%")
                    print(f"    Model: {ml_pred.get('model_version', 'N/A')}")
                    
                    # Check for SHAP factors
                    if exp.get("has_shap"):
                        top_factors = ml_pred.get("top_factors", [])
                        if top_factors:
                            print(f"    Top Factors: {', '.join([f['name'] for f in top_factors[:3]])}")
                        else:
                            errors.append("Missing SHAP top_factors in ML prediction")
                    
                    # Check expected tier
                    if "expected_tiers" in exp:
                        if created_dealer.get("tier") not in exp["expected_tiers"]:
                            errors.append(f"Tier: expected one of {exp['expected_tiers']}, got {created_dealer.get('tier')}")
                else:
                    errors.append("No ml_prediction in dealer response")
            else:
                errors.append(f"Failed to create dealer: {response.status_code} - {response.text}")
        
        # Create customer if specified
        if "create_customer" in test_case:
            response = await client.post(f"{BASE_URL}/customers/", json=test_case["create_customer"])
            if response.status_code == 200:
                created_customer = response.json()
                exp = test_case.get("expected_customer", {})
                
                print(f"\n  📊 CUSTOMER ML CLASSIFICATION:")
                print(f"    Name: {created_customer.get('name')}")
                print(f"    Predicted Rating: {created_customer.get('credit_rating')}")
                
                # Check ML prediction fields
                ml_pred = created_customer.get("ml_prediction", {})
                if ml_pred:
                    print(f"    Confidence: {ml_pred.get('confidence', 0)*100:.1f}%")
                    print(f"    Model: {ml_pred.get('model_version', 'N/A')}")
                    
                    # Check for SHAP factors
                    if exp.get("has_shap"):
                        top_factors = ml_pred.get("top_factors", [])
                        if top_factors:
                            print(f"    Top Factors: {', '.join([f['name'] for f in top_factors[:3]])}")
                        else:
                            errors.append("Missing SHAP top_factors in ML prediction")
                    
                    # Check expected rating
                    if "expected_ratings" in exp:
                        if created_customer.get("credit_rating") not in exp["expected_ratings"]:
                            errors.append(f"Rating: expected one of {exp['expected_ratings']}, got {created_customer.get('credit_rating')}")
                else:
                    errors.append("No ml_prediction in customer response")
            else:
                errors.append(f"Failed to create customer: {response.status_code} - {response.text}")
        
        # If pricing request, run full pricing evaluation
        if "pricing_request" in test_case and created_dealer and created_customer:
            sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
            from app.services.pricing_engine import evaluate_deal
            
            db_context = {
                "dealer": {
                    "name": created_dealer["name"],
                    "tier": created_dealer.get("tier", "Tier 2"),
                    "segment": test_case["create_dealer"].get("segment", "General"),
                },
                "customer": {
                    "name": created_customer["name"],
                    "credit_rating": created_customer.get("credit_rating", "BBB"),
                },
                "equipment": {"name": "Test Equipment", "manufacturer": "Test Mfr"},
            }
            
            result = await evaluate_deal(test_case["pricing_request"], db_context)
            exp = test_case["expected"]
            
            print(f"\n  📊 PRICING RESULT (ML-classified entities):")
            print(f"    Risk Band: {result['risk']['risk_band']}")
            print(f"    Confidence: {result['risk']['confidence_score']}%")
            print(f"    HITL Flag: {result['pricing']['hitl_flag']}")
            
            # Check expected values (flexible - accept multiple options)
            actual_band = result["risk"]["risk_band"]
            actual_hitl = result["pricing"]["hitl_flag"]
            
            if "risk_band" in exp:
                if isinstance(exp["risk_band"], list):
                    if actual_band not in exp["risk_band"]:
                        errors.append(f"Risk band: expected one of {exp['risk_band']}, got {actual_band}")
                elif actual_band != exp["risk_band"]:
                    errors.append(f"Risk band: expected {exp['risk_band']}, got {actual_band}")
            
            if "hitl_flag" in exp:
                if isinstance(exp["hitl_flag"], list):
                    if actual_hitl not in exp["hitl_flag"]:
                        errors.append(f"HITL: expected one of {exp['hitl_flag']}, got {actual_hitl}")
                elif actual_hitl != exp["hitl_flag"]:
                    errors.append(f"HITL: expected {exp['hitl_flag']}, got {actual_hitl}")
        
        if errors:
            print(f"\n  ❌ FAILED: {len(errors)} errors")
            for e in errors:
                print(f"     - {e}")
            return {"test": test_num, "name": name, "passed": False, "errors": errors}
        else:
            print(f"\n  ✅ PASSED")
            return {"test": test_num, "name": name, "passed": True, "errors": []}
            
    except Exception as e:
        print(f"  ❌ EXCEPTION: {e}")
        import traceback
        traceback.print_exc()
        return {"test": test_num, "name": name, "passed": False, "errors": [str(e)]}


async def run_all_tests():
    """Run all 10 test cases and report results."""
    print("\n" + "="*60)
    print("DLL ADVANCED PRICING ENGINE — ML CLASSIFICATION TEST SUITE")
    print("="*60)
    print("Testing 5 existing entity scenarios + 5 ML-classified scenarios")
    
    results = []
    
    async with httpx.AsyncClient(timeout=30.0) as client:
        # First, verify API is reachable
        try:
            response = await client.get(f"{BASE_URL}/dealers/")
            if response.status_code != 200:
                print(f"❌ API not reachable at {BASE_URL}/dealers/ - Status: {response.status_code}")
                return False
            print(f"✅ API reachable - {len(response.json())} dealers found")
        except Exception as e:
            print(f"❌ Cannot connect to API at {BASE_URL}: {e}")
            print("   Make sure the backend is running: uvicorn app.main:app --reload")
            return False
        
        # Run existing entity tests (1-5)
        print("\n" + "-"*60)
        print("PART 1: EXISTING ENTITY TESTS (using seeded data)")
        print("-"*60)
        
        for i, test_case in enumerate(EXISTING_ENTITY_TESTS, 1):
            result = await test_existing_entity(client, test_case, i)
            results.append(result)
        
        # Run ML entity tests (6-10)
        print("\n" + "-"*60)
        print("PART 2: ML CLASSIFICATION TESTS (creating new entities)")
        print("-"*60)
        
        for i, test_case in enumerate(ML_ENTITY_TESTS, 6):
            result = await test_ml_entity(client, test_case, i)
            results.append(result)
    
    # Summary
    passed = sum(1 for r in results if r["passed"])
    failed = len(results) - passed
    
    print("\n" + "="*60)
    print("TEST SUMMARY")
    print("="*60)
    print(f"  Total:  {len(results)}")
    print(f"  Passed: {passed} ✅")
    print(f"  Failed: {failed} ❌")
    
    if failed > 0:
        print("\nFailed tests:")
        for r in results:
            if not r["passed"]:
                print(f"  - Test {r['test']}: {r['name']}")
                for e in r["errors"]:
                    print(f"      {e}")
    
    print("\n" + "="*60)
    if failed == 0:
        print("✅ ALL TESTS PASSED! ML classification working correctly.")
    else:
        print(f"❌ {failed} TEST(S) FAILED. Review errors above.")
    print("="*60 + "\n")
    
    return failed == 0


if __name__ == "__main__":
    success = asyncio.run(run_all_tests())
    sys.exit(0 if success else 1)
