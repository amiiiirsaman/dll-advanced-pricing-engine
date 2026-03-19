# GitHub Copilot Instructions: Frontend 6-Agent UI Upgrade

## Goal
Update the React frontend to accurately reflect the new 6-Agent architecture. This involves updating the "How It Works" pipeline diagram and ensuring the "Pricing Workbench" displays the outputs of all 6 agents clearly.

## 1. Update `HowItWorks` Page (`frontend/src/components/HowItWorks/PipelineDiagram.tsx`)
The current pipeline diagram only shows 4 steps (Risk, Price, Scenarios, Insight) and a HITL icon. It must be updated to show all 6 agents in the correct execution order.

Update the `PIPELINE_STEPS` array to contain exactly these 6 steps:

1. **Risk Classification Agent** (Sequential)
   - Icon: `RiskIcon`
   - Description: "Deterministic ML (XGBoost)"
   - Details: Computes delinquency prob, expected loss, risk band, and confidence score.
2. **Market Pricing Agent** (Sequential)
   - Icon: `PriceIcon`
   - Description: "Rules + Math"
   - Details: Calculates Buy Rate, Margin (bps), and All-in Rate based on DLL policy.
3. **Scenario Optimizer Agent** (PARALLEL)
   - Icon: `ScenarioIcon`
   - Description: "Parallel LLM (Bedrock)"
   - Details: Evaluates 4 financing structures simultaneously via `asyncio.gather()`. (Structured deals only).
4. **Compliance & Policy Agent** (Sequential)
   - Icon: (Create a new `ShieldCheckIcon` SVG)
   - Description: "Sequential LLM (Bedrock)"
   - Details: Checks DLL internal policy constraints (advance rate caps, margin floors) before generating customer output.
5. **Insight & Narrative Agent** (Sequential)
   - Icon: `InsightIcon`
   - Description: "Sequential LLM (Bedrock)"
   - Details: Generates pricing rationale, talking points, and term sheet language.
6. **HITL Escalation Agent** (Conditional)
   - Icon: `HITLIcon`
   - Description: "Conditional LLM (Bedrock)"
   - Details: Only runs if confidence < 85%. Writes formal analyst escalation brief.

## 2. Update `PricingWorkbench` Page Components

### Add Compliance Status Display
Create a new component `frontend/src/components/PricingResults/CompliancePanel.tsx`.
- It should read `result.compliance.policy_status` (PASS, WARN, BLOCK).
- Display a green check for PASS, yellow warning for WARN, red alert for BLOCK.
- List the `policy_findings` array below the status.
- Integrate this panel into `PricingWorkbench.tsx` below the `PricingMetrics` component.

### Update `AgentActivityPanel` (if it exists) or create one
If there is an agent activity log on the workbench, ensure it lists all 6 agents. It should read `result.pipeline_meta.agents_executed` from the backend response and display them as a checklist. Note that Agent 3 might say "[SKIPPED]" for Flow deals, and Agent 6 might say "[SKIPPED]" for high-confidence deals.

### Update `BedrockInsightsPanel.tsx`
Ensure this panel correctly displays the new outputs from Agent 5 (`pricing_rationale`, `risk_summary`, `negotiation_talking_pts`, `term_sheet_language`).

### Update `HITLFlagBanner.tsx`
Ensure this banner correctly displays the outputs from Agent 6 (`hitl_flag_reason`, `primary_risk_driver`, `analyst_action_required`, `escalation_level`). It should only appear if `result.pricing.hitl_flag` is not "NONE".

## 3. Update API Types (`frontend/src/services/api.ts`)
Update the `EvaluateResponse` interface to include the new data structures returned by the 6-agent backend:
- Add `compliance` object (policy_status, policy_findings, policy_summary).
- Add `hitl_detail` object (hitl_flag_reason, primary_risk_driver, analyst_action_required, escalation_level).
- Add `pipeline_meta` object (agents_executed, parallel_agents, conditional_agents_triggered).
