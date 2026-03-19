# GitHub Copilot Instructions — DLL Advanced Pricing Engine (6-Agent Upgrade)

> **Place this file at `.github/copilot-instructions.md` in the repository root.**
> This replaces the existing `GitHub Copilot Instructions — DLL Advanced Pricing Engine.md` file.

---

## Project Overview

This is the DLL Advanced Pricing Engine — an AI-powered vendor finance pricing system built with FastAPI (backend), React + TailwindCSS (frontend), and AWS Bedrock Claude Sonnet 4 (AI agents). The system evaluates equipment finance deals for DLL (De Lage Landen) and outputs risk-adjusted pricing, compliance status, AI-generated narratives, and HITL escalation briefs.

**Current state of the repo:** The backend has 2 agents (Insight + HITL). The frontend pipeline diagram shows 4 steps. **Both must be upgraded to the 6-agent architecture described in this file.**

---

## The 6-Agent Architecture — Source of Truth

Every agent has a single, auditable responsibility. Copilot must maintain this exact execution order and never merge or reorder agents.

| # | Agent | File | Execution | LLM? | Condition |
|---|---|---|---|---|---|
| 1 | Risk Classification Agent | `pricing_engine.py` | Sequential | No (XGBoost mock) | Always |
| 2 | Market Pricing Agent | `pricing_engine.py` | Sequential | No (Math) | Always |
| 3 | Scenario Optimizer Agent | `bedrock_agent.py` | **PARALLEL** (`asyncio.gather`) | Yes (Bedrock) | Structured deals only |
| 4 | Compliance & Policy Agent | `bedrock_agent.py` | Sequential | Yes (Bedrock) | Always |
| 5 | Insight & Narrative Agent | `bedrock_agent.py` | Sequential | Yes (Bedrock) | Always |
| 6 | HITL Escalation Agent | `bedrock_agent.py` | Conditional | Yes (Bedrock) | Only if `confidence_score < 85` |

**Why sequential for 1, 2, 4, 5, 6:** Each agent consumes the exact output of the previous. You cannot price before knowing risk. You cannot generate narrative before compliance passes. You cannot write an escalation brief before knowing the narrative.

**Why parallel for 3:** The 4 financing structures (Conservative, Balanced, Aggressive, Custom) are mathematically independent. Running them sequentially would quadruple latency with no benefit. `asyncio.gather()` fires all 4 Bedrock calls simultaneously.

**Why conditional for 6:** HITL escalation is expensive. Skipping it for clean deals (confidence ≥ 85%) keeps the pipeline fast for the majority of the portfolio.

---

## Backend Instructions

### File: `backend/app/services/bedrock_agent.py`

This file must define **4 async functions** (Agents 3, 4, 5, 6). Agents 1 and 2 remain in `pricing_engine.py` as synchronous functions.

#### Agent 3 — `run_scenario_optimizer_agent()` and `run_parallel_scenario_optimizer()`

```python
async def run_scenario_optimizer_agent(
    structure_label: str,
    advance_rate: float,
    residual_value: float,
    risk: Dict[str, Any],
    pricing: Dict[str, Any],
    deal_context: Dict[str, Any],
) -> Dict[str, Any]:
    """
    Evaluates ONE financing structure. Called 4 times in parallel.
    System prompt: Evaluate this structure's risk/return profile.
    Recalculate ROA and NIM for the given advance_rate and residual_value.
    Output JSON: { scenario_assessment, roa_adjusted, nim_adjusted, is_optimal, optimization_note }
    """
```

```python
async def run_parallel_scenario_optimizer(
    risk: Dict[str, Any],
    pricing: Dict[str, Any],
    deal_context: Dict[str, Any],
) -> List[Dict[str, Any]]:
    """
    Launches 4 run_scenario_optimizer_agent() calls in parallel.
    Uses asyncio.gather() — this is the ONLY parallel step in the pipeline.
    After gathering, set is_recommended=True on the structure with the highest projected_roa.
    """
    structures = [
        ("Conservative", 0.70, 0.35),
        ("Balanced",     0.78, 0.25),
        ("Aggressive",   0.86, 0.15),
        ("Custom",       0.74, 0.30),
    ]
    tasks = [run_scenario_optimizer_agent(label, adv, res, risk, pricing, deal_context)
             for label, adv, res in structures]
    results = await asyncio.gather(*tasks)
    # Set is_recommended on the best ROA result
    best_idx = max(range(len(results)), key=lambda i: float(results[i].get("projected_roa", 0)))
    for i, r in enumerate(results):
        r["is_recommended"] = (i == best_idx)
    return list(results)
```

**Output table for Agent 3:**

| Field | Type | Description |
|---|---|---|
| `label` | string | Structure name (Conservative, Balanced, Aggressive, Custom) |
| `advance_rate` | float | Advance rate for this structure (0.70–0.86) |
| `residual_value` | float | Residual value for this structure (0.15–0.35) |
| `projected_roa` | float | Recalculated ROA for this structure |
| `projected_nim` | float | Recalculated NIM for this structure |
| `monthly_payment` | float | Estimated monthly payment |
| `is_recommended` | boolean | True only for the structure with the highest ROA |
| `scenario_assessment` | string | Bedrock-generated 1-sentence assessment |
| `optimization_note` | string | Bedrock-generated explanation of why optimal/not |

---

#### Agent 4 — `run_compliance_policy_agent()`

```python
async def run_compliance_policy_agent(
    risk: Dict[str, Any],
    pricing: Dict[str, Any],
    deal_context: Dict[str, Any],
    scenarios: Optional[List[Dict]] = None,
) -> Dict[str, Any]:
    """
    System prompt: You are the Compliance and Policy Agent for DLL's Advanced Pricing Engine.
    Check the proposed pricing against DLL's internal policy constraints:
      1. Advance Rate must not exceed 90%.
      2. Margin Floor: min 80bps for Risk Band C, 120bps for B, 150bps for A.
      3. Delinquency Threshold: flag if delinquency_prob > 25% for Flow, > 20% for Structured.
      4. Sector Concentration: flag if sector_risk_score < 50.
      5. Vendor Relationship: flag if vendor_rel_score < 40.
    Output JSON: { policy_status, policy_findings, policy_summary, recommended_adjustments }
    policy_status must be "PASS", "WARN", or "BLOCK".
    """
```

**Output table for Agent 4:**

| Field | Type | Description |
|---|---|---|
| `policy_status` | string | "PASS", "WARN", or "BLOCK" |
| `policy_findings` | string[] | Each finding cites the specific rule and actual value |
| `policy_summary` | string | 1-sentence summary of compliance outcome |
| `recommended_adjustments` | string[] | Specific parameter changes to achieve compliance |

---

#### Agent 5 — `run_insight_narrative_agent()`

```python
async def run_insight_narrative_agent(
    deal_context: Dict[str, Any],
    risk: Dict[str, Any],
    pricing: Dict[str, Any],
    compliance: Dict[str, Any],
    scenarios: Optional[List[Dict]] = None,
) -> Dict[str, Any]:
    """
    System prompt: You are the Insight and Narrative Agent for DLL's Advanced Pricing Engine.
    Generate analyst-facing and dealer-facing language.
    You MUST acknowledge any WARN or BLOCK from the compliance agent in pricing_rationale.
    Do NOT soften risk framing for Risk Band C or confidence < 70%.
    Each negotiation talking point must reference at least one specific number.
    Output JSON: { pricing_rationale, risk_summary, negotiation_talking_pts, term_sheet_language }
    """
```

**Output table for Agent 5:**

| Field | Type | Description |
|---|---|---|
| `pricing_rationale` | string | 2-3 sentences for the analyst. References specific numbers. |
| `risk_summary` | string | 1-2 sentences. References risk band, EL rate, top risk drivers. |
| `negotiation_talking_pts` | string[] | Exactly 3 strings. Each references at least one number. |
| `term_sheet_language` | string | Formal paragraph ready to send to the dealer. |

---

#### Agent 6 — `run_hitl_escalation_agent()`

```python
async def run_hitl_escalation_agent(
    deal_context: Dict[str, Any],
    risk: Dict[str, Any],
    pricing: Dict[str, Any],
    compliance: Dict[str, Any],
    insights: Dict[str, Any],
) -> Dict[str, Any]:
    """
    CONDITIONAL: Only call this function when confidence_score < settings.HITL_SOFT_THRESHOLD (85%).
    System prompt: You are the HITL Escalation Agent for DLL's Advanced Pricing Engine.
    Write a formal analyst escalation brief. 3-4 sentences maximum.
    Reference exact scores, rates, and values. No generic language.
    Output JSON: { hitl_flag_reason, primary_risk_driver, analyst_action_required, escalation_level }
    escalation_level must be "SENIOR_ANALYST" for SOFT flags, "RISK_COMMITTEE" for HARD flags.
    """
```

**Output table for Agent 6:**

| Field | Type | Description |
|---|---|---|
| `hitl_flag_reason` | string | Formal analyst brief (3-4 sentences, deal-specific) |
| `primary_risk_driver` | string | Single most important risk factor (1 phrase) |
| `analyst_action_required` | string | Specific action the analyst must take |
| `escalation_level` | string | "SENIOR_ANALYST" or "RISK_COMMITTEE" |

---

### File: `backend/app/services/pricing_engine.py`

Rewrite the `evaluate_deal` async function to execute agents in this exact order:

```python
async def evaluate_deal(payload, db_context):
    # Agent 1 — synchronous
    risk = run_risk_classification_agent(credit, segment, tier, size, term)

    # Agent 2 — synchronous
    pricing = run_market_pricing_agent(risk, tier, size, term)

    # Agent 3 — PARALLEL (Structured only)
    scenarios = []
    if deal_type == "Structured":
        scenarios = await run_parallel_scenario_optimizer(risk, pricing, deal_ctx)

    # Agent 4 — sequential
    compliance = await run_compliance_policy_agent(risk, pricing, deal_ctx, scenarios)
    if compliance.get("policy_status") == "BLOCK":
        pricing["hitl_flag"] = "HARD"

    # Agent 5 — sequential (needs compliance output)
    insights = await run_insight_narrative_agent(deal_ctx, risk, pricing, compliance, scenarios)

    # Agent 6 — conditional
    hitl_output = {}
    if risk["confidence_score"] < settings.HITL_SOFT_THRESHOLD:
        hitl_output = await run_hitl_escalation_agent(deal_ctx, risk, pricing, compliance, insights)

    return {
        "deal_context": deal_ctx,
        "risk": risk,
        "pricing": pricing,
        "scenarios": scenarios,
        "compliance": compliance,
        "ai_insights": insights,
        "hitl_detail": hitl_output,
        "pipeline_meta": {
            "agents_executed": [...],
            "parallel_agents": ["Agent3/ScenarioOptimizer"] if structured else [],
            "conditional_agents_triggered": ["Agent6/HITLEscalation"] if flagged else [],
        }
    }
```

---

### Testing: `backend/test_6_agents.py`

Create this test script to verify the full pipeline end-to-end:

```python
"""
Run: python3 test_6_agents.py
Verifies all 6 agents execute and return the correct JSON structure.
"""
import asyncio
import json
from app.services.pricing_engine import evaluate_deal

STRUCTURED_PAYLOAD = {
    "deal_id": "TEST-001",
    "deal_size": 3200000,
    "term_months": 60,
    "deal_type": "Structured",
    "advance_rate": 0.78,
    "residual_value": 0.25,
}

FLOW_PAYLOAD = {
    "deal_id": "TEST-002",
    "deal_size": 195000,
    "term_months": 48,
    "deal_type": "Flow",
    "advance_rate": 0.78,
    "residual_value": 0.25,
}

MOCK_DB_CONTEXT = {
    "dealer":   {"name": "TestDealer", "tier": "Tier 3", "segment": "Office Equipment"},
    "customer": {"name": "TestCustomer", "credit_rating": "BB"},
    "equipment": {"name": "Canon Press", "manufacturer": "Canon"},
}

async def run_tests():
    print("=== TEST 1: Structured Deal (should trigger Agent 3 parallel + Agent 6 HITL) ===")
    result = await evaluate_deal(STRUCTURED_PAYLOAD, MOCK_DB_CONTEXT)
    assert len(result["scenarios"]) == 4, "Agent 3 must return 4 scenarios"
    assert result["compliance"]["policy_status"] in ["PASS", "WARN", "BLOCK"], "Agent 4 must return policy_status"
    assert "pricing_rationale" in result["ai_insights"], "Agent 5 must return pricing_rationale"
    print(f"  Confidence: {result['pricing']['confidence_score']}%")
    print(f"  HITL Flag: {result['pricing']['hitl_flag']}")
    print(f"  Policy Status: {result['compliance']['policy_status']}")
    print(f"  Agents Executed: {result['pipeline_meta']['agents_executed']}")
    print(f"  Parallel Agents: {result['pipeline_meta']['parallel_agents']}")
    print()

    print("=== TEST 2: Flow Deal (Agent 3 skipped, Agent 6 conditional) ===")
    result2 = await evaluate_deal(FLOW_PAYLOAD, MOCK_DB_CONTEXT)
    assert len(result2["scenarios"]) == 0, "Agent 3 must be skipped for Flow deals"
    assert "Agent3/ScenarioOptimizer[SKIPPED]" in result2["pipeline_meta"]["agents_executed"]
    print(f"  Confidence: {result2['pricing']['confidence_score']}%")
    print(f"  HITL Flag: {result2['pricing']['hitl_flag']}")
    print(f"  Agents Executed: {result2['pipeline_meta']['agents_executed']}")
    print()

    print("✓ All assertions passed. Pipeline is correctly wired.")

asyncio.run(run_tests())
```

---

## Frontend Instructions

### 1. Update `frontend/src/components/HowItWorks/PipelineDiagram.tsx`

Replace the existing `PIPELINE_STEPS` array with exactly 6 steps. Add a new `ShieldCheckIcon` SVG for Agent 4. The key change is that Agent 3 must be visually marked as "PARALLEL" (e.g., with a different color badge or a "⚡ Parallel" label), and Agent 6 must be marked as "Conditional".

```typescript
const PIPELINE_STEPS = [
  {
    id: 1,
    name: 'Risk Classification Agent',
    shortName: 'Risk',
    Icon: RiskIcon,
    executionType: 'Sequential',
    llm: false,
    description: 'Deterministic ML (XGBoost)',
    details: [
      'Computes Delinquency Probability (1.5% – 34%)',
      'Derives Expected Loss Rate by credit band',
      'Scores Sector Risk, Collateral Quality, Vendor Relationship',
      'Outputs Risk Band (A/B/C) and Confidence Score',
    ],
    output: 'Risk Band + Confidence Score',
  },
  {
    id: 2,
    name: 'Market Pricing Agent',
    shortName: 'Price',
    Icon: PriceIcon,
    executionType: 'Sequential',
    llm: false,
    description: 'Rules + Math',
    details: [
      'Buy Rate = Cost of Funds + (Expected Loss × 2)',
      'Base Margin: A=190bps, B=155bps, C=100bps',
      'Tier Modifier: Tier 1 (+15), Tier 2 (0), Tier 3 (-20)',
      'All-in Rate = Buy Rate + Margin (bps)',
      'Projects ROA, NIM, ROI for deal economics',
    ],
    output: 'All-in Rate + Projected Returns',
  },
  {
    id: 3,
    name: 'Scenario Optimizer Agent',
    shortName: 'Scenarios',
    Icon: ScenarioIcon,
    executionType: 'PARALLEL',
    llm: true,
    description: 'Parallel LLM (Bedrock) — Structured Deals Only',
    details: [
      'Evaluates 4 structures simultaneously via asyncio.gather()',
      'Conservative: 70% advance, 35% residual',
      'Balanced: 78% advance, 25% residual',
      'Aggressive: 86% advance, 15% residual',
      'Custom: 74% advance, 30% residual',
      'Selects optimal structure by highest risk-adjusted ROA',
    ],
    output: '4 Ranked Financing Structures',
  },
  {
    id: 4,
    name: 'Compliance & Policy Agent',
    shortName: 'Compliance',
    Icon: ShieldCheckIcon,
    executionType: 'Sequential',
    llm: true,
    description: 'Sequential LLM (Bedrock)',
    details: [
      'Checks advance rate caps (max 90%)',
      'Checks margin floors by risk band (80–150bps)',
      'Checks delinquency thresholds (>25% Flow, >20% Structured)',
      'Checks sector concentration and vendor relationship scores',
      'Outputs PASS, WARN, or BLOCK before any customer-facing output',
    ],
    output: 'Policy Status + Findings',
  },
  {
    id: 5,
    name: 'Insight & Narrative Agent',
    shortName: 'Insight',
    Icon: InsightIcon,
    executionType: 'Sequential',
    llm: true,
    description: 'Sequential LLM (Bedrock)',
    details: [
      'Pricing Rationale: Explains rate justification with specific numbers',
      'Risk Summary: Synthesizes top risk drivers',
      'Negotiation Talking Points: 3 dealer-ready points with numbers',
      'Term Sheet Language: Formal paragraph ready to send',
      'Compliance-aware: acknowledges any WARN findings',
    ],
    output: 'Rationale + Talking Points + Term Sheet',
  },
  {
    id: 6,
    name: 'HITL Escalation Agent',
    shortName: 'HITL',
    Icon: HITLIcon,
    executionType: 'Conditional',
    llm: true,
    description: 'Conditional LLM (Bedrock) — Only if Confidence < 85%',
    details: [
      '≥85% Confidence → NONE (Auto-Approved)',
      '70–84% Confidence → SOFT (Senior Analyst Review)',
      '<70% Confidence → HARD (Risk Committee Required)',
      'Writes deal-specific escalation brief (not a generic rule)',
      'Identifies primary risk driver and required analyst action',
    ],
    output: 'HITL Flag + Escalation Brief',
  },
];
```

In the render section, add a visual indicator for execution type. For `executionType === 'PARALLEL'`, render a purple/indigo badge labeled "⚡ Parallel". For `executionType === 'Conditional'`, render an amber badge labeled "⚡ Conditional". For `executionType === 'Sequential'`, render a gray badge labeled "Sequential". For `llm === false`, render a blue badge labeled "ML / Math".

---

### 2. Add `CompliancePanel` to `PricingWorkbench`

Create `frontend/src/components/PricingResults/CompliancePanel.tsx`:

```typescript
interface CompliancePanelProps {
  compliance: {
    policy_status: 'PASS' | 'WARN' | 'BLOCK';
    policy_findings: string[];
    policy_summary: string;
    recommended_adjustments: string[];
  };
}

export default function CompliancePanel({ compliance }: CompliancePanelProps) {
  // Render a card with:
  // - Header: "Agent 4 — Compliance & Policy" with a shield icon
  // - Status badge: green for PASS, yellow for WARN, red for BLOCK
  // - policy_summary text
  // - If policy_findings.length > 0: list each finding in a yellow/red alert box
  // - If recommended_adjustments.length > 0: list adjustments in a blue info box
}
```

In `PricingWorkbench.tsx`, import and render `<CompliancePanel compliance={result.compliance} />` between `<PricingMetrics>` and `<BedrockInsightsPanel>`.

---

### 3. Update `AgentActivityPanel` (if it exists)

If `frontend/src/components/AgentActivity/AgentActivityPanel.tsx` exists, update it to display `result.pipeline_meta.agents_executed` as a checklist. Each item should show a green check for executed agents and a gray dash for skipped agents (those ending in `[SKIPPED]`).

---

### 4. Update `frontend/src/services/api.ts`

Add these fields to the `EvaluateResponse` interface:

```typescript
export interface EvaluateResponse {
  deal_context: { ... };
  risk: { ... };
  pricing: {
    buy_rate: number;
    margin_bps: number;
    all_in_rate: number;
    projected_roa: number;
    projected_nim: number;
    projected_roi: number;
    confidence_score: number;
    hitl_flag: 'NONE' | 'SOFT' | 'HARD';
    hitl_flag_reason?: string;
    primary_risk_driver?: string;
    analyst_action_required?: string;
    escalation_level?: 'SENIOR_ANALYST' | 'RISK_COMMITTEE';
  };
  scenarios: ScenarioResult[];
  compliance: {
    policy_status: 'PASS' | 'WARN' | 'BLOCK';
    policy_findings: string[];
    policy_summary: string;
    recommended_adjustments: string[];
  };
  ai_insights: {
    pricing_rationale: string;
    risk_summary: string;
    negotiation_talking_pts: string[];
    term_sheet_language: string;
  };
  hitl_detail: {
    hitl_flag_reason?: string;
    primary_risk_driver?: string;
    analyst_action_required?: string;
    escalation_level?: string;
  };
  pipeline_meta: {
    agents_executed: string[];
    parallel_agents: string[];
    conditional_agents_triggered: string[];
  };
}
```

---

## Step-by-Step Execution Order in VS Code

Follow this exact sequence in VS Code with GitHub Copilot:

1. Open `backend/app/services/bedrock_agent.py`. In Copilot Chat, paste: *"Following the instructions in `.github/copilot-instructions.md`, add the 4 new async agent functions: `run_scenario_optimizer_agent`, `run_parallel_scenario_optimizer`, `run_compliance_policy_agent`, and rename/update the existing insight and HITL agents to match the spec."*

2. Open `backend/app/services/pricing_engine.py`. In Copilot Chat, paste: *"Rewrite the `evaluate_deal` function to execute all 6 agents in the correct sequential/parallel/conditional order as specified in `.github/copilot-instructions.md`. Ensure the returned dict includes `compliance`, `hitl_detail`, and `pipeline_meta` keys."*

3. Run `python3 test_6_agents.py` from the backend directory. Fix any assertion errors before proceeding.

4. Open `frontend/src/services/api.ts`. In Copilot Chat, paste: *"Update the `EvaluateResponse` interface to add the `compliance`, `hitl_detail`, and `pipeline_meta` fields as specified in `.github/copilot-instructions.md`."*

5. Create `frontend/src/components/PricingResults/CompliancePanel.tsx`. In Copilot Chat, paste: *"Create the `CompliancePanel` component as specified in `.github/copilot-instructions.md`. Use the existing DLL brand colors from `tailwind.config.js`."*

6. Open `frontend/src/pages/PricingWorkbench.tsx`. In Copilot Chat, paste: *"Import and render `<CompliancePanel compliance={result.compliance} />` between `PricingMetrics` and `BedrockInsightsPanel`."*

7. Open `frontend/src/components/HowItWorks/PipelineDiagram.tsx`. In Copilot Chat, paste: *"Replace the `PIPELINE_STEPS` array with the 6-step version from `.github/copilot-instructions.md`. Add the `ShieldCheckIcon` SVG. Add execution type badges (Sequential, PARALLEL, Conditional) to each step card."*

8. Run `npm run dev` in the frontend directory and verify the How It Works page shows 6 agents with correct badges.
