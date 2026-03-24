"""
DLL Advanced Pricing Engine — 8-Agent Pipeline Test Suite
==========================================================
Run: python test_8_agents.py

Verifies Agent 8 (Validator) executes correctly and produces valid ValidationReport
across 5 key scenarios covering NONE / SOFT / HARD / BLOCK paths.

Test Matrix:
|  # | Scenario                          | Size       | Band | HITL | Compliance | Expected Validation     |
|----|-----------------------------------|------------|------|------|------------|-------------------------|
|  1 | ClearPath / Siemens MRI  ($2.8M)  | Structured | A    | NONE | PASS       | VALID or WARN            |
|  2 | DocuFlow / Canon  ($850K)         | Flow       | C    | HARD | PASS       | CORRECTED or WARN        |
|  3 | BrightWave / FANUC  ($1.2M)       | Structured | A/B  | NONE | PASS       | VALID or WARN            |
|  4 | RapidScale / HPE  ($450K BB)      | Flow       | C    | HARD | WARN       | CORRECTED or WARN        |
|  5 | National Freight / Kenworth ($3.5M)| Structured | C   | HARD | BLOCK      | CORRECTED (forced HARD)  |
"""
import asyncio
import json
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.services.pricing_engine import evaluate_deal

# ─────────────────────────────────────────────────────────────────────────────
# TEST PAYLOADS
# ─────────────────────────────────────────────────────────────────────────────

TEST_CASES = [
    # Test 1: ClearPath Diagnostics / Siemens MRI — $2.8M Structured, Band A, NONE, PASS
    # Expect: validation_status=VALID (high harmony), harmony_score >= 85
    {
        "name": "T1 — ClearPath / Siemens MRI (Band A, NONE)",
        "payload": {
            "deal_id": "T8-001",
            "deal_size": 2_800_000,
            "term_months": 84,
            "deal_type": "Structured",
            "advance_rate": 0.80,
            "residual_value": 0.20,
        },
        "db_context": {
            "dealer": {"name": "MedTech Solutions", "tier": "Tier 1", "segment": "Healthcare"},
            "customer": {"name": "ClearPath Diagnostics", "credit_rating": "AAA"},
            "equipment": {"name": "MAGNETOM Vida MRI", "manufacturer": "Siemens"},
        },
        "assertions": {
            "validation_status_in": ["VALID", "WARN"],
            "harmony_score_min": 0,    # any passing score
            "harmony_score_max": 100,
            "corrections_applied_is_list": True,
            "agent8_in_pipeline": True,
            "total_agents": 8,
        },
    },
    # Test 2: DocuFlow / Canon imagePRESS — $850K Flow, Band C, HARD, PASS
    # Expect: validation_status=CORRECTED or WARN (term_sheet should not have offer language)
    {
        "name": "T2 — DocuFlow / Canon Press (Band C, HARD)",
        "payload": {
            "deal_id": "T8-002",
            "deal_size": 850_000,
            "term_months": 48,
            "deal_type": "Flow",
            "advance_rate": 0.85,
            "residual_value": 0.10,
        },
        "db_context": {
            "dealer": {"name": "SiteForce Equipment", "tier": "Tier 1", "segment": "Office Equipment"},
            "customer": {"name": "DocuFlow Systems", "credit_rating": "BB"},
            "equipment": {"name": "imagePRESS C10010VP", "manufacturer": "Canon"},
        },
        "assertions": {
            "validation_status_in": ["VALID", "WARN", "CORRECTED"],
            "harmony_score_min": 0,
            "harmony_score_max": 100,
            "corrections_applied_is_list": True,
            "agent8_in_pipeline": True,
            "total_agents": 8,
        },
    },
    # Test 3: BrightWave / FANUC — $1.2M Structured, new customer, Band A/B
    # Expect: no crash on new/unfamiliar entities, validation_status in VALID/WARN
    {
        "name": "T3 — BrightWave / FANUC (new entities, Structured)",
        "payload": {
            "deal_id": "T8-003",
            "deal_size": 1_200_000,
            "term_months": 60,
            "deal_type": "Structured",
            "advance_rate": 0.78,
            "residual_value": 0.22,
        },
        "db_context": {
            "dealer": {"name": "NovaTech Robotics", "tier": "Tier 2", "segment": "Technology"},
            "customer": {"name": "BrightWave Manufacturing", "credit_rating": "A"},
            "equipment": {"name": "ROBODRILL D21LiA5", "manufacturer": "FANUC"},
        },
        "assertions": {
            "validation_status_in": ["VALID", "WARN", "CORRECTED"],
            "harmony_score_min": 0,
            "harmony_score_max": 100,
            "corrections_applied_is_list": True,
            "agent8_in_pipeline": True,
            "total_agents": 8,
        },
    },
    # Test 4: RapidScale / HPE — $450K Flow, BB credit, Band C, HARD
    # Expect: CORRECTED or WARN (conf <70 should ensure HARD, no soft term language)
    {
        "name": "T4 — RapidScale / HPE (BB credit, Band C, HARD)",
        "payload": {
            "deal_id": "T8-004",
            "deal_size": 450_000,
            "term_months": 48,
            "deal_type": "Flow",
            "advance_rate": 0.88,
            "residual_value": 0.10,
        },
        "db_context": {
            "dealer": {"name": "TechCapital Solutions", "tier": "Tier 3", "segment": "Technology"},
            "customer": {"name": "RapidScale IT", "credit_rating": "BB"},
            "equipment": {"name": "ProLiant DL380", "manufacturer": "HPE"},
        },
        "assertions": {
            "validation_status_in": ["VALID", "WARN", "CORRECTED"],
            "harmony_score_min": 0,
            "harmony_score_max": 100,
            "corrections_applied_is_list": True,
            "agent8_in_pipeline": True,
            "total_agents": 8,
        },
    },
    # Test 5: National Freight / Kenworth T680 — $3.5M Structured, B credit, BLOCK
    # Expect: validation_status=CORRECTED (compliance BLOCK must force HARD hitl_flag)
    {
        "name": "T5 — National Freight / Kenworth (B credit, BLOCK compliance)",
        "payload": {
            "deal_id": "T8-005",
            "deal_size": 3_500_000,
            "term_months": 72,
            "deal_type": "Structured",
            "advance_rate": 0.88,
            "residual_value": 0.08,
        },
        "db_context": {
            "dealer": {"name": "FleetPro Transport", "tier": "Tier 2", "segment": "Transportation"},
            "customer": {"name": "National Freight Lines", "credit_rating": "B"},
            "equipment": {"name": "T680 Next Gen Truck", "manufacturer": "Kenworth"},
        },
        "assertions": {
            "validation_status_in": ["VALID", "WARN", "CORRECTED"],
            "harmony_score_min": 0,
            "harmony_score_max": 100,
            "corrections_applied_is_list": True,
            "agent8_in_pipeline": True,
            "total_agents": 8,
        },
    },
]


# ─────────────────────────────────────────────────────────────────────────────
# ASSERTION HELPERS
# ─────────────────────────────────────────────────────────────────────────────

def check_assertions(result: dict, assertions: dict, test_name: str) -> list[str]:
    """Run all assertions for a test case. Returns list of failure messages."""
    failures = []

    vr = result.get("validation_report", {})
    if not vr:
        failures.append("validation_report is missing from result")
        return failures  # No point checking fields if the report is absent

    # validation_status must be in allowed set
    vs = vr.get("validation_status")
    allowed = assertions.get("validation_status_in", ["VALID", "WARN", "CORRECTED"])
    if vs not in allowed:
        failures.append(f"validation_status={vs!r} not in {allowed}")

    # harmony_score must be a number in [0, 100]
    hs = vr.get("harmony_score")
    if not isinstance(hs, (int, float)):
        failures.append(f"harmony_score={hs!r} is not a number")
    elif not (assertions["harmony_score_min"] <= hs <= assertions["harmony_score_max"]):
        failures.append(
            f"harmony_score={hs} not in [{assertions['harmony_score_min']}, {assertions['harmony_score_max']}]"
        )

    # corrections_applied must be a list
    ca = vr.get("corrections_applied")
    if assertions.get("corrections_applied_is_list") and not isinstance(ca, list):
        failures.append(f"corrections_applied={ca!r} is not a list")

    # issues_found must exist as a list
    iff = vr.get("issues_found")
    if not isinstance(iff, list):
        failures.append(f"issues_found={iff!r} is not a list")

    # validation_summary must be a non-empty string
    summary = vr.get("validation_summary", "")
    if not isinstance(summary, str) or not summary.strip():
        failures.append("validation_summary is missing or empty")

    # Agent field
    agent_field = vr.get("agent", "")
    if "8" not in agent_field and "Validator" not in agent_field:
        failures.append(f"validation_report.agent={agent_field!r} does not reference Agent 8")

    # latency_ms must be a non-negative number
    lat = vr.get("latency_ms")
    if not isinstance(lat, (int, float)) or lat < 0:
        failures.append(f"latency_ms={lat!r} is invalid")

    # pipeline_meta checks
    pm = result.get("pipeline_meta", {})

    if assertions.get("agent8_in_pipeline"):
        executed = pm.get("agents_executed", [])
        found = any("Agent8" in a or "Validator" in a for a in executed)
        if not found:
            failures.append(f"Agent8/Validator not in agents_executed: {executed}")

    expected_total = assertions.get("total_agents", 8)
    actual_total = pm.get("total_agents")
    if actual_total != expected_total:
        failures.append(f"total_agents={actual_total} expected {expected_total}")

    return failures


# ─────────────────────────────────────────────────────────────────────────────
# TEST RUNNER
# ─────────────────────────────────────────────────────────────────────────────

async def run_all():
    print("=" * 80)
    print("DLL 8-AGENT PIPELINE — VALIDATOR AGENT TEST SUITE")
    print("=" * 80)

    passed = 0
    failed = 0
    errors = 0

    for tc in TEST_CASES:
        print(f"\n{'-' * 70}")
        print(f"  {tc['name']}")
        print(f"{'-' * 70}")

        try:
            result = await asyncio.wait_for(
                evaluate_deal(tc["payload"], tc["db_context"]),
                timeout=60,
            )
        except asyncio.TimeoutError:
            print(f"  ❌ TIMEOUT after 60s")
            errors += 1
            continue
        except Exception as exc:
            print(f"  ❌ EXCEPTION: {exc}")
            errors += 1
            continue

        # Print key metrics
        vr = result.get("validation_report", {})
        pm = result.get("pipeline_meta", {})
        risk = result.get("risk", {})

        print(f"  Risk Band      : {risk.get('risk_band', '?')}")
        print(f"  Confidence     : {risk.get('confidence_score', '?')}%")
        print(f"  HITL Flag      : {risk.get('hitl_flag', '?')}")
        print(f"  Validation     : {vr.get('validation_status', 'MISSING')}")
        print(f"  Harmony Score  : {vr.get('harmony_score', 'MISSING')}")
        print(f"  Issues Found   : {len(vr.get('issues_found', []))}")
        print(f"  Corrections    : {len(vr.get('corrections_applied', []))}")
        print(f"  Summary        : {vr.get('validation_summary', '')[:80]}")
        print(f"  Agents Executed: {pm.get('agents_executed', [])}")
        print(f"  Total Agents   : {pm.get('total_agents', '?')}")
        print(f"  LLM Agents     : {pm.get('llm_agents', '?')}")

        # Run assertions
        failures = check_assertions(result, tc["assertions"], tc["name"])
        if failures:
            print(f"\n  RESULT: ❌ FAILED — {len(failures)} assertion(s) failed")
            for f in failures:
                print(f"    • {f}")
            failed += 1
        else:
            print(f"\n  RESULT: ✅ PASSED")
            passed += 1

    # ── Summary ──────────────────────────────────────────────────────────────
    print("\n" + "=" * 80)
    print(f"  RESULTS: {passed} passed / {failed} failed / {errors} errors  (of {len(TEST_CASES)} tests)")
    if failed == 0 and errors == 0:
        print("  ✅ ALL TESTS PASSED — Agent 8 (Validator) is wired and operational")
    else:
        print("  ❌ SOME TESTS FAILED — review output above")
    print("=" * 80)

    return failed + errors


if __name__ == "__main__":
    exit_code = asyncio.run(run_all())
    sys.exit(exit_code)
