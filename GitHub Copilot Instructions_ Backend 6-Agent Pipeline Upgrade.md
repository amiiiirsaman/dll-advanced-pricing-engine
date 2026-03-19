# GitHub Copilot Instructions: Backend 6-Agent Pipeline Upgrade

## Goal
Upgrade the backend of the DLL Advanced Pricing Engine from the current 2-agent design (Insight + HITL) to a full **6-Agent Architecture**.

## The 6-Agent Pipeline Specification
You must implement these 6 distinct agents in `backend/app/services/bedrock_agent.py` and wire them correctly in `backend/app/services/pricing_engine.py`.

### 1. Risk Classification Agent (Sequential, Deterministic ML)
- **Role:** Calculates risk band, expected loss rate, delinquency probability, and confidence score.
- **Implementation:** Keep the existing XGBoost mock logic in `pricing_engine.py`. Ensure it returns `confidence_score` and `hitl_flag` (NONE, SOFT, HARD).

### 2. Market Pricing Agent (Sequential, Deterministic Math)
- **Role:** Applies DLL pricing policy to the risk output.
- **Implementation:** Keep the existing math logic in `pricing_engine.py` (Buy Rate = COF + EL*2, etc.).

### 3. Scenario Optimizer Agent (PARALLEL, Bedrock LLM)
- **Role:** Evaluates 4 financing structures (Conservative, Balanced, Aggressive, Custom) simultaneously.
- **Implementation in `bedrock_agent.py`:**
  - Create `run_scenario_optimizer_agent(structure_label, advance_rate, residual_value, risk, pricing, deal_context)`
  - Prompt: Ask Bedrock to evaluate the specific structure's risk/return profile and recalculate ROA/NIM.
  - Create `run_parallel_scenario_optimizer()` that uses `asyncio.gather()` to run all 4 structures concurrently.
- **Execution:** Only runs if `deal_type == "Structured"`.

### 4. Compliance & Policy Agent (Sequential, Bedrock LLM)
- **Role:** Checks DLL's internal policy constraints (advance rate caps, margin floors, sector limits).
- **Implementation in `bedrock_agent.py`:**
  - Create `run_compliance_policy_agent(risk, pricing, deal_context, scenarios)`
  - Prompt: Check constraints. Output must include `policy_status` (PASS, WARN, BLOCK) and `policy_findings`.
- **Execution:** Runs sequentially after pricing is set. If status is BLOCK, the deal must be hard-flagged immediately.

### 5. Insight & Narrative Agent (Sequential, Bedrock LLM)
- **Role:** Generates pricing rationale, risk summary, negotiation talking points, and term sheet language.
- **Implementation in `bedrock_agent.py`:**
  - Update the existing `BedrockInsightAgent` logic to become `run_insight_narrative_agent()`.
  - It must now accept the `compliance` output as an input and acknowledge any WARN flags in its rationale.

### 6. HITL Escalation Agent (Conditional, Bedrock LLM)
- **Role:** Writes the formal analyst escalation brief.
- **Implementation in `bedrock_agent.py`:**
  - Update the existing `BedrockHITLAgent` logic to become `run_hitl_escalation_agent()`.
- **Execution:** MUST be conditional. Only execute if `confidence_score < settings.HITL_SOFT_THRESHOLD` (85%).

## Instructions for `backend/app/services/pricing_engine.py`
Rewrite the `evaluate_deal` orchestrator function to execute the pipeline exactly in this order:
1. Agent 1 (Risk)
2. Agent 2 (Pricing)
3. Agent 3 (Scenario Optimizer) — `await asyncio.gather(...)`
4. Agent 4 (Compliance) — `await run_compliance_policy_agent(...)`
5. Agent 5 (Insight) — `await run_insight_narrative_agent(...)`
6. Agent 6 (HITL) — `if confidence_score < 85: await run_hitl_escalation_agent(...)`

Ensure the final returned dictionary includes all 6 outputs cleanly separated so the frontend can display them.

## Testing the Pipeline
After implementing, create a test script `test_6_agents.py` in the backend root that imports `evaluate_deal` and runs a mock Structured deal payload through it to verify all 6 agents execute and return the correct JSON structure.
