"""
DLL Advanced Pricing Engine — Demo Scenario Test Suite
=======================================================
Run: python test_demo_scenarios.py
"""
import asyncio
import sys
sys.path.insert(0, '.')
from app.services.pricing_engine import evaluate_deal

DEMO_SCENARIOS = [
    # S01: AgriPower / John Deere — $285K, 94%, 🟢
    {"id": "S01", "name": "AgriPower / John Deere", "expected_flag": "NONE",
     "payload": {"deal_id": "S01", "deal_size": 285000, "term_months": 60, "deal_type": "Structured", "advance_rate": 0.80, "residual_value": 0.20},
     "db": {"dealer": {"name": "AgriPower Equipment", "tier": "Tier 1", "segment": "Agriculture"}, "customer": {"name": "Midwest Farming", "credit_rating": "AA"}, "equipment": {"name": "8R 410 Tractor", "manufacturer": "John Deere"}}},
    
    # S02: MedTech / Siemens MRI — $3.2M, 91%, 🟢
    {"id": "S02", "name": "MedTech / Siemens MRI", "expected_flag": "NONE",
     "payload": {"deal_id": "S02", "deal_size": 3200000, "term_months": 84, "deal_type": "Structured", "advance_rate": 0.85, "residual_value": 0.15},
     "db": {"dealer": {"name": "MedTech Solutions", "tier": "Tier 1", "segment": "Healthcare"}, "customer": {"name": "Regional Medical Center", "credit_rating": "A"}, "equipment": {"name": "MAGNETOM Vida MRI", "manufacturer": "Siemens"}}},
    
    # S03: FleetPro / Kenworth — $475K, 92%, 🟢
    {"id": "S03", "name": "FleetPro / Kenworth", "expected_flag": "NONE",
     "payload": {"deal_id": "S03", "deal_size": 475000, "term_months": 60, "deal_type": "Structured", "advance_rate": 0.75, "residual_value": 0.30},
     "db": {"dealer": {"name": "FleetPro Transport", "tier": "Tier 1", "segment": "Transportation"}, "customer": {"name": "National Logistics", "credit_rating": "A"}, "equipment": {"name": "T680 Next Gen", "manufacturer": "Kenworth"}}},
    
    # S04: HarvestTech / AGCO Fendt — $820K, 90%, 🟢
    {"id": "S04", "name": "HarvestTech / AGCO Fendt", "expected_flag": "NONE",
     "payload": {"deal_id": "S04", "deal_size": 820000, "term_months": 72, "deal_type": "Structured", "advance_rate": 0.82, "residual_value": 0.18},
     "db": {"dealer": {"name": "HarvestTech Equipment", "tier": "Tier 1", "segment": "Agriculture"}, "customer": {"name": "Prairie Grain Farms", "credit_rating": "A"}, "equipment": {"name": "1050 Vario Tractor", "manufacturer": "AGCO Fendt"}}},
    
    # S05: HealthFirst / GE Ultrasound — $390K, 95%, 🟢 (START HERE)
    {"id": "S05", "name": "HealthFirst / GE Ultrasound", "expected_flag": "NONE",
     "payload": {"deal_id": "S05", "deal_size": 390000, "term_months": 60, "deal_type": "Structured", "advance_rate": 0.85, "residual_value": 0.25},
     "db": {"dealer": {"name": "HealthFirst Medical", "tier": "Tier 1", "segment": "Healthcare"}, "customer": {"name": "ClearPath Diagnostics", "credit_rating": "AAA"}, "equipment": {"name": "Voluson E10", "manufacturer": "GE Healthcare"}}},
    
    # S06: GreenCapital / Solar Array — $1.45M, 86%, 🟢
    {"id": "S06", "name": "GreenCapital / Solar Array", "expected_flag": "NONE",
     "payload": {"deal_id": "S06", "deal_size": 1450000, "term_months": 120, "deal_type": "Structured", "advance_rate": 0.80, "residual_value": 0.10},
     "db": {"dealer": {"name": "GreenCapital Energy", "tier": "Tier 2", "segment": "Clean Energy"}, "customer": {"name": "SunPower Industrial", "credit_rating": "A"}, "equipment": {"name": "Commercial Solar Array", "manufacturer": "First Solar"}}},
    
    # S07: TechCapital / HPE Server — $340K, 85%, 🟢 (exactly at threshold)
    {"id": "S07", "name": "TechCapital / HPE Server", "expected_flag": "NONE",
     "payload": {"deal_id": "S07", "deal_size": 340000, "term_months": 48, "deal_type": "Structured", "advance_rate": 0.80, "residual_value": 0.20},
     "db": {"dealer": {"name": "TechCapital Solutions", "tier": "Tier 1", "segment": "Technology"}, "customer": {"name": "DataCenter Holdings", "credit_rating": "A"}, "equipment": {"name": "ProLiant DL380", "manufacturer": "HPE"}}},
    
    # S08: SiteForce / Caterpillar — $420K, ~80%, 🟡 SOFT  
    {"id": "S08", "name": "SiteForce / Caterpillar", "expected_flag": "SOFT",
     "payload": {"deal_id": "S08", "deal_size": 420000, "term_months": 48, "deal_type": "Structured", "advance_rate": 0.80, "residual_value": 0.25},
     "db": {"dealer": {"name": "SiteForce Equipment", "tier": "Tier 1", "segment": "Construction"}, "customer": {"name": "BuildRight Contractors", "credit_rating": "BBB"}, "equipment": {"name": "320 Excavator", "manufacturer": "Caterpillar"}}},
    
    # S09: TechCapital / HPE $1.85M — $1.85M, 83%, 🟡 SOFT
    {"id": "S09", "name": "TechCapital / HPE $1.85M", "expected_flag": "SOFT",
     "payload": {"deal_id": "S09", "deal_size": 1850000, "term_months": 60, "deal_type": "Structured", "advance_rate": 0.90, "residual_value": 0.12},
     "db": {"dealer": {"name": "TechCapital Solutions", "tier": "Tier 2", "segment": "Technology"}, "customer": {"name": "Enterprise Cloud", "credit_rating": "BBB"}, "equipment": {"name": "Synergy 12000", "manufacturer": "HPE"}}},
    
    # S10: PrintPro / Canon Press — $195K, 61%, 🔴 HARD
    {"id": "S10", "name": "PrintPro / Canon Press", "expected_flag": "HARD",
     "payload": {"deal_id": "S10", "deal_size": 195000, "term_months": 48, "deal_type": "Flow", "advance_rate": 0.92, "residual_value": 0.08},
     "db": {"dealer": {"name": "PrintPro Graphics", "tier": "Tier 3", "segment": "Print/Graphics"}, "customer": {"name": "QuickPrint Services", "credit_rating": "B"}, "equipment": {"name": "imagePRESS C10010VP", "manufacturer": "Canon"}}},
]

async def run_all():
    print("=" * 80)
    print("DLL 6-AGENT PIPELINE — 10 DEMO SCENARIOS")
    print("=" * 80)
    passed = 0
    failed = 0
    for s in DEMO_SCENARIOS:
        try:
            r = await asyncio.wait_for(evaluate_deal(s["payload"], s["db"]), timeout=45)
            flag = r["pricing"]["hitl_flag"]
            conf = r["pricing"]["confidence_score"]
            emoji = {"NONE": "🟢", "SOFT": "🟡", "HARD": "🔴"}.get(flag, "⚪")
            match = "✅" if flag == s["expected_flag"] else "❌"
            if flag == s["expected_flag"]: 
                passed += 1
            else:
                failed += 1
            print(f"{s['id']} {s['name']:<30} ${s['payload']['deal_size']:>10,} {conf:>3}% {emoji} {match}")
        except asyncio.TimeoutError:
            failed += 1
            print(f"{s['id']} {s['name']:<30} ⏱️ TIMEOUT")
        except Exception as e:
            failed += 1
            print(f"{s['id']} {s['name']:<30} ❌ ERROR: {str(e)[:40]}")
        await asyncio.sleep(0.5)  # Brief pause between scenarios
    print("=" * 80)
    print(f"PASSED: {passed}/10 | FAILED: {failed}/10")

if __name__ == "__main__":
    asyncio.run(run_all())
