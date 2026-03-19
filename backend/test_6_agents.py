"""
DLL Advanced Pricing Engine — 6-Agent Pipeline Test Suite
==========================================================
Run: python test_6_agents.py
Verifies all 6 agents execute correctly across 10 test scenarios.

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
            "agent3_executed": True,
            "agent6_skipped": True,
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
            "agent3_executed": True,
            "agent6_skipped": False,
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
            "agent3_executed": True,
            "agent6_skipped": False,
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
            "agent3_executed": False,
            "agent6_skipped": True,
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
            "agent3_executed": False,
            "agent6_skipped": False,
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
            "agent3_executed": True,
            "agent6_skipped": False,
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
            "agent3_executed": True,
            "agent6_skipped": True,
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
            "agent3_executed": False,
            "agent6_skipped": False,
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
            "agent3_executed": True,
            "agent6_skipped": False,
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
            "agent3_executed": True,
            "agent6_skipped": False,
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
        
        # Agent 3 execution
        agent3_ran = "Agent3/ScenarioOptimizer" in agents_executed
        agent3_skipped = "Agent3/ScenarioOptimizer[SKIPPED]" in agents_executed
        if expected["agent3_executed"] and not agent3_ran:
            errors.append(f"Agent3 should have executed but didn't")
        if not expected["agent3_executed"] and not agent3_skipped:
            errors.append(f"Agent3 should have been skipped")
        
        # Agent 6 execution
        agent6_ran = "Agent6/HITLEscalation" in agents_executed
        agent6_skipped = "Agent6/HITLEscalation[SKIPPED]" in agents_executed
        if expected["agent6_skipped"] and agent6_ran:
            errors.append(f"Agent6 should have been skipped but executed")
        if not expected["agent6_skipped"] and not agent6_ran:
            errors.append(f"Agent6 should have executed but didn't")
        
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
    print("DLL ADVANCED PRICING ENGINE — 6-AGENT PIPELINE TEST SUITE")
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
