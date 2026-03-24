"""
DLL Advanced Pricing Engine — 7-Agent Pipeline Test Suite
==========================================================
Run: python test_7_agents.py
Verifies all 7 agents execute correctly across 20 test scenarios.

Agent Pipeline:
  1. Data Intelligence (LLM)     - Validates/enriches deal data
  2. Risk Intelligence (4 ML)    - Payment Behavior, Residual, Dealer Health, Market Risk
  3. Market Pricing (Math)       - Rate calculations with ML adjustments
  4. Scenario Optimizer (LLM)    - Parallel (4x) for Structured
  5. Compliance Policy (LLM)     - Policy checks
  6. Insight Narrative (LLM)     - AI narratives
  7. HITL Escalation (LLM)       - Conditional if conf < 85%

ML Models (Agent 2):
  - Payment Behavior Model: Customer payment reliability scoring
  - Equipment Residual Model: Depreciation/residual prediction
  - Dealer Health Model: Dynamic dealer risk assessment
  - Market-Adjusted Risk: Combined PD/LGD with macro factors

Test Matrix:
| # | Deal Type  | Credit | Expected Band | Conf% | Scenarios | Compliance | HITL |
|---|------------|--------|---------------|-------|-----------|------------|------|
| 1 | Structured | AAA    | A             | 95    | 4         | PASS       | NONE |
| 2 | Structured | BBB    | B             | ~80   | 4         | PASS       | SOFT |
| 3 | Structured | BB     | C             | ~62   | 4         | WARN       | HARD |
| 4 | Flow       | AA     | A             | ~93   | SKIP      | PASS       | NONE |
| 5 | Flow       | BB     | C             | ~62   | SKIP      | WARN       | HARD |
| 6 | Structured | B      | C             | ~50   | 4         | BLOCK      | HARD |
| 7 | Structured | A      | A             | ~90   | 4         | PASS       | NONE |
| 8 | Flow       | BBB    | B             | ~80   | SKIP      | PASS       | SOFT |
| 9 | Structured | AA     | A (Tier3)     | ~85   | 4         | PASS       | SOFT |
|10 | Structured | BBB    | B (high adv)  | ~80   | 4         | WARN       | SOFT |

Entity Combination Tests (11-20):
| # | Customer      | Dealer        | Equipment     | Notes                          |
|---|---------------|---------------|---------------|--------------------------------|
|11 | NEW (BBB)     | Tier 1 exist  | Tractor       | New cust + established dealer  |
|12 | Exist (A)     | NEW Tier 3    | MRI           | Old cust + new dealer penalty  |
|13 | NEW (BB)      | NEW Tier 3    | NEW equip     | Triple new = lowest conf       |
|14 | Exist (AA)    | Tier 1        | Diff class    | Existing relationship          |
|15 | NEW (A) Flow  | Tier 2        | Server        | Flow deal new customer         |
|16 | NEW (BBB)     | Tier 1        | Excavator     | New cust offset by dealer      |
|17 | NEW (AA) $5M  | Tier 2        | Solar         | High value new customer        |
|18 | NEW (AA)      | NEW Tier 3    | Ultrasound    | Edge case ~85% threshold       |
|19 | Exist (A)     | Tier 2        | NEW equip     | New equipment only             |
|20 | NEW (B)       | NEW Tier 3    | NEW + aggr    | Worst case scenario            |
"""
import asyncio
import json
import sys
import os

# Add backend to path for imports
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.services.pricing_engine import evaluate_deal

# ─────────────────────────────────────────────────────────────────────────────
# TEST PAYLOADS (10 scenarios)
# ─────────────────────────────────────────────────────────────────────────────

TEST_CASES = [
    # Test 1: Structured AAA → Band A, 95% conf, 4 scenarios, PASS, NONE
    {
        "name": "Structured AAA - Clean Deal",
        "payload": {
            "deal_id": "TEST-001",
            "deal_size": 3200000,
            "term_months": 60,
            "deal_type": "Structured",
            "advance_rate": 0.78,
            "residual_value": 0.25,
        },
        "db_context": {
            "dealer": {"name": "Premium Equipment Co", "tier": "Tier 1", "segment": "Healthcare"},
            "customer": {"name": "Major Hospital System", "credit_rating": "AAA"},
            "equipment": {"name": "MRI Scanner", "manufacturer": "Siemens"},
        },
        "expected": {
            "risk_band": "A",
            "min_confidence": 90,
            "scenarios_count": 4,
            "compliance_status": ["PASS", "WARN"],  # Accept either
            "hitl_flag": "NONE",
            "agent4_executed": True,
            "agent7_skipped": True,
        },
    },
    # Test 2: Structured BBB → Band B, ~80% conf, 4 scenarios, PASS, SOFT
    {
        "name": "Structured BBB - Soft HITL",
        "payload": {
            "deal_id": "TEST-002",
            "deal_size": 1500000,
            "term_months": 48,
            "deal_type": "Structured",
            "advance_rate": 0.80,
            "residual_value": 0.22,
        },
        "db_context": {
            "dealer": {"name": "Mid-Market Dealer", "tier": "Tier 2", "segment": "Construction"},
            "customer": {"name": "Regional Builder Inc", "credit_rating": "BBB"},
            "equipment": {"name": "Excavator", "manufacturer": "Caterpillar"},
        },
        "expected": {
            "risk_band": "B",
            "max_confidence": 84,
            "scenarios_count": 4,
            "compliance_status": ["PASS", "WARN"],
            "hitl_flag": "SOFT",
            "agent4_executed": True,
            "agent7_skipped": False,
        },
    },
    # Test 3: Structured BB → Band C, ~62% conf, WARN, HARD
    {
        "name": "Structured BB - Hard HITL",
        "payload": {
            "deal_id": "TEST-003",
            "deal_size": 850000,
            "term_months": 72,
            "deal_type": "Structured",
            "advance_rate": 0.82,
            "residual_value": 0.20,
        },
        "db_context": {
            "dealer": {"name": "Small Dealer LLC", "tier": "Tier 3", "segment": "Office Equipment"},
            "customer": {"name": "Startup Tech Co", "credit_rating": "BB"},
            "equipment": {"name": "Print Production System", "manufacturer": "Canon"},
        },
        "expected": {
            "risk_band": "C",
            "max_confidence": 69,
            "scenarios_count": 4,
            "compliance_status": ["WARN", "BLOCK"],
            "hitl_flag": "HARD",
            "agent4_executed": True,
            "agent7_skipped": False,
        },
    },
    # Test 4: Flow AA → Band A, ~93% conf, SKIP scenarios, PASS, NONE
    {
        "name": "Flow AA - Clean No Scenarios",
        "payload": {
            "deal_id": "TEST-004",
            "deal_size": 195000,
            "term_months": 36,
            "deal_type": "Flow",
            "advance_rate": 0.78,
            "residual_value": 0.25,
        },
        "db_context": {
            "dealer": {"name": "Trusted Partner Dealer", "tier": "Tier 1", "segment": "Agriculture"},
            "customer": {"name": "Large Farm Corp", "credit_rating": "AA"},
            "equipment": {"name": "Combine Harvester", "manufacturer": "John Deere"},
        },
        "expected": {
            "risk_band": "A",
            "min_confidence": 90,
            "scenarios_count": 0,
            "compliance_status": ["PASS", "WARN"],
            "hitl_flag": "NONE",
            "agent4_executed": False,
            "agent7_skipped": True,
        },
    },
    # Test 5: Flow BB → Band C, ~62% conf, SKIP scenarios, WARN, HARD
    {
        "name": "Flow BB - Hard HITL No Scenarios",
        "payload": {
            "deal_id": "TEST-005",
            "deal_size": 125000,
            "term_months": 48,
            "deal_type": "Flow",
            "advance_rate": 0.78,
            "residual_value": 0.25,
        },
        "db_context": {
            "dealer": {"name": "New Dealer Shop", "tier": "Tier 3", "segment": "Technology"},
            "customer": {"name": "Small Business LLC", "credit_rating": "BB"},
            "equipment": {"name": "Server Rack", "manufacturer": "Dell"},
        },
        "expected": {
            "risk_band": "C",
            "max_confidence": 69,
            "scenarios_count": 0,
            "compliance_status": ["PASS", "WARN", "BLOCK"],
            "hitl_flag": "HARD",
            "agent4_executed": False,
            "agent7_skipped": False,
        },
    },
    # Test 6: Structured B → Band C, ~50% conf, BLOCK, HARD
    {
        "name": "Structured B - Block Compliance",
        "payload": {
            "deal_id": "TEST-006",
            "deal_size": 2100000,
            "term_months": 84,
            "deal_type": "Structured",
            "advance_rate": 0.85,
            "residual_value": 0.15,
        },
        "db_context": {
            "dealer": {"name": "Marginal Dealer Inc", "tier": "Tier 3", "segment": "Transportation"},
            "customer": {"name": "Distressed Trucking Co", "credit_rating": "B"},
            "equipment": {"name": "Semi Truck Fleet", "manufacturer": "Volvo"},
        },
        "expected": {
            "risk_band": "C",
            "max_confidence": 55,
            "scenarios_count": 4,
            "compliance_status": ["WARN", "BLOCK"],
            "hitl_flag": "HARD",
            "agent4_executed": True,
            "agent7_skipped": False,
        },
    },
    # Test 7: Structured A → Band A, ~90% conf, PASS, NONE
    {
        "name": "Structured A - Standard Clean",
        "payload": {
            "deal_id": "TEST-007",
            "deal_size": 1800000,
            "term_months": 60,
            "deal_type": "Structured",
            "advance_rate": 0.75,
            "residual_value": 0.28,
        },
        "db_context": {
            "dealer": {"name": "Established Dealer Corp", "tier": "Tier 1", "segment": "Clean Energy"},
            "customer": {"name": "Solar Farm Holdings", "credit_rating": "A"},
            "equipment": {"name": "Solar Panel Array", "manufacturer": "SunPower"},
        },
        "expected": {
            "risk_band": "A",
            "min_confidence": 85,
            "scenarios_count": 4,
            "compliance_status": ["PASS", "WARN"],
            "hitl_flag": "NONE",
            "agent4_executed": True,
            "agent7_skipped": True,
        },
    },
    # Test 8: Flow BBB → Band B, ~80% conf, SKIP scenarios, PASS, SOFT
    {
        "name": "Flow BBB - Soft HITL No Scenarios",
        "payload": {
            "deal_id": "TEST-008",
            "deal_size": 280000,
            "term_months": 48,
            "deal_type": "Flow",
            "advance_rate": 0.78,
            "residual_value": 0.25,
        },
        "db_context": {
            "dealer": {"name": "Regional Equipment Sales", "tier": "Tier 2", "segment": "Agriculture"},
            "customer": {"name": "Family Farm Inc", "credit_rating": "BBB"},
            "equipment": {"name": "Tractor", "manufacturer": "John Deere"},
        },
        "expected": {
            "risk_band": "B",
            "max_confidence": 84,
            "scenarios_count": 0,
            "compliance_status": ["PASS", "WARN"],
            "hitl_flag": "SOFT",
            "agent4_executed": False,
            "agent7_skipped": False,
        },
    },
    # Test 9: Structured AA Tier3 → Band A, ~85% conf (edge case), PASS, SOFT
    {
        "name": "Structured AA Tier3 - Edge HITL",
        "payload": {
            "deal_id": "TEST-009",
            "deal_size": 1200000,
            "term_months": 60,
            "deal_type": "Structured",
            "advance_rate": 0.78,
            "residual_value": 0.25,
        },
        "db_context": {
            "dealer": {"name": "New Dealer Startup", "tier": "Tier 3", "segment": "Healthcare"},
            "customer": {"name": "Medical Practice Group", "credit_rating": "AA"},
            "equipment": {"name": "Diagnostic Equipment", "manufacturer": "GE Healthcare"},
        },
        "expected": {
            "risk_band": "A",
            "max_confidence": 89,  # AA base=93, Tier3=-8 → 85
            "scenarios_count": 4,
            "compliance_status": ["PASS", "WARN"],
            "hitl_flag": "SOFT",
            "agent4_executed": True,
            "agent7_skipped": False,
        },
    },
    # Test 10: Structured BBB high advance → Band B, WARN (advance > 90% cap), SOFT
    {
        "name": "Structured BBB High Advance - Compliance Warn",
        "payload": {
            "deal_id": "TEST-010",
            "deal_size": 950000,
            "term_months": 48,
            "deal_type": "Structured",
            "advance_rate": 0.92,  # Exceeds 90% cap → should trigger WARN or BLOCK
            "residual_value": 0.10,
        },
        "db_context": {
            "dealer": {"name": "Aggressive Dealer LLC", "tier": "Tier 2", "segment": "Construction"},
            "customer": {"name": "Infrastructure Corp", "credit_rating": "BBB"},
            "equipment": {"name": "Crane System", "manufacturer": "Liebherr"},
        },
        "expected": {
            "risk_band": "B",
            "max_confidence": 84,
            "scenarios_count": 4,
            "compliance_status": ["WARN", "BLOCK"],  # High advance should trigger
            "hitl_flag": "SOFT",  # May become HARD if BLOCK
            "agent4_executed": True,
            "agent7_skipped": False,
        },
    },
    
    # =========================================================================
    # ENTITY COMBINATION TESTS (11-20): New/Existing Customer, Dealer, Equipment
    # =========================================================================
    
    # Test 11: NEW Customer (BBB) + Existing Tier 1 Dealer → Band B, SOFT
    {
        "name": "NEW Customer + Established Dealer",
        "payload": {
            "deal_id": "TEST-011",
            "deal_size": 450000,
            "term_months": 48,
            "deal_type": "Structured",
            "advance_rate": 0.78,
            "residual_value": 0.25,
        },
        "db_context": {
            "dealer": {"name": "AgriPower Solutions", "tier": "Tier 1", "segment": "Agriculture"},
            "customer": {"name": "First Time Farms LLC", "credit_rating": "BBB", "is_existing": False},
            "equipment": {"name": "John Deere 8R Tractor", "manufacturer": "John Deere"},
        },
        "expected": {
            "risk_band": "B",
            "max_confidence": 88,  # BBB=80 + Tier1=+4 = 84
            "scenarios_count": 4,
            "compliance_status": ["PASS", "WARN"],
            "hitl_flag": "SOFT",
            "agent4_executed": True,
            "agent7_skipped": False,
        },
    },
    # Test 12: Existing Customer (A) + NEW Tier 3 Dealer → Band A, SOFT (dealer penalty)
    {
        "name": "Existing Customer + NEW Dealer",
        "payload": {
            "deal_id": "TEST-012",
            "deal_size": 2800000,
            "term_months": 60,
            "deal_type": "Structured",
            "advance_rate": 0.75,
            "residual_value": 0.25,
        },
        "db_context": {
            "dealer": {"name": "BrandNew Medical Leasing", "tier": "Tier 3", "segment": "Healthcare"},
            "customer": {"name": "Regional Medical Center", "credit_rating": "A", "is_existing": True},
            "equipment": {"name": "Siemens MAGNETOM MRI", "manufacturer": "Siemens"},
        },
        "expected": {
            "risk_band": "A",
            "max_confidence": 86,  # A=90 - Tier3=-8 + existing=+2 = 84
            "scenarios_count": 4,
            "compliance_status": ["PASS", "WARN"],
            "hitl_flag": "SOFT",
            "agent4_executed": True,
            "agent7_skipped": False,
        },
    },
    # Test 13: Triple NEW (customer + dealer + equipment) → Band C, HARD
    {
        "name": "Triple NEW - Lowest Confidence",
        "payload": {
            "deal_id": "TEST-013",
            "deal_size": 750000,
            "term_months": 60,
            "deal_type": "Structured",
            "advance_rate": 0.80,
            "residual_value": 0.20,
        },
        "db_context": {
            "dealer": {"name": "Startup Equipment Finance", "tier": "Tier 3", "segment": "Technology"},
            "customer": {"name": "Unknown Tech Startup", "credit_rating": "BB", "is_existing": False},
            "equipment": {"name": "Quantum Computing Array", "manufacturer": "IBM Quantum"},
        },
        "expected": {
            "risk_band": "C",
            "max_confidence": 58,  # BB=62 - Tier3=-8 = 54
            "scenarios_count": 4,
            "compliance_status": ["WARN", "BLOCK"],
            "hitl_flag": "HARD",
            "agent4_executed": True,
            "agent7_skipped": False,
        },
    },
    # Test 14: Existing Customer (AA) + Tier 1 + Different Equipment Class → Band A, NONE
    {
        "name": "Existing Relationship - Different Equipment",
        "payload": {
            "deal_id": "TEST-014",
            "deal_size": 1500000,
            "term_months": 48,
            "deal_type": "Structured",
            "advance_rate": 0.75,
            "residual_value": 0.30,
        },
        "db_context": {
            "dealer": {"name": "FleetPro Leasing", "tier": "Tier 1", "segment": "Transportation"},
            "customer": {"name": "National Freight Lines", "credit_rating": "AA", "is_existing": True},
            "equipment": {"name": "Solar Panel Array", "manufacturer": "SunPower"},  # Different class
        },
        "expected": {
            "risk_band": "A",
            "min_confidence": 93,  # AA=93 + Tier1=+4 = 97 (capped)
            "scenarios_count": 4,
            "compliance_status": ["PASS", "WARN"],
            "hitl_flag": "NONE",
            "agent4_executed": True,
            "agent7_skipped": True,
        },
    },
    # Test 15: NEW Customer (A) Flow Deal → Band A, NONE (good credit flow)
    {
        "name": "NEW Customer Flow Deal - Good Credit",
        "payload": {
            "deal_id": "TEST-015",
            "deal_size": 180000,
            "term_months": 36,
            "deal_type": "Flow",
            "advance_rate": 0.78,
            "residual_value": 0.25,
        },
        "db_context": {
            "dealer": {"name": "TechCapital Group", "tier": "Tier 2", "segment": "Technology"},
            "customer": {"name": "First Time Tech Corp", "credit_rating": "A", "is_existing": False},
            "equipment": {"name": "HPE ProLiant Server", "manufacturer": "HPE"},
        },
        "expected": {
            "risk_band": "A",
            "min_confidence": 85,  # A=90, no Tier boost
            "scenarios_count": 0,  # Flow = no scenarios
            "compliance_status": ["PASS", "WARN"],
            "hitl_flag": "NONE",
            "agent4_executed": False,
            "agent7_skipped": True,
        },
    },
    # Test 16: NEW Customer (BBB) + Tier 1 Dealer → Band B, SOFT (dealer offsets)
    {
        "name": "NEW Customer - Tier 1 Dealer Offset",
        "payload": {
            "deal_id": "TEST-016",
            "deal_size": 680000,
            "term_months": 48,
            "deal_type": "Structured",
            "advance_rate": 0.78,
            "residual_value": 0.22,
        },
        "db_context": {
            "dealer": {"name": "SiteForce Equipment", "tier": "Tier 1", "segment": "Construction"},
            "customer": {"name": "NewBuild Construction LLC", "credit_rating": "BBB", "is_existing": False},
            "equipment": {"name": "Caterpillar 320 Excavator", "manufacturer": "Caterpillar"},
        },
        "expected": {
            "risk_band": "B",
            "max_confidence": 88,  # BBB=80 + Tier1=+4 = 84
            "scenarios_count": 4,
            "compliance_status": ["PASS", "WARN"],
            "hitl_flag": "SOFT",
            "agent4_executed": True,
            "agent7_skipped": False,
        },
    },
    # Test 17: NEW Customer (AA) High Value $5M → Band A, NONE/SOFT
    {
        "name": "NEW Customer - High Value Deal",
        "payload": {
            "deal_id": "TEST-017",
            "deal_size": 5200000,
            "term_months": 72,
            "deal_type": "Structured",
            "advance_rate": 0.75,
            "residual_value": 0.28,
        },
        "db_context": {
            "dealer": {"name": "GreenCapital Finance", "tier": "Tier 2", "segment": "Clean Energy"},
            "customer": {"name": "FirstSolar Ventures", "credit_rating": "AA", "is_existing": False},
            "equipment": {"name": "Utility Scale Solar Array", "manufacturer": "SMA Solar"},
        },
        "expected": {
            "risk_band": "A",
            "min_confidence": 88,  # AA=93 + size>2M=+2 - term>72=-3 = 92
            "scenarios_count": 4,
            "compliance_status": ["PASS", "WARN"],
            "hitl_flag": "NONE",
            "agent4_executed": True,
            "agent7_skipped": True,
        },
    },
    # Test 18: NEW Customer (AA) + NEW Tier 3 Dealer → Edge ~85% threshold
    {
        "name": "NEW Customer + NEW Dealer - Edge Threshold",
        "payload": {
            "deal_id": "TEST-018",
            "deal_size": 320000,
            "term_months": 48,
            "deal_type": "Structured",
            "advance_rate": 0.78,
            "residual_value": 0.28,
        },
        "db_context": {
            "dealer": {"name": "NewMed Equipment Finance", "tier": "Tier 3", "segment": "Healthcare"},
            "customer": {"name": "FirstTime Medical Group", "credit_rating": "AA", "is_existing": False},
            "equipment": {"name": "GE Voluson E10 Ultrasound", "manufacturer": "GE Healthcare"},
        },
        "expected": {
            "risk_band": "A",
            "max_confidence": 89,  # AA=93 - Tier3=-8 = 85 (edge)
            "scenarios_count": 4,
            "compliance_status": ["PASS", "WARN"],
            "hitl_flag": "SOFT",
            "agent4_executed": True,
            "agent7_skipped": False,
        },
    },
    # Test 19: Existing Customer (A) + Tier 2 + NEW Equipment → Band A, NONE
    {
        "name": "Existing Customer - NEW Equipment Only",
        "payload": {
            "deal_id": "TEST-019",
            "deal_size": 890000,
            "term_months": 60,
            "deal_type": "Structured",
            "advance_rate": 0.78,
            "residual_value": 0.25,
        },
        "db_context": {
            "dealer": {"name": "BuildRight Capital", "tier": "Tier 2", "segment": "Construction"},
            "customer": {"name": "Vertex Infrastructure", "credit_rating": "A", "is_existing": True},
            "equipment": {"name": "Komatsu Autonomous Dump Truck", "manufacturer": "Komatsu"},
        },
        "expected": {
            "risk_band": "A",
            "min_confidence": 88,  # A=90, existing customer
            "scenarios_count": 4,
            "compliance_status": ["PASS", "WARN"],
            "hitl_flag": "NONE",
            "agent4_executed": True,
            "agent7_skipped": True,
        },
    },
    # Test 20: Worst Case - NEW B Customer + NEW Tier 3 + Aggressive Terms → HARD
    {
        "name": "Worst Case - Triple Risk",
        "payload": {
            "deal_id": "TEST-020",
            "deal_size": 1800000,
            "term_months": 84,  # Long term
            "deal_type": "Structured",
            "advance_rate": 0.88,  # High advance
            "residual_value": 0.12,
        },
        "db_context": {
            "dealer": {"name": "Risky Ventures Finance", "tier": "Tier 3", "segment": "Transportation"},
            "customer": {"name": "Struggling Freight Co", "credit_rating": "B", "is_existing": False},
            "equipment": {"name": "Experimental Electric Semi", "manufacturer": "Unknown EV"},
        },
        "expected": {
            "risk_band": "C",
            "max_confidence": 45,  # B=50 - Tier3=-8 - term>72=-3 = 39
            "scenarios_count": 4,
            "compliance_status": ["WARN", "BLOCK"],
            "hitl_flag": "HARD",
            "agent4_executed": True,
            "agent7_skipped": False,
        },
    },
]


# ─────────────────────────────────────────────────────────────────────────────
# TEST RUNNER
# ─────────────────────────────────────────────────────────────────────────────

async def run_single_test(test_case: dict, test_num: int) -> dict:
    """Run a single test case and return results."""
    name = test_case["name"]
    payload = test_case["payload"]
    db_context = test_case["db_context"]
    expected = test_case["expected"]
    
    print(f"\n{'='*60}")
    print(f"TEST {test_num}: {name}")
    print(f"{'='*60}")
    
    try:
        result = await evaluate_deal(payload, db_context)
        
        # Extract actual values
        actual_band = result["risk"]["risk_band"]
        actual_conf = result["risk"]["confidence_score"]
        actual_scenarios = len(result.get("scenarios", []))
        actual_compliance = result.get("compliance", {}).get("policy_status", "UNKNOWN")
        actual_hitl = result["pricing"]["hitl_flag"]
        agents_executed = result.get("pipeline_meta", {}).get("agents_executed", [])
        
        # Check assertions
        errors = []
        
        # Risk band
        if actual_band != expected["risk_band"]:
            errors.append(f"Risk band: expected {expected['risk_band']}, got {actual_band}")
        
        # Confidence range
        if "min_confidence" in expected and actual_conf < expected["min_confidence"]:
            errors.append(f"Confidence too low: expected >= {expected['min_confidence']}, got {actual_conf}")
        if "max_confidence" in expected and actual_conf > expected["max_confidence"]:
            errors.append(f"Confidence too high: expected <= {expected['max_confidence']}, got {actual_conf}")
        
        # Scenarios count
        if actual_scenarios != expected["scenarios_count"]:
            errors.append(f"Scenarios count: expected {expected['scenarios_count']}, got {actual_scenarios}")
        
        # Compliance status (flexible - accept any of the listed values)
        if actual_compliance not in expected["compliance_status"]:
            errors.append(f"Compliance: expected one of {expected['compliance_status']}, got {actual_compliance}")
        
        # HITL flag (may be overridden by BLOCK)
        if actual_compliance == "BLOCK" and actual_hitl != "HARD":
            errors.append(f"BLOCK should force HARD HITL, got {actual_hitl}")
        elif actual_compliance != "BLOCK" and actual_hitl != expected["hitl_flag"]:
            errors.append(f"HITL flag: expected {expected['hitl_flag']}, got {actual_hitl}")
        
        # Agent 1 (Data Intelligence) should always execute
        agent1_ran = "Agent1/DataIntelligence" in agents_executed
        if not agent1_ran:
            errors.append(f"Agent1/DataIntelligence should have executed but didn't")
        
        # Check data_intelligence result exists
        if "data_intelligence" not in result:
            errors.append(f"data_intelligence result missing")
        
        # Check bedrock_logs exists
        if "bedrock_logs" not in result:
            errors.append(f"bedrock_logs missing")
        
        # Agent 4 (Scenario Optimizer) execution
        agent4_ran = "Agent4/ScenarioOptimizer" in agents_executed
        agent4_skipped = "Agent4/ScenarioOptimizer[SKIPPED]" in agents_executed
        if expected["agent4_executed"] and not agent4_ran:
            errors.append(f"Agent4 should have executed but didn't")
        if not expected["agent4_executed"] and not agent4_skipped:
            errors.append(f"Agent4 should have been skipped")
        
        # Agent 7 (HITL Escalation) execution
        agent7_ran = "Agent7/HITLEscalation" in agents_executed
        agent7_skipped = "Agent7/HITLEscalation[SKIPPED]" in agents_executed
        if expected["agent7_skipped"] and agent7_ran:
            errors.append(f"Agent7 should have been skipped but executed")
        if not expected["agent7_skipped"] and not agent7_ran:
            errors.append(f"Agent7 should have executed but didn't")
        
        # Print results
        print(f"  Deal Type: {payload['deal_type']} | Credit: {db_context['customer']['credit_rating']}")
        print(f"  Risk Band: {actual_band} | Confidence: {actual_conf}%")
        print(f"  Scenarios: {actual_scenarios} | Compliance: {actual_compliance}")
        print(f"  HITL Flag: {actual_hitl}")
        print(f"  Agents: {', '.join(agents_executed)}")
        
        if result.get("hitl_detail", {}).get("hitl_flag_reason"):
            print(f"  HITL Reason: {result['hitl_detail']['hitl_flag_reason'][:100]}...")
        
        if result.get("ai_insights", {}).get("pricing_rationale"):
            print(f"  Insight: {result['ai_insights']['pricing_rationale'][:100]}...")
        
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
    print("DLL ADVANCED PRICING ENGINE — 7-AGENT PIPELINE TEST SUITE")
    print("="*60)
    print(f"Running {len(TEST_CASES)} test cases...")
    
    results = []
    for i, test_case in enumerate(TEST_CASES, 1):
        result = await run_single_test(test_case, i)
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
        print("✅ ALL TESTS PASSED! Pipeline is correctly wired.")
    else:
        print(f"❌ {failed} TEST(S) FAILED. Review errors above.")
    print("="*60 + "\n")
    
    return failed == 0


if __name__ == "__main__":
    success = asyncio.run(run_all_tests())
    sys.exit(0 if success else 1)
