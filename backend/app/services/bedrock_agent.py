"""
DLL Advanced Pricing Engine — Bedrock Agent Service (8-Agent Architecture)
===========================================================================
Eight agents in execution order:
  Agent 1: Data Intelligence     → LLM (validates, cleanses, enriches deal data)
  Agent 2: Risk Classification   → XGBoost mock (in pricing_engine.py)
  Agent 3: Market Pricing        → Math/rules (in pricing_engine.py)
  Agent 4: Scenario Optimizer    → PARALLEL LLM (4 concurrent calls via asyncio.gather)
  Agent 5: Compliance & Policy   → Sequential LLM (checks DLL policy constraints)
  Agent 6: Insight & Narrative   → Sequential LLM (generates analyst/dealer language)
  Agent 7: HITL Escalation       → Conditional LLM (only if confidence < 85%)
  Agent 8: Validator             → Sequential LLM (cross-checks output harmony, auto-corrects)

In DEMO_MODE=true: uses OpenAI proxy (gpt-4.1-mini)
In DEMO_MODE=false: uses AWS Bedrock (Claude Sonnet 4)
"""
import asyncio
import json
import logging
import re
import time
from typing import Dict, Any, List, Optional
import boto3
from openai import OpenAI
from app.core.config import settings

logger = logging.getLogger(__name__)


# ─────────────────────────────────────────────────────────────────────────────
# AGENT 1: Data Intelligence Agent — System Prompt
# ─────────────────────────────────────────────────────────────────────────────
DATA_INTELLIGENCE_SYSTEM_PROMPT = """You are a Data Intelligence Agent for DLL's equipment financing platform.
Your job is to validate, cleanse, and enrich incoming deal data before it enters the pricing pipeline.

Given dealer, customer, and equipment information, you must:
1. Validate completeness — check for missing required fields
2. Flag data quality issues — inconsistencies, suspicious values, outliers
3. Enrich sparse data — infer reasonable defaults or estimates
4. Cross-reference entities — verify dealer-customer relationships, equipment compatibility
5. Compute derived attributes — tenure, utilization patterns, risk indicators

Return a JSON object with this EXACT structure:
{
  "data_quality_score": <0-100 integer>,
  "validation_status": "PASS" | "WARN" | "FAIL",
  "warnings": ["<warning 1>", "<warning 2>"],
  "enrichments": {
    "dealer_enrichment": { <any derived dealer attributes> },
    "customer_enrichment": { <any derived customer attributes> },
    "equipment_enrichment": { <any derived equipment attributes> }
  },
  "cross_entity_insights": "<relationship observations>",
  "recommended_actions": ["<action 1>", "<action 2>"]
}

Be precise and factual. Do not fabricate data — only infer when logically supported."""

# ─────────────────────────────────────────────────────────────────────────────
# SYSTEM PROMPTS FOR EACH LLM AGENT
# ─────────────────────────────────────────────────────────────────────────────

SCENARIO_OPTIMIZER_SYSTEM = """You are the Scenario Optimizer Agent for DLL's Advanced Pricing Engine.
Evaluate ONE specific financing structure's risk/return profile and recalculate metrics.

Your task:
1. Assess how the given advance_rate and residual_value affect deal economics
2. Recalculate projected_roa and projected_nim for this structure
3. Provide a 1-sentence scenario_assessment
4. Provide an optimization_note explaining why this structure is or isn't optimal

Terminology: advance rate, residual value, ROA, NIM, margin spread, cost of funds, risk-adjusted return.
Return ONLY a valid JSON object with keys: scenario_assessment, roa_adjusted, nim_adjusted, is_optimal, optimization_note"""

COMPLIANCE_POLICY_SYSTEM = """You are the Compliance and Policy Agent for DLL's Advanced Pricing Engine.
Check the proposed pricing against DLL's internal policy constraints:

POLICY RULES:
1. Advance Rate must not exceed 90%
2. Minimum Margin Floor: Band A = 150bps, Band B = 120bps, Band C = 80bps
3. Maximum Expected Loss Rate: 8% (deals above this require escalation)
4. Sector Concentration: flag if sector_risk_score < 50
5. Vendor Relationship: flag if vendor_rel_score < 40

Evaluate all rules and output:
- policy_status: "PASS" (all rules OK), "WARN" (soft violations), or "BLOCK" (hard violations)
- policy_findings: array of strings, each citing the specific rule and actual value
- policy_summary: 1-sentence summary of compliance outcome
- recommended_adjustments: array of specific parameter changes to achieve compliance (empty if PASS)

Return ONLY a valid JSON object with keys: policy_status, policy_findings, policy_summary, recommended_adjustments"""

INSIGHT_NARRATIVE_SYSTEM = """You are the Insight and Narrative Agent for DLL's Advanced Pricing Engine.
Generate analyst-facing and dealer-facing language for a vendor finance deal.

Your task:
1. pricing_rationale: 2-3 sentences for the analyst. Reference specific numbers. If compliance returned WARN or BLOCK, you MUST acknowledge it.
2. risk_summary: 1-2 sentences. References risk band, expected loss rate, and top risk drivers.
3. negotiation_talking_pts: Array of exactly 3 strings. Each must reference at least one specific number. Dealer-facing, persuasive.
4. term_sheet_language: One formal paragraph. Ready to send to dealer. Includes deal size, term, rate, advance rate, residual value.

Terminology: vendor finance, cost of funds, advance rate, residual value, margin spread (bps), NIM, ROA, risk band, delinquency probability, collateral quality, expected loss rate.
Do NOT soften risk framing for Risk Band C deals or confidence scores below 70%.
Return ONLY a valid JSON object with keys: pricing_rationale, risk_summary, negotiation_talking_pts, term_sheet_language"""

HITL_ESCALATION_SYSTEM = """You are the HITL Escalation Agent for DLL's Advanced Pricing Engine.
Write a formal analyst escalation brief for a deal below the auto-approval threshold.

Your task:
1. hitl_flag_reason: 3-4 sentence formal brief. Reference exact scores, rates, values. No generic language.
2. primary_risk_driver: Single phrase identifying the most important risk factor.
3. analyst_action_required: Specific action the analyst must take.
4. escalation_level: "SENIOR_ANALYST" for SOFT flags, "RISK_COMMITTEE" for HARD flags.

Use DLL vendor finance terminology. Be precise and auditable.
Return ONLY a valid JSON object with keys: hitl_flag_reason, primary_risk_driver, analyst_action_required, escalation_level"""


class BedrockAgentService:

    @staticmethod
    def _get_openai_client():
        return OpenAI()  # Uses OPENAI_API_KEY from env

    @staticmethod
    def _get_bedrock_client():
        return boto3.client(
            "bedrock-runtime",
            region_name=settings.AWS_REGION,
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
        )

    @staticmethod
    def _call_llm(system: str, user: str) -> dict:
        model = settings.DEMO_MODEL if settings.DEMO_MODE else settings.BEDROCK_MODEL_ID
        logger.info(f"Calling LLM model: {model} (DEMO_MODE={settings.DEMO_MODE})")

        if settings.DEMO_MODE:
            # Use OpenAI for demo
            client = BedrockAgentService._get_openai_client()
            resp = client.chat.completions.create(
                model=model,
                messages=[
                    {"role": "system", "content": system},
                    {"role": "user",   "content": user},
                ],
                temperature=0.3,
                response_format={"type": "json_object"},
            )
            result = json.loads(resp.choices[0].message.content)
            result["_meta"] = {
                "model": model,
                "prompt_tokens": resp.usage.prompt_tokens,
                "completion_tokens": resp.usage.completion_tokens,
            }
            return result
        else:
            # Use AWS Bedrock with Converse API
            client = BedrockAgentService._get_bedrock_client()
            try:
                response = client.converse(
                    modelId=model,
                    messages=[
                        {"role": "user", "content": [{"text": user}]}
                    ],
                    system=[{"text": system}],
                    inferenceConfig={
                        "maxTokens": 4096,
                        "temperature": 0.3,
                    }
                )
                content = response["output"]["message"]["content"][0]["text"]
                logger.info(f"Bedrock response: {content[:500]}")
                
                # Try to parse JSON, extract from markdown if needed
                try:
                    result = json.loads(content)
                except json.JSONDecodeError:
                    # Try to extract JSON from markdown code block
                    json_match = re.search(r'```(?:json)?\s*(\{[\s\S]*?\})\s*```', content)
                    if json_match:
                        result = json.loads(json_match.group(1))
                    else:
                        # Try to find raw JSON object
                        json_match = re.search(r'\{[\s\S]*\}', content)
                        if json_match:
                            result = json.loads(json_match.group(0))
                        else:
                            raise
                
                result["_meta"] = {
                    "model": model,
                    "input_tokens": response.get("usage", {}).get("inputTokens", 0),
                    "output_tokens": response.get("usage", {}).get("outputTokens", 0),
                }
                return result
            except Exception as e:
                logger.error(f"Bedrock API error: {e}")
                raise


# ─────────────────────────────────────────────────────────────────────────────
# AGENT 1: DATA INTELLIGENCE AGENT (Validates, cleanses, enriches deal data)
# ─────────────────────────────────────────────────────────────────────────────

async def run_data_intelligence_agent(
    dealer: Dict[str, Any],
    customer: Dict[str, Any],
    equipment: Dict[str, Any],
    deal_context: Dict[str, Any],
    bedrock_logs: List[Dict[str, Any]],
) -> Dict[str, Any]:
    """
    Agent 1: Data Intelligence Agent
    Validates, cleanses, and enriches incoming deal data before pipeline runs.
    Returns: { data_quality_score, validation_status, warnings, enrichments, ... }
    """
    logger.info("DataIntelligenceAgent: validating and enriching deal data")
    start_time = time.time()
    
    prompt = f"""Analyze this deal data for completeness, data quality, and enrichment opportunities.

DEALER INFORMATION:
  Name: {dealer.get('name', 'MISSING')}
  Tier: {dealer.get('tier', 'MISSING')}
  Region: {dealer.get('region', 'MISSING')}
  Relationship Score: {dealer.get('vendor_rel_score', 'MISSING')}
  YTD Volume: ${dealer.get('ytd_volume', 0):,.0f}
  Active Since: {dealer.get('active_since', 'MISSING')}

CUSTOMER INFORMATION:
  Name: {customer.get('name', 'MISSING')}
  Credit Rating: {customer.get('credit_rating', 'MISSING')}
  Industry: {customer.get('industry', 'MISSING')}
  Annual Revenue: ${customer.get('annual_revenue', 0):,.0f}
  Years in Business: {customer.get('years_in_business', 'MISSING')}
  Existing DLL Customer: {customer.get('is_existing', False)}

EQUIPMENT INFORMATION:
  Type: {equipment.get('type', 'MISSING')}
  Manufacturer: {equipment.get('manufacturer', 'MISSING')}
  Model: {equipment.get('model', 'MISSING')}
  MSRP: ${equipment.get('msrp', 0):,.0f}
  Residual Category: {equipment.get('residual_category', 'MISSING')}
  Sector: {equipment.get('sector', 'MISSING')}

DEAL PARAMETERS:
  Deal Size: ${deal_context.get('deal_size', 0):,.0f}
  Term: {deal_context.get('term_months', 'MISSING')} months
  Deal Type: {deal_context.get('deal_type', 'MISSING')}

Validate completeness, identify quality issues, and suggest enrichments."""

    try:
        result = BedrockAgentService._call_llm(DATA_INTELLIGENCE_SYSTEM_PROMPT, prompt)
        latency_ms = round((time.time() - start_time) * 1000)
        
        # Log this Bedrock call
        bedrock_logs.append({
            "agent": "Agent1/DataIntelligence",
            "model": result.get("_meta", {}).get("model", "unknown"),
            "input_tokens": result.get("_meta", {}).get("input_tokens") or result.get("_meta", {}).get("prompt_tokens", 0),
            "output_tokens": result.get("_meta", {}).get("output_tokens") or result.get("_meta", {}).get("completion_tokens", 0),
            "latency_ms": latency_ms,
            "status": "success",
        })
        
        return {
            "data_quality_score": result.get("data_quality_score", 85),
            "validation_status": result.get("validation_status", "PASS"),
            "warnings": result.get("warnings", []),
            "enrichments": result.get("enrichments", {}),
            "cross_entity_insights": result.get("cross_entity_insights", ""),
            "recommended_actions": result.get("recommended_actions", []),
            "_meta": result.get("_meta", {}),
        }
    except Exception as e:
        logger.error(f"DataIntelligenceAgent failed: {e}")
        latency_ms = round((time.time() - start_time) * 1000)
        
        # Log failed call
        bedrock_logs.append({
            "agent": "Agent1/DataIntelligence",
            "model": settings.DEMO_MODEL if settings.DEMO_MODE else settings.BEDROCK_MODEL_ID,
            "input_tokens": 0,
            "output_tokens": 0,
            "latency_ms": latency_ms,
            "status": "error",
            "error": str(e),
        })
        
        # Return default values on failure
        return {
            "data_quality_score": 70,
            "validation_status": "WARN",
            "warnings": [f"Data validation failed: {str(e)}"],
            "enrichments": {},
            "cross_entity_insights": "Unable to analyze entity relationships.",
            "recommended_actions": ["Manual data review recommended"],
            "_meta": {},
        }


# ─────────────────────────────────────────────────────────────────────────────
# AGENT 4: SCENARIO OPTIMIZER (PARALLEL — runs 4 concurrent LLM calls)
# ─────────────────────────────────────────────────────────────────────────────

async def run_scenario_optimizer_agent(
    structure_label: str,
    advance_rate: float,
    residual_value: float,
    risk: Dict[str, Any],
    pricing: Dict[str, Any],
    deal_context: Dict[str, Any],
    bedrock_logs: List[Dict[str, Any]],
) -> Dict[str, Any]:
    """
    Evaluates ONE financing structure. Called 4 times in parallel.
    Returns: { label, advance_rate, residual_value, projected_roa, projected_nim, 
               monthly_payment, scenario_assessment, optimization_note, is_optimal }
    """
    logger.info(f"ScenarioOptimizerAgent: evaluating {structure_label}")
    start_time = time.time()
    
    # Calculate adjusted metrics based on structure parameters
    base_advance = deal_context.get("advance_rate", 0.78)
    base_residual = deal_context.get("residual_value", 0.25)
    deal_size = deal_context.get("deal_size", 0)
    
    # ROA/NIM adjustments based on advance rate delta
    adv_delta = advance_rate - base_advance
    res_delta = residual_value - base_residual
    
    # Higher advance = more capital deployed = lower ROA (simplified model)
    roa_adjustment = -abs(adv_delta) * 8  # ~8% ROA hit per 10% advance increase
    nim_adjustment = -abs(adv_delta) * 5  # ~5% NIM hit per 10% advance increase
    
    adjusted_roa = round(pricing.get("projected_roa", 2.0) + roa_adjustment, 2)
    adjusted_nim = round(pricing.get("projected_nim", 1.5) + nim_adjustment, 2)
    
    # Monthly payment calculation
    monthly_factor = 1.0 + (adv_delta * 0.5) - (res_delta * 0.3)
    base_monthly = deal_size * pricing.get("all_in_rate", 0.08) / 12
    monthly_payment = round(base_monthly * monthly_factor, 0)

    prompt = f"""Evaluate this financing structure for a DLL vendor finance deal.

STRUCTURE: {structure_label}
  Advance Rate: {advance_rate * 100:.0f}%
  Residual Value: {residual_value * 100:.0f}%
  Calculated ROA: {adjusted_roa}%
  Calculated NIM: {adjusted_nim}%

DEAL CONTEXT:
  Dealer: {deal_context.get('dealer_name')} ({deal_context.get('dealer_tier')})
  Customer: {deal_context.get('customer_name')} | Credit: {deal_context.get('credit_rating')}
  Deal Size: ${deal_size:,.0f} | Term: {deal_context.get('term_months')} months
  Risk Band: {risk.get('risk_band')} | Expected Loss: {risk.get('expected_loss_rate', 0) * 100:.2f}%

Provide:
1. scenario_assessment: 1 sentence evaluating this structure's risk/return profile
2. is_optimal: true if this is likely the best structure for DLL's portfolio, false otherwise
3. optimization_note: 1 sentence explaining why this structure is or isn't optimal"""

    try:
        result = BedrockAgentService._call_llm(SCENARIO_OPTIMIZER_SYSTEM, prompt)
        latency_ms = round((time.time() - start_time) * 1000)
        
        # Log this Bedrock call
        bedrock_logs.append({
            "agent": f"Agent4/Scenario[{structure_label}]",
            "model": result.get("_meta", {}).get("model", "unknown"),
            "input_tokens": result.get("_meta", {}).get("input_tokens") or result.get("_meta", {}).get("prompt_tokens", 0),
            "output_tokens": result.get("_meta", {}).get("output_tokens") or result.get("_meta", {}).get("completion_tokens", 0),
            "latency_ms": latency_ms,
            "status": "success",
        })
        
        return {
            "label": structure_label,
            "advance_rate": advance_rate,
            "residual_value": residual_value,
            "projected_roa": adjusted_roa,
            "projected_nim": adjusted_nim,
            "monthly_payment": monthly_payment,
            "scenario_assessment": result.get("scenario_assessment", "Assessment unavailable."),
            "optimization_note": result.get("optimization_note", ""),
            "is_optimal": result.get("is_optimal", False),
            "is_recommended": False,  # Set by parallel orchestrator
            "_meta": result.get("_meta", {}),
        }
    except Exception as e:
        logger.error(f"ScenarioOptimizerAgent failed for {structure_label}: {e}")
        latency_ms = round((time.time() - start_time) * 1000)
        
        # Log failed call
        bedrock_logs.append({
            "agent": f"Agent4/Scenario[{structure_label}]",
            "model": settings.DEMO_MODEL if settings.DEMO_MODE else settings.BEDROCK_MODEL_ID,
            "input_tokens": 0,
            "output_tokens": 0,
            "latency_ms": latency_ms,
            "status": "error",
            "error": str(e),
        })
        
        return {
            "label": structure_label,
            "advance_rate": advance_rate,
            "residual_value": residual_value,
            "projected_roa": adjusted_roa,
            "projected_nim": adjusted_nim,
            "monthly_payment": monthly_payment,
            "scenario_assessment": "Assessment unavailable due to LLM error.",
            "optimization_note": "",
            "is_optimal": False,
            "is_recommended": False,
        }


async def run_parallel_scenario_optimizer(
    risk: Dict[str, Any],
    pricing: Dict[str, Any],
    deal_context: Dict[str, Any],
    bedrock_logs: List[Dict[str, Any]],
) -> List[Dict[str, Any]]:
    """
    Launches 4 scenario evaluations in PARALLEL using asyncio.gather().
    This is the ONLY parallel step in the 8-agent pipeline.
    After gathering, sets is_recommended=True on the structure with highest ROA.
    """
    logger.info(f"ParallelScenarioOptimizer: launching 4 concurrent agents")
    
    base_advance = deal_context.get("advance_rate", 0.78)
    base_residual = deal_context.get("residual_value", 0.25)
    
    structures = [
        ("Conservative", base_advance - 0.08, base_residual + 0.10),
        ("Balanced",     base_advance,        base_residual),
        ("Aggressive",   base_advance + 0.08, base_residual - 0.10),
        ("Custom",       base_advance - 0.04, base_residual + 0.05),
    ]
    
    # Create tasks for parallel execution
    tasks = [
        run_scenario_optimizer_agent(label, adv, res, risk, pricing, deal_context, bedrock_logs)
        for label, adv, res in structures
    ]
    
    # Execute all 4 in parallel
    results = await asyncio.gather(*tasks)
    
    # Find best ROA and mark as recommended
    best_idx = max(range(len(results)), key=lambda i: float(results[i].get("projected_roa", 0)))
    for i, r in enumerate(results):
        r["is_recommended"] = (i == best_idx)
    
    logger.info(f"ParallelScenarioOptimizer: completed. Best structure: {results[best_idx]['label']}")
    return list(results)


# ─────────────────────────────────────────────────────────────────────────────
# AGENT 5: COMPLIANCE & POLICY (Sequential)
# ─────────────────────────────────────────────────────────────────────────────

async def run_compliance_policy_agent(
    risk: Dict[str, Any],
    pricing: Dict[str, Any],
    deal_context: Dict[str, Any],
    scenarios: Optional[List[Dict]] = None,
    bedrock_logs: List[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    """
    Checks DLL internal policy constraints.
    Returns: { policy_status, policy_findings, policy_summary, recommended_adjustments }
    policy_status: "PASS", "WARN", or "BLOCK"
    """
    logger.info(f"CompliancePolicyAgent: checking deal {deal_context.get('deal_id')}")
    start_time = time.time()
    if bedrock_logs is None:
        bedrock_logs = []
    
    advance_rate = deal_context.get("advance_rate", 0.78)
    risk_band = risk.get("risk_band", "B")
    margin_bps = pricing.get("margin_bps", 150)
    el_rate = risk.get("expected_loss_rate", 0.02)
    sector_score = risk.get("sector_risk_score", 70)
    vendor_score = risk.get("vendor_rel_score", 75)

    scenarios_text = ""
    if scenarios:
        scenarios_text = "\n\nSCENARIOS EVALUATED:\n"
        for s in scenarios:
            scenarios_text += f"  - {s['label']}: Advance {s['advance_rate']*100:.0f}%, Residual {s['residual_value']*100:.0f}%, ROA {s['projected_roa']}%\n"

    prompt = f"""Check this DLL vendor finance deal against internal policy constraints.

POLICY RULES TO CHECK:
1. Advance Rate Cap: must not exceed 90%
2. Minimum Margin Floor: Band A = 150bps, Band B = 120bps, Band C = 80bps
3. Maximum Expected Loss Rate: 8% (deals above require BLOCK)
4. Sector Concentration: flag WARN if sector_risk_score < 50
5. Vendor Relationship: flag WARN if vendor_rel_score < 40

DEAL PARAMETERS:
  Advance Rate: {advance_rate * 100:.0f}%
  Risk Band: {risk_band}
  Margin: {margin_bps} bps
  Expected Loss Rate: {el_rate * 100:.2f}%
  Sector Risk Score: {sector_score}/100
  Vendor Relationship Score: {vendor_score}/100
  Deal Size: ${deal_context.get('deal_size', 0):,.0f}
  Customer Credit: {deal_context.get('credit_rating')}
{scenarios_text}

Evaluate ALL rules and return policy_status, policy_findings, policy_summary, recommended_adjustments."""

    try:
        result = BedrockAgentService._call_llm(COMPLIANCE_POLICY_SYSTEM, prompt)
        latency_ms = round((time.time() - start_time) * 1000)
        
        # Log this Bedrock call
        bedrock_logs.append({
            "agent": "Agent5/CompliancePolicy",
            "model": result.get("_meta", {}).get("model", "unknown"),
            "input_tokens": result.get("_meta", {}).get("input_tokens") or result.get("_meta", {}).get("prompt_tokens", 0),
            "output_tokens": result.get("_meta", {}).get("output_tokens") or result.get("_meta", {}).get("completion_tokens", 0),
            "latency_ms": latency_ms,
            "status": "success",
        })
        
        return {
            "policy_status": result.get("policy_status", "PASS"),
            "policy_findings": result.get("policy_findings", []),
            "policy_summary": result.get("policy_summary", "Compliance check completed."),
            "recommended_adjustments": result.get("recommended_adjustments", []),
            "_meta": result.get("_meta", {}),
        }
    except Exception as e:
        logger.error(f"CompliancePolicyAgent failed: {e}")
        latency_ms = round((time.time() - start_time) * 1000)
        
        # Log failed call
        bedrock_logs.append({
            "agent": "Agent5/CompliancePolicy",
            "model": settings.DEMO_MODEL if settings.DEMO_MODE else settings.BEDROCK_MODEL_ID,
            "input_tokens": 0,
            "output_tokens": 0,
            "latency_ms": latency_ms,
            "status": "error",
            "error": str(e),
        })
        
        # Fallback: do basic rule checks locally
        findings = []
        status = "PASS"
        
        if advance_rate > 0.90:
            findings.append(f"BLOCK: Advance rate {advance_rate*100:.0f}% exceeds 90% cap")
            status = "BLOCK"
        if el_rate > 0.08:
            findings.append(f"BLOCK: Expected loss {el_rate*100:.1f}% exceeds 8% maximum")
            status = "BLOCK"
        if sector_score < 50:
            findings.append(f"WARN: Sector risk score {sector_score} below 50 threshold")
            if status == "PASS": status = "WARN"
        if vendor_score < 40:
            findings.append(f"WARN: Vendor relationship score {vendor_score} below 40 threshold")
            if status == "PASS": status = "WARN"
            
        return {
            "policy_status": status,
            "policy_findings": findings,
            "policy_summary": "Fallback compliance check completed.",
            "recommended_adjustments": [],
        }


# ─────────────────────────────────────────────────────────────────────────────
# AGENT 6: INSIGHT & NARRATIVE (Sequential — needs compliance output)
# ─────────────────────────────────────────────────────────────────────────────

async def run_insight_narrative_agent(
    deal_context: Dict[str, Any],
    risk: Dict[str, Any],
    pricing: Dict[str, Any],
    compliance: Dict[str, Any],
    scenarios: Optional[List[Dict]] = None,
    bedrock_logs: List[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    """
    Generates analyst-facing and dealer-facing language.
    MUST acknowledge any WARN or BLOCK from compliance agent.
    Returns: { pricing_rationale, risk_summary, negotiation_talking_pts, term_sheet_language }
    """
    logger.info(f"InsightNarrativeAgent: generating for deal {deal_context.get('deal_id')}")
    start_time = time.time()
    if bedrock_logs is None:
        bedrock_logs = []

    scenarios_text = ""
    if scenarios:
        scenarios_text = "\n\nPARALLEL FINANCING SCENARIOS:\n"
        for s in scenarios:
            rec = " [RECOMMENDED]" if s.get("is_recommended") else ""
            scenarios_text += (
                f"  - {s['label']}{rec}: Advance {float(s['advance_rate'])*100:.0f}%, "
                f"Residual {float(s['residual_value'])*100:.0f}%, "
                f"ROA {s['projected_roa']}%, Monthly ${float(s['monthly_payment']):,.0f}\n"
            )

    compliance_text = f"""
COMPLIANCE STATUS: {compliance.get('policy_status', 'PASS')}
  Summary: {compliance.get('policy_summary', 'N/A')}
  Findings: {', '.join(compliance.get('policy_findings', [])) or 'None'}
"""

    prompt = f"""Generate pricing insights for this DLL vendor finance deal.

DEAL CONTEXT:
  Dealer: {deal_context.get('dealer_name')} ({deal_context.get('dealer_tier')})
  Customer: {deal_context.get('customer_name')} | Credit: {deal_context.get('credit_rating')}
  Segment: {deal_context.get('segment')} | Asset: {deal_context.get('asset_name')} ({deal_context.get('manufacturer')})
  Deal Size: ${float(deal_context.get('deal_size', 0)):,.0f} | Term: {deal_context.get('term_months')} months | Type: {deal_context.get('deal_type')}
  Advance Rate: {float(deal_context.get('advance_rate', 0))*100:.0f}% | Residual: {float(deal_context.get('residual_value', 0))*100:.0f}%

RISK MODEL OUTPUTS:
  Risk Band: {risk.get('risk_band')} | Expected Loss: {float(risk.get('expected_loss_rate', 0))*100:.2f}%
  Delinquency Probability: {float(risk.get('delinquency_prob', 0))*100:.1f}%
  Sector Risk Score: {risk.get('sector_risk_score')}/100
  Collateral Quality: {risk.get('collateral_quality')}/100
  Confidence Score: {risk.get('confidence_score')}%

PRICING OUTPUTS:
  Buy Rate: {float(pricing.get('buy_rate', 0))*100:.2f}% | Margin: {pricing.get('margin_bps')} bps
  All-in Rate: {float(pricing.get('all_in_rate', 0))*100:.2f}%
  Projected ROA: {pricing.get('projected_roa')}% | NIM: {pricing.get('projected_nim')}%
  HITL Flag: {pricing.get('hitl_flag')}
{compliance_text}{scenarios_text}

IMPORTANT: If compliance status is WARN or BLOCK, you MUST acknowledge it in pricing_rationale.
IMPORTANT: If HITL Flag is HARD, the term_sheet_language field MUST be a formal pending-review notice stating that the deal has been escalated to the Risk Committee and a term sheet CANNOT be issued until analyst approval is received. Do NOT write approving or offer language for HARD flagged deals.
IMPORTANT: If HITL Flag is SOFT, the term_sheet_language MUST open with a conditional qualifier (e.g. 'Subject to analyst review and approval...') before the deal terms.
Generate: pricing_rationale, risk_summary, negotiation_talking_pts (exactly 3), term_sheet_language."""

    try:
        result = BedrockAgentService._call_llm(INSIGHT_NARRATIVE_SYSTEM, prompt)
        latency_ms = round((time.time() - start_time) * 1000)
        
        # Log this Bedrock call
        bedrock_logs.append({
            "agent": "Agent6/InsightNarrative",
            "model": result.get("_meta", {}).get("model", "unknown"),
            "input_tokens": result.get("_meta", {}).get("input_tokens") or result.get("_meta", {}).get("prompt_tokens", 0),
            "output_tokens": result.get("_meta", {}).get("output_tokens") or result.get("_meta", {}).get("completion_tokens", 0),
            "latency_ms": latency_ms,
            "status": "success",
        })
        
        return {
            "pricing_rationale": result.get("pricing_rationale", "Pricing rationale unavailable."),
            "risk_summary": result.get("risk_summary", f"Risk Band {risk.get('risk_band')} | EL {float(risk.get('expected_loss_rate',0))*100:.2f}%"),
            "negotiation_talking_pts": result.get("negotiation_talking_pts", ["Contact pricing desk for talking points."]),
            "term_sheet_language": result.get("term_sheet_language", "Term sheet generation unavailable."),
            "_meta": result.get("_meta", {}),
        }
    except Exception as e:
        logger.error(f"InsightNarrativeAgent failed: {e}")
        latency_ms = round((time.time() - start_time) * 1000)
        
        # Log failed call
        bedrock_logs.append({
            "agent": "Agent6/InsightNarrative",
            "model": settings.DEMO_MODEL if settings.DEMO_MODE else settings.BEDROCK_MODEL_ID,
            "input_tokens": 0,
            "output_tokens": 0,
            "latency_ms": latency_ms,
            "status": "error",
            "error": str(e),
        })
        
        return {
            "pricing_rationale": "Insight generation unavailable. Review pricing data directly.",
            "risk_summary": f"Risk Band {risk.get('risk_band')} | EL {float(risk.get('expected_loss_rate',0))*100:.2f}%",
            "negotiation_talking_pts": ["Contact pricing desk for talking points."],
            "term_sheet_language": "Term sheet generation unavailable.",
        }


# ─────────────────────────────────────────────────────────────────────────────
# AGENT 7: HITL ESCALATION (Conditional — only if confidence < 85%)
# ─────────────────────────────────────────────────────────────────────────────

async def run_hitl_escalation_agent(
    deal_context: Dict[str, Any],
    risk: Dict[str, Any],
    pricing: Dict[str, Any],
    compliance: Dict[str, Any],
    insights: Dict[str, Any],
    bedrock_logs: List[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    """
    CONDITIONAL: Only call when confidence_score < HITL_SOFT_THRESHOLD (85%).
    Writes formal analyst escalation brief.
    Returns: { hitl_flag_reason, primary_risk_driver, analyst_action_required, escalation_level }
    escalation_level: "SENIOR_ANALYST" for SOFT, "RISK_COMMITTEE" for HARD
    """
    conf = risk.get("confidence_score", 100)
    hitl_flag = pricing.get("hitl_flag", "NONE")
    
    if conf >= settings.HITL_SOFT_THRESHOLD:
        return {}  # No escalation needed
    
    logger.info(f"HITLEscalationAgent: generating brief for deal {deal_context.get('deal_id')} (conf={conf}%)")
    start_time = time.time()
    if bedrock_logs is None:
        bedrock_logs = []

    escalation_level = "RISK_COMMITTEE" if hitl_flag == "HARD" else "SENIOR_ANALYST"

    prompt = f"""Generate a HITL escalation brief for this DLL deal.

ESCALATION TRIGGER: Confidence score {conf}% (threshold: {settings.HITL_SOFT_THRESHOLD}%)
FLAG TYPE: {hitl_flag} → Escalation Level: {escalation_level}

DEAL SUMMARY:
  Dealer: {deal_context.get('dealer_name')} ({deal_context.get('dealer_tier')})
  Customer: {deal_context.get('customer_name')} | Credit: {deal_context.get('credit_rating')}
  Asset: {deal_context.get('asset_name')} | Size: ${float(deal_context.get('deal_size',0)):,.0f} / {deal_context.get('term_months')} months

RISK FACTORS:
  Risk Band: {risk.get('risk_band')} | Expected Loss: {float(risk.get('expected_loss_rate',0))*100:.2f}%
  Delinquency Probability: {float(risk.get('delinquency_prob',0))*100:.1f}%
  Sector Risk Score: {risk.get('sector_risk_score')}/100
  Collateral Quality: {risk.get('collateral_quality')}/100
  Vendor Relationship: {risk.get('vendor_rel_score')}/100

PRICING:
  All-in Rate: {float(pricing.get('all_in_rate',0))*100:.2f}% | Margin: {pricing.get('margin_bps')} bps

COMPLIANCE: {compliance.get('policy_status', 'PASS')}
  {compliance.get('policy_summary', '')}

Generate: hitl_flag_reason (3-4 sentences), primary_risk_driver (1 phrase), analyst_action_required (specific action), escalation_level ("{escalation_level}")."""

    try:
        result = BedrockAgentService._call_llm(HITL_ESCALATION_SYSTEM, prompt)
        latency_ms = round((time.time() - start_time) * 1000)
        
        # Log this Bedrock call
        bedrock_logs.append({
            "agent": "Agent7/HITLEscalation",
            "model": result.get("_meta", {}).get("model", "unknown"),
            "input_tokens": result.get("_meta", {}).get("input_tokens") or result.get("_meta", {}).get("prompt_tokens", 0),
            "output_tokens": result.get("_meta", {}).get("output_tokens") or result.get("_meta", {}).get("completion_tokens", 0),
            "latency_ms": latency_ms,
            "status": "success",
        })
        
        return {
            "hitl_flag_reason": result.get("hitl_flag_reason", "Manual review required."),
            "primary_risk_driver": result.get("primary_risk_driver", "Confidence below threshold"),
            "analyst_action_required": result.get("analyst_action_required", "Review deal parameters and approve/reject"),
            "escalation_level": result.get("escalation_level", escalation_level),
            "_meta": result.get("_meta", {}),
        }
    except Exception as e:
        logger.error(f"HITLEscalationAgent failed: {e}")
        latency_ms = round((time.time() - start_time) * 1000)
        
        # Log failed call
        bedrock_logs.append({
            "agent": "Agent7/HITLEscalation",
            "model": settings.DEMO_MODEL if settings.DEMO_MODE else settings.BEDROCK_MODEL_ID,
            "input_tokens": 0,
            "output_tokens": 0,
            "latency_ms": latency_ms,
            "status": "error",
            "error": str(e),
        })
        
        return {
            "hitl_flag_reason": f"Manual review required. Confidence {conf}% below {settings.HITL_SOFT_THRESHOLD}% threshold.",
            "primary_risk_driver": "Confidence below threshold",
            "analyst_action_required": "Review deal parameters and approve/reject",
            "escalation_level": escalation_level,
        }


# ─────────────────────────────────────────────────────────────────────────────
# AGENT 8: VALIDATOR AGENT (LLM — always runs, final pipeline step)
# ─────────────────────────────────────────────────────────────────────────────

VALIDATOR_SYSTEM = """You are the Validator Agent for DLL's Advanced Pricing Engine.
Your role is to audit all AI-generated output sections for correctness, number accuracy, and narrative harmony.

You will receive:
- The actual deal numbers (rates, scores, risk band, HITL flag, confidence score)
- All AI-generated text fields (pricing_rationale, risk_summary, negotiation_talking_pts, term_sheet_language)

Your task:
1. Verify every number cited in AI text matches the actual value (e.g. if all_in_rate is 6.45%, no text should say 6.50%)
2. Check tone coherence — Risk Band C / HARD / low confidence deals must use cautious language, NOT approving or enthusiastic language
3. Validate term_sheet_language: if hitl_flag is HARD, the term sheet MUST NOT contain approving offer language ("pleased to offer", "is prepared to offer", etc.). It must be a pending-review notice.
4. Check that risk_summary accurately reflects the risk band
5. Check that negotiation_talking_pts are factually consistent with pricing numbers
6. Assign a harmony_score 0-100 (100 = perfect alignment, 0 = major contradictions)

If issues are found, provide corrected text in the corrections fields.

Return ONLY a valid JSON object with keys:
- validation_status: "VALID" | "WARN" | "CORRECTED"
- issues_found: array of strings describing each issue (empty if VALID)
- corrections_applied: array of strings describing each correction made (empty if none)
- term_sheet_correction: corrected term_sheet_language string if it needed fixing, otherwise null
- pricing_rationale_correction: corrected pricing_rationale string if needed, otherwise null
- harmony_score: integer 0-100
- validation_summary: 1-sentence summary of validation outcome"""


async def run_validation_agent(
    assembled_result: Dict[str, Any],
    bedrock_logs: List[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    """
    Agent 8: Validates all AI-generated outputs for correctness and harmony.
    Always runs as the final pipeline step.
    Applies auto-corrections to assembled_result (mutates in place).
    Returns: { validation_status, issues_found, corrections_applied, harmony_score, validation_summary }
    """
    if bedrock_logs is None:
        bedrock_logs = []

    risk     = assembled_result.get("risk", {})
    pricing  = assembled_result.get("pricing", {})
    insights = assembled_result.get("ai_insights", {})
    comp     = assembled_result.get("compliance", {})
    deal_ctx = assembled_result.get("deal_context", {})

    deal_id = deal_ctx.get("deal_id", "UNKNOWN")
    logger.info(f"ValidatorAgent: auditing deal {deal_id}")
    start_time = time.time()

    # ── Deterministic pre-checks (no LLM cost) ──────────────────────────────
    pre_issues: List[str] = []
    hitl_flag   = pricing.get("hitl_flag", "NONE")
    conf_score  = risk.get("confidence_score", 100)
    comp_status = comp.get("policy_status", "PASS")
    risk_band   = risk.get("risk_band", "B")

    # Rule 1: Compliance BLOCK must force HARD hitl_flag
    if comp_status == "BLOCK" and hitl_flag != "HARD":
        pricing["hitl_flag"] = "HARD"
        pre_issues.append(f"AUTO-CORRECTED: compliance=BLOCK but hitl_flag={hitl_flag} — forced to HARD")

    # Rule 2: Confidence < 70 must be HARD
    if conf_score < 70 and hitl_flag not in ("HARD",):
        pricing["hitl_flag"] = "HARD"
        pre_issues.append(f"AUTO-CORRECTED: confidence={conf_score}% (<70%) but hitl_flag={hitl_flag} — forced to HARD")

    # Rule 3: Confidence >= 85 should not be HARD or SOFT (unless compliance blocked)
    if conf_score >= 85 and hitl_flag in ("HARD", "SOFT") and comp_status != "BLOCK":
        pre_issues.append(f"WARN: confidence={conf_score}% (≥85%) but hitl_flag={hitl_flag} — may be over-escalated")

    # ── LLM harmony check ────────────────────────────────────────────────────
    all_in_pct  = float(pricing.get("all_in_rate", 0)) * 100
    buy_rate_pct = float(pricing.get("buy_rate", 0)) * 100
    margin_bps  = pricing.get("margin_bps", 0)
    el_pct      = float(risk.get("expected_loss_rate", 0)) * 100
    roa         = pricing.get("projected_roa", 0)

    prompt = f"""Validate the following DLL deal AI outputs for accuracy and harmony.

ACTUAL DEAL NUMBERS:
  Deal ID: {deal_id}
  Risk Band: {risk_band}
  Confidence Score: {conf_score}%
  HITL Flag: {hitl_flag}
  Compliance Status: {comp_status}
  All-in Rate: {all_in_pct:.2f}%
  Buy Rate: {buy_rate_pct:.2f}%
  Margin: {margin_bps} bps
  Expected Loss: {el_pct:.2f}%
  Projected ROA: {roa}%
  Customer Credit: {deal_ctx.get('credit_rating', 'N/A')}

AI-GENERATED TEXT TO VALIDATE:
  pricing_rationale: "{insights.get('pricing_rationale', '')}"
  risk_summary: "{insights.get('risk_summary', '')}"
  negotiation_talking_pts: {insights.get('negotiation_talking_pts', [])}
  term_sheet_language: "{insights.get('term_sheet_language', '')}"

PRE-VALIDATION ISSUES FOUND: {pre_issues}

Check: number accuracy in text, tone coherence, term sheet appropriateness for HITL flag={hitl_flag}.
If hitl_flag is HARD, term_sheet_language MUST be a pending-review notice — provide correction if it contains offer language.
Return the validation JSON as specified."""

    try:
        result = BedrockAgentService._call_llm(VALIDATOR_SYSTEM, prompt)
        latency_ms = round((time.time() - start_time) * 1000)

        bedrock_logs.append({
            "agent": "Agent8/Validator",
            "model": result.get("_meta", {}).get("model", "unknown"),
            "input_tokens": result.get("_meta", {}).get("input_tokens") or result.get("_meta", {}).get("prompt_tokens", 0),
            "output_tokens": result.get("_meta", {}).get("output_tokens") or result.get("_meta", {}).get("completion_tokens", 0),
            "latency_ms": latency_ms,
            "status": "success",
        })

        v_status     = result.get("validation_status", "VALID")
        issues       = result.get("issues_found", []) + pre_issues
        corrections  = result.get("corrections_applied", [])
        harmony      = result.get("harmony_score", 100)
        summary      = result.get("validation_summary", "Validation complete.")

        # ── Apply LLM corrections to assembled_result ───────────────────────
        ts_fix = result.get("term_sheet_correction")
        if ts_fix:
            assembled_result["ai_insights"]["term_sheet_language"] = ts_fix
            if "Term sheet auto-corrected by Validator Agent" not in corrections:
                corrections.append("Term sheet auto-corrected by Validator Agent")
            v_status = "CORRECTED"

        pr_fix = result.get("pricing_rationale_correction")
        if pr_fix:
            assembled_result["ai_insights"]["pricing_rationale"] = pr_fix
            corrections.append("Pricing rationale auto-corrected by Validator Agent")
            v_status = "CORRECTED"

        if pre_issues and v_status == "VALID":
            v_status = "CORRECTED"

        return {
            "validation_status":  v_status,
            "issues_found":       issues,
            "corrections_applied": corrections,
            "harmony_score":      harmony,
            "validation_summary": summary,
            "agent": "Agent8/Validator",
            "latency_ms": latency_ms,
        }

    except Exception as e:
        logger.error(f"ValidatorAgent failed: {e}")
        latency_ms = round((time.time() - start_time) * 1000)

        bedrock_logs.append({
            "agent": "Agent8/Validator",
            "model": settings.DEMO_MODEL if settings.DEMO_MODE else settings.BEDROCK_MODEL_ID,
            "input_tokens": 0,
            "output_tokens": 0,
            "latency_ms": latency_ms,
            "status": "error",
            "error": str(e),
        })

        # Still apply deterministic corrections even if LLM failed
        all_corrections = pre_issues if pre_issues else []
        v_status = "CORRECTED" if pre_issues else "VALID"

        return {
            "validation_status":  v_status,
            "issues_found":       pre_issues,
            "corrections_applied": all_corrections,
            "harmony_score":      90,
            "validation_summary": "LLM validation unavailable; deterministic checks applied.",
            "agent": "Agent8/Validator",
            "latency_ms": latency_ms,
        }


# ─────────────────────────────────────────────────────────────────────────────
# LEGACY COMPATIBILITY (for existing code that uses BedrockAgentService directly)
# ─────────────────────────────────────────────────────────────────────────────

# Keep old method signatures for backward compatibility
BedrockAgentService.generate_insights = staticmethod(lambda *args, **kwargs: run_insight_narrative_agent(*args, compliance={}, **kwargs))
BedrockAgentService.generate_hitl_reason = staticmethod(lambda deal_ctx, risk, pricing: run_hitl_escalation_agent(deal_ctx, risk, pricing, {}, {}))
