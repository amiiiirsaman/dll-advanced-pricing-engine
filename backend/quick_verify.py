"""Quick verification that market_risk field is correctly structured."""
import asyncio
import sys
sys.path.insert(0, '.')

from app.services.pricing_engine import evaluate_deal

TEST_CASES = [
    {
        "name": "Flow AA (new customer)",
        "payload": {"deal_id": "T004", "deal_size": 195000, "term_months": 36,
                    "deal_type": "Flow", "advance_rate": 0.78, "residual_value": 0.25},
        "ctx": {"dealer": {"name": "Trusted Dealer", "tier": "Tier 1", "segment": "Agriculture"},
                "customer": {"name": "Large Farm Corp", "credit_rating": "AA"},
                "equipment": {"name": "Combine Harvester", "manufacturer": "John Deere"}},
    },
    {
        "name": "Structured B (compliance BLOCK)",
        "payload": {"deal_id": "T006", "deal_size": 2100000, "term_months": 84,
                    "deal_type": "Structured", "advance_rate": 0.85, "residual_value": 0.15},
        "ctx": {"dealer": {"name": "Marginal Dealer", "tier": "Tier 3", "segment": "Transportation"},
                "customer": {"name": "Distressed Trucking Co", "credit_rating": "B"},
                "equipment": {"name": "Semi Truck Fleet", "manufacturer": "Volvo"}},
    },
    {
        "name": "Structured BBB high advance (WARN/BLOCK)",
        "payload": {"deal_id": "T010", "deal_size": 950000, "term_months": 48,
                    "deal_type": "Structured", "advance_rate": 0.92, "residual_value": 0.10},
        "ctx": {"dealer": {"name": "Aggressive Dealer", "tier": "Tier 2", "segment": "Construction"},
                "customer": {"name": "Infrastructure Corp", "credit_rating": "BBB"},
                "equipment": {"name": "Crane System", "manufacturer": "Liebherr"}},
    },
]


async def main():
    passed = 0
    failed = 0
    for tc in TEST_CASES:
        try:
            result = await evaluate_deal(tc["payload"], tc["ctx"])
            era = result.get("enhanced_risk_assessment", {})
            mr = era.get("market_risk")
            assert mr is not None, "market_risk key missing from enhanced_risk_assessment"
            assert isinstance(mr, dict), f"market_risk is {type(mr)}, expected dict"
            assert "base_pd" in mr, f"base_pd missing from market_risk: {list(mr.keys())}"
            assert "adjusted_pd" in mr
            assert "lgd" in mr
            assert "expected_loss" in mr
            assert "market_condition_adj_bps" in mr
            assert "risk_band" in mr
            compliance = result.get("compliance", {}).get("policy_status", "?")
            hitl = result["pricing"]["hitl_flag"]
            band = result["risk"]["risk_band"]
            conf = result["risk"]["confidence_score"]
            mkt_adj_bps = mr["market_condition_adj_bps"]
            print(f"  [PASS] {tc['name']}: Band={band} Conf={conf}% Compliance={compliance} HITL={hitl} | mkt_adj={mkt_adj_bps}bps PD={mr['adjusted_pd']:.3f} EL={mr['expected_loss']:.4f}")
            passed += 1
        except Exception as e:
            print(f"  [FAIL] {tc['name']}: {e}")
            failed += 1

    print(f"\nResults: {passed} passed, {failed} failed")
    return failed == 0


if __name__ == "__main__":
    ok = asyncio.run(main())
    sys.exit(0 if ok else 1)
