"""Quick validation of 6-agent pipeline"""
import asyncio
import sys
sys.path.insert(0, '.')
from app.services.pricing_engine import evaluate_deal

async def quick_test():
    payload = {
        'deal_id': 'QUICK-001',
        'deal_size': 500000,
        'term_months': 48,
        'deal_type': 'Structured',
        'advance_rate': 0.80,
        'residual_value': 0.20,
    }
    db_ctx = {
        'dealer': {'name': 'Test Dealer', 'tier': 'Tier 1', 'segment': 'Healthcare'},
        'customer': {'name': 'Test Customer', 'credit_rating': 'A'},
        'equipment': {'name': 'Medical Device', 'manufacturer': 'Siemens'},
    }
    result = await evaluate_deal(payload, db_ctx)
    print('=== 6-AGENT PIPELINE RESULT ===')
    print(f"Risk Band: {result['risk']['risk_band']}")
    print(f"Confidence: {result['pricing']['confidence_score']}%")
    print(f"All-In Rate: {result['pricing']['all_in_rate']}%")
    print(f"HITL Flag: {result['pricing']['hitl_flag']}")
    print(f"Compliance: {result['compliance']['policy_status']}")
    print(f"Scenarios: {len(result.get('scenarios', []))}")
    print(f"Agents Executed: {result['pipeline_meta']['agents_executed']}")
    print(f"Parallel Agents: {result['pipeline_meta']['parallel_agents']}")
    print(f"Conditional Triggered: {result['pipeline_meta']['conditional_agents_triggered']}")
    print('=== SUCCESS ===')

if __name__ == '__main__':
    asyncio.run(quick_test())
