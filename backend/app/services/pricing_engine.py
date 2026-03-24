"""
DLL Pricing Engine — 8-Agent Orchestrator Service v2.0
=======================================================
Orchestrates the full 8-agent pipeline with ENHANCED RISK MODELS:

  Agent 1: Data Intelligence     → LLM (validates, cleanses, enriches deal data)
  Agent 2: Risk Classification   → XGBoost + ENHANCED ML MODELS:
           • Payment Behavior Scoring (customer payment reliability)
           • Equipment Residual Intelligence (depreciation prediction)
           • Dealer Health Scoring (dynamic dealer risk)
           • Market-Adjusted PD/LGD (macro factor integration)
  Agent 3: Market Pricing        → Math/rules (sequential, deterministic)
  Agent 4: Scenario Optimizer    → PARALLEL LLM (4 concurrent Bedrock calls)
  Agent 5: Compliance & Policy   → Sequential LLM (checks DLL policy constraints)
  Agent 6: Insight & Narrative   → Sequential LLM (generates analyst/dealer language)
  Agent 7: HITL Escalation       → Conditional LLM (only if confidence < 85%)
  Agent 8: Validator             → Sequential LLM (cross-checks output harmony)
"""
import random
from typing import Dict, Any, Optional, List
from app.core.config import settings
from app.services.bedrock_agent import (
    run_data_intelligence_agent,
    run_parallel_scenario_optimizer,
    run_compliance_policy_agent,
    run_insight_narrative_agent,
    run_hitl_escalation_agent,
    run_validation_agent,
)
from app.services.enhanced_risk_models import (
    MarketAdjustedRiskModel,
    PaymentBehaviorModel,
    ResidualValueModel,
    DealerHealthModel,
    format_risk_assessment_for_display,
)

# ─────────────────────────────────────────────────────────────────────────────
# STEP 2: RISK AGENT (XGBoost mock — replace with real model in production)
# ─────────────────────────────────────────────────────────────────────────────

CREDIT_RISK_MAP = {
    "AAA": {"band": "A", "el": 0.003, "delinq": 0.015, "base_conf": 95},
    "AA":  {"band": "A", "el": 0.005, "delinq": 0.025, "base_conf": 93},
    "A":   {"band": "A", "el": 0.010, "delinq": 0.045, "base_conf": 90},
    "BBB": {"band": "B", "el": 0.022, "delinq": 0.110, "base_conf": 80},
    "BB":  {"band": "C", "el": 0.048, "delinq": 0.230, "base_conf": 62},
    "B":   {"band": "C", "el": 0.075, "delinq": 0.340, "base_conf": 50},
}

SEGMENT_COF_MAP = {
    "Agriculture":      0.0375,
    "Construction":     0.0460,
    "Healthcare":       0.0340,
    "Technology":       0.0415,
    "Transportation":   0.0385,
    "Clean Energy":     0.0420,
    "Office Equipment": 0.0670,
}

DEALER_TIER_MODIFIERS = {
    "Tier 1": {"conf_boost": +4, "margin_boost": +15},
    "Tier 2": {"conf_boost":  0, "margin_boost":   0},
    "Tier 3": {"conf_boost": -8, "margin_boost": -20},
}

def run_risk_model(credit_rating: str, segment: str, dealer_tier: str, deal_size: float, term_months: int) -> Dict[str, Any]:
    base = CREDIT_RISK_MAP.get(credit_rating, CREDIT_RISK_MAP["BBB"])
    cof  = SEGMENT_COF_MAP.get(segment, 0.045)
    tier_mod = DEALER_TIER_MODIFIERS.get(dealer_tier, {"conf_boost": 0, "margin_boost": 0})

    # Sector and collateral scores derived from segment + credit
    credit_score_map = {"AAA": 98, "AA": 94, "A": 88, "BBB": 72, "BB": 52, "B": 38}
    sector_score_map = {"Agriculture": 87, "Healthcare": 91, "Transportation": 84, "Technology": 73, "Clean Energy": 78, "Construction": 68, "Office Equipment": 45}

    sector_risk   = sector_score_map.get(segment, 70)
    collateral    = min(98, credit_score_map.get(credit_rating, 70) + random.randint(-3, 3))
    vendor_rel    = min(98, 75 + ({"Tier 1": 18, "Tier 2": 5, "Tier 3": -12}.get(dealer_tier, 0)))

    # Confidence adjustments
    conf = base["base_conf"] + tier_mod["conf_boost"]
    if term_months > 72:
        conf -= 3
    if deal_size > 2_000_000:
        conf += 2  # Structured deals get more scrutiny but also more data
    conf = max(45, min(98, conf))

    # HITL flag
    if conf >= settings.HITL_SOFT_THRESHOLD:
        hitl_flag = "NONE"
    elif conf >= settings.HITL_HARD_THRESHOLD:
        hitl_flag = "SOFT"
    else:
        hitl_flag = "HARD"

    return {
        "risk_band":           base["band"],
        "expected_loss_rate":  base["el"],
        "delinquency_prob":    base["delinq"],
        "cost_of_funds":       cof,
        "sector_risk_score":   sector_risk,
        "collateral_quality":  collateral,
        "vendor_rel_score":    vendor_rel,
        "confidence_score":    conf,
        "hitl_flag":           hitl_flag,
    }

# ─────────────────────────────────────────────────────────────────────────────
# STEP 3: PRICING AGENT
# ─────────────────────────────────────────────────────────────────────────────

BAND_MARGIN_MAP = {"A": 190, "B": 155, "C": 100}

def calculate_pricing(risk: Dict[str, Any], dealer_tier: str, deal_size: float, term_months: int) -> Dict[str, Any]:
    tier_mod = DEALER_TIER_MODIFIERS.get(dealer_tier, {"margin_boost": 0})
    base_margin = BAND_MARGIN_MAP.get(risk["risk_band"], 130)
    margin_bps  = base_margin + tier_mod["margin_boost"]

    buy_rate    = round(risk["cost_of_funds"] + risk["expected_loss_rate"] * 2, 4)
    all_in_rate = round(buy_rate + margin_bps / 10000, 4)
    projected_roa = round(margin_bps / 100 * 0.15, 2)
    projected_nim = round(margin_bps / 100, 2)
    projected_roi = round(projected_roa * 5.2, 1)

    return {
        "buy_rate":      buy_rate,
        "margin_bps":    margin_bps,
        "all_in_rate":   all_in_rate,
        "projected_roa": projected_roa,
        "projected_nim": projected_nim,
        "projected_roi": projected_roi,
    }

def build_scenarios(risk: Dict[str, Any], pricing: Dict[str, Any], deal_size: float, term_months: int) -> list:
    """Generate 4 parallel financing scenarios for Structured deals."""
    base_advance  = 0.78
    base_residual = 0.25
    monthly_base  = round(deal_size * pricing["all_in_rate"] / 12, 0)

    return [
        {"label": "Conservative", "advance_rate": base_advance - 0.08, "residual_value": base_residual + 0.10,
         "projected_roa": round(pricing["projected_roa"] - 0.7, 1), "projected_nim": round(pricing["projected_nim"] - 0.48, 2),
         "monthly_payment": round(monthly_base * 0.89, 0), "is_recommended": False},
        {"label": "Balanced",     "advance_rate": base_advance,        "residual_value": base_residual,
         "projected_roa": pricing["projected_roa"],                    "projected_nim": pricing["projected_nim"],
         "monthly_payment": monthly_base,                              "is_recommended": True},
        {"label": "Aggressive",   "advance_rate": base_advance + 0.08, "residual_value": base_residual - 0.10,
         "projected_roa": round(pricing["projected_roa"] - 0.4, 1),   "projected_nim": round(pricing["projected_nim"] - 0.21, 2),
         "monthly_payment": round(monthly_base * 1.10, 0),            "is_recommended": False},
        {"label": "Custom",       "advance_rate": base_advance - 0.04, "residual_value": base_residual + 0.05,
         "projected_roa": round(pricing["projected_roa"] - 0.3, 1),   "projected_nim": round(pricing["projected_nim"] - 0.14, 2),
         "monthly_payment": round(monthly_base * 0.95, 0),            "is_recommended": False},
    ]

# ─────────────────────────────────────────────────────────────────────────────
# 8-AGENT ORCHESTRATOR
# ─────────────────────────────────────────────────────────────────────────────

async def evaluate_deal(payload: Dict[str, Any], db_context: Dict[str, Any]) -> Dict[str, Any]:
    """
    Full 8-agent pipeline orchestrator:
      Agent 1: Data Intelligence (Bedrock) — Sequential (validates/enriches data)
      Agent 2: Risk Classification (XGBoost mock) — Sequential
      Agent 3: Market Pricing (math/rules) — Sequential
      Agent 4: Scenario Optimizer (Bedrock) — PARALLEL (4 concurrent)
      Agent 5: Compliance & Policy (Bedrock) — Sequential
      Agent 6: Insight & Narrative (Bedrock) — Sequential
      Agent 7: HITL Escalation (Bedrock) — Conditional (only if conf < 85%)
      Agent 8: Validator (Bedrock) — Sequential (cross-checks output harmony)
    """
    # Track pipeline execution
    agents_executed: List[str] = []
    parallel_agents: List[str] = []
    conditional_agents_triggered: List[str] = []
    bedrock_logs: List[Dict[str, Any]] = []  # Track all LLM calls
    
    credit  = db_context["customer"]["credit_rating"]
    segment = db_context["dealer"]["segment"]
    tier    = db_context["dealer"]["tier"]
    size    = float(payload["deal_size"])
    term    = int(payload["term_months"])
    d_type  = payload["deal_type"]

    # ─────────────────────────────────────────────────────────────────────────
    # AGENT 1: Data Intelligence (Bedrock) — Sequential (validates/enriches)
    # ─────────────────────────────────────────────────────────────────────────
    data_intelligence = await run_data_intelligence_agent(
        dealer={
            "name": db_context["dealer"]["name"],
            "tier": tier,
            "region": db_context["dealer"].get("region", "Unknown"),
            "vendor_rel_score": db_context["dealer"].get("vendor_rel_score", 75),
            "ytd_volume": db_context["dealer"].get("ytd_volume", 0),
            "active_since": db_context["dealer"].get("active_since", "Unknown"),
        },
        customer={
            "name": db_context["customer"]["name"],
            "credit_rating": credit,
            "industry": db_context["customer"].get("industry", segment),
            "annual_revenue": db_context["customer"].get("annual_revenue", 0),
            "years_in_business": db_context["customer"].get("years_in_business", 0),
            "is_existing": db_context["customer"].get("is_existing", False),
        },
        equipment={
            "type": db_context["equipment"].get("type", "Unknown"),
            "manufacturer": db_context["equipment"]["manufacturer"],
            "model": db_context["equipment"]["name"],
            "msrp": db_context["equipment"].get("msrp", size),
            "residual_category": db_context["equipment"].get("residual_category", "Standard"),
            "sector": segment,
        },
        deal_context={
            "deal_size": size,
            "term_months": term,
            "deal_type": d_type,
        },
        bedrock_logs=bedrock_logs,
    )
    agents_executed.append("Agent1/DataIntelligence")

    # ─────────────────────────────────────────────────────────────────────────
    # AGENT 2: Risk Classification (XGBoost + Enhanced ML Models) — Sequential
    # ─────────────────────────────────────────────────────────────────────────
    risk = run_risk_model(credit, segment, tier, size, term)
    risk["confidence_score"] = payload.get("override_confidence", risk["confidence_score"])
    agents_executed.append("Agent2/RiskClassification")
    
    # ─────────────────────────────────────────────────────────────────────────
    # AGENT 2.5: ENHANCED RISK MODELS (4 additional ML scoring engines)
    # ─────────────────────────────────────────────────────────────────────────
    # Run comprehensive risk assessment with all enhanced models
    enhanced_risk = MarketAdjustedRiskModel.assess(
        customer_data={
            "name": db_context["customer"]["name"],
            "credit_rating": credit,
            "industry": db_context["customer"].get("industry", segment),
            "is_existing": db_context["customer"].get("is_existing", False),
            "years_in_business": db_context["customer"].get("years_in_business", 5),
        },
        dealer_data={
            "name": db_context["dealer"]["name"],
            "tier": tier,
            "segment": segment,
        },
        equipment_data={
            "name": db_context["equipment"]["name"],
            "manufacturer": db_context["equipment"]["manufacturer"],
            "type": db_context["equipment"].get("type", segment),
            "asset_class": db_context["equipment"].get("asset_class", segment),
        },
        deal_params={
            "deal_size": size,
            "term_months": term,
            "advance_rate": payload.get("advance_rate", 0.78),
            "residual_value": payload.get("residual_value", 0.25),
        }
    )
    
    # Integrate enhanced risk into base risk assessment
    # Update confidence with enhanced model adjustments
    enhanced_confidence = enhanced_risk.final_confidence
    
    # Blend base confidence with enhanced (weighted average)
    # 60% base model, 40% enhanced models
    blended_confidence = int(0.6 * risk["confidence_score"] + 0.4 * enhanced_confidence)
    risk["confidence_score"] = blended_confidence
    risk["enhanced_confidence"] = enhanced_confidence
    
    # Update risk band if enhanced models indicate different risk
    risk["enhanced_risk_band"] = enhanced_risk.risk_band
    risk["adjusted_pd"] = enhanced_risk.adjusted_pd
    risk["lgd"] = enhanced_risk.lgd
    risk["expected_loss"] = enhanced_risk.expected_loss
    
    # Update HITL flag based on blended confidence
    if blended_confidence >= settings.HITL_SOFT_THRESHOLD:
        risk["hitl_flag"] = "NONE"
    elif blended_confidence >= settings.HITL_HARD_THRESHOLD:
        risk["hitl_flag"] = "SOFT"
    else:
        risk["hitl_flag"] = "HARD"
    
    # Store enhanced model outputs for transparency
    risk["enhanced_models"] = {
        "behavior_score": {
            "score": enhanced_risk.behavior_score.score,
            "grade": enhanced_risk.behavior_score.grade,
            "on_time_pct": enhanced_risk.behavior_score.on_time_pct,
            "trend": enhanced_risk.behavior_score.days_to_pay_trend,
            "risk_factors": enhanced_risk.behavior_score.risk_factors,
            "model_version": PaymentBehaviorModel.MODEL_VERSION,
        },
        "residual_prediction": {
            "predicted": enhanced_risk.residual_prediction.predicted_residual,
            "confidence_band": enhanced_risk.residual_prediction.confidence_band,
            "depreciation_curve": enhanced_risk.residual_prediction.depreciation_curve,
            "market_demand": enhanced_risk.residual_prediction.market_demand,
            "volatility": enhanced_risk.residual_prediction.volatility,
            "key_factors": enhanced_risk.residual_prediction.key_factors,
            "model_version": ResidualValueModel.MODEL_VERSION,
        },
        "dealer_health": {
            "health_score": enhanced_risk.dealer_health.health_score,
            "health_grade": enhanced_risk.dealer_health.health_grade,
            "delinquency_rate": enhanced_risk.dealer_health.delinquency_rate,
            "volume_trend": enhanced_risk.dealer_health.volume_trend,
            "tier_recommendation": enhanced_risk.dealer_health.tier_recommendation,
            "risk_factors": enhanced_risk.dealer_health.risk_factors,
            "model_version": DealerHealthModel.MODEL_VERSION,
        },
        "market_risk": {
            "base_pd": enhanced_risk.base_pd,
            "adjusted_pd": enhanced_risk.adjusted_pd,
            "lgd": enhanced_risk.lgd,
            "expected_loss": enhanced_risk.expected_loss,
            "market_condition_adj_bps": round(enhanced_risk.market_adjustment * 10000),
            "risk_band": enhanced_risk.risk_band,
            "model_version": "MarketRisk-v1.0",
        },
        "pricing_adjustment_bps": enhanced_risk.pricing_adjustment_bps,
    }
    agents_executed.append("Agent2.5/EnhancedRiskModels")

    # ─────────────────────────────────────────────────────────────────────────
    # AGENT 3: Market Pricing (math/rules + enhanced adjustments) — Sequential
    # ─────────────────────────────────────────────────────────────────────────
    pricing = calculate_pricing(risk, tier, size, term)
    
    # Apply enhanced model pricing adjustments
    enhanced_adj_bps = risk.get("enhanced_models", {}).get("pricing_adjustment_bps", 0)
    if enhanced_adj_bps > 0:
        pricing["margin_bps"] += int(enhanced_adj_bps * 0.5)  # Apply 50% of suggested adjustment
        pricing["all_in_rate"] = round(pricing["buy_rate"] + pricing["margin_bps"] / 10000, 4)
        pricing["enhanced_adjustment_bps"] = enhanced_adj_bps
    
    pricing["confidence_score"] = risk["confidence_score"]
    pricing["hitl_flag"] = risk["hitl_flag"]
    agents_executed.append("Agent3/MarketPricing")

    # Build deal context for LLM agents
    deal_ctx = {
        "deal_id":       payload.get("deal_id", "NEW"),
        "dealer_name":   db_context["dealer"]["name"],
        "dealer_tier":   tier,
        "customer_name": db_context["customer"]["name"],
        "credit_rating": credit,
        "segment":       segment,
        "asset_name":    db_context["equipment"]["name"],
        "manufacturer":  db_context["equipment"]["manufacturer"],
        "deal_size":     size,
        "term_months":   term,
        "deal_type":     d_type,
        "advance_rate":  payload.get("advance_rate", 0.78),
        "residual_value": payload.get("residual_value", 0.25),
    }

    # ─────────────────────────────────────────────────────────────────────────
    # AGENT 4: Scenario Optimizer (Bedrock) — PARALLEL (Structured deals only)
    # ─────────────────────────────────────────────────────────────────────────
    scenarios: List[Dict] = []
    if d_type == "Structured":
        scenarios = await run_parallel_scenario_optimizer(risk, pricing, deal_ctx, bedrock_logs)
        agents_executed.append("Agent4/ScenarioOptimizer")
        parallel_agents.extend([
            "Agent4/Scenario[Conservative]",
            "Agent4/Scenario[Balanced]",
            "Agent4/Scenario[Aggressive]",
            "Agent4/Scenario[Custom]",
        ])
    else:
        # Flow deals skip scenario optimization
        agents_executed.append("Agent4/ScenarioOptimizer[SKIPPED]")

    # ─────────────────────────────────────────────────────────────────────────
    # AGENT 5: Compliance & Policy (Bedrock) — Sequential
    # ─────────────────────────────────────────────────────────────────────────
    compliance = await run_compliance_policy_agent(risk, pricing, deal_ctx, scenarios, bedrock_logs)
    agents_executed.append("Agent5/CompliancePolicy")
    
    # If compliance returns BLOCK, override HITL flag to HARD
    if compliance.get("policy_status") == "BLOCK":
        pricing["hitl_flag"] = "HARD"
        risk["hitl_flag"] = "HARD"

    # ─────────────────────────────────────────────────────────────────────────
    # AGENT 6: Insight & Narrative (Bedrock) — Sequential (needs compliance)
    # ─────────────────────────────────────────────────────────────────────────
    insights = await run_insight_narrative_agent(deal_ctx, risk, pricing, compliance, scenarios, bedrock_logs)
    agents_executed.append("Agent6/InsightNarrative")

    # ─────────────────────────────────────────────────────────────────────────
    # AGENT 7: HITL Escalation (Bedrock) — Conditional (only if conf < 85%)
    # ─────────────────────────────────────────────────────────────────────────
    hitl_detail: Dict[str, Any] = {}
    if risk["confidence_score"] < settings.HITL_SOFT_THRESHOLD:
        hitl_detail = await run_hitl_escalation_agent(deal_ctx, risk, pricing, compliance, insights, bedrock_logs)
        agents_executed.append("Agent7/HITLEscalation")
        conditional_agents_triggered.append("Agent7/HITLEscalation")
        # Copy hitl_flag_reason to pricing for backward compatibility
        if hitl_detail.get("hitl_flag_reason"):
            pricing["hitl_flag_reason"] = hitl_detail["hitl_flag_reason"]
    else:
        agents_executed.append("Agent7/HITLEscalation[SKIPPED]")

    # ─────────────────────────────────────────────────────────────────────────
    # AGENT 8: VALIDATOR (LLM — always runs, final step)
    # Assembles partial result, then validates + auto-corrects before returning
    # ─────────────────────────────────────────────────────────────────────────
    partial_result: Dict[str, Any] = {
        "deal_context":      deal_ctx,
        "data_intelligence": data_intelligence,
        "risk":              risk,
        "pricing":           pricing,
        "scenarios":         scenarios,
        "compliance":        compliance,
        "ai_insights":       insights,
        "hitl_detail":       hitl_detail,
    }
    validation_report = await run_validation_agent(partial_result, bedrock_logs)
    agents_executed.append("Agent8/Validator")

    # ─────────────────────────────────────────────────────────────────────────
    # ASSEMBLE FINAL RESPONSE
    # ─────────────────────────────────────────────────────────────────────────
    return {
        "deal_context":      deal_ctx,
        "data_intelligence": data_intelligence,
        "risk":              risk,
        "pricing":           pricing,
        "scenarios":         scenarios,
        "compliance":        compliance,
        "ai_insights":       insights,
        "hitl_detail":       hitl_detail,
        "validation_report": validation_report,
        "bedrock_logs":      bedrock_logs,
        "enhanced_risk_assessment": risk.get("enhanced_models", {}),
        "pipeline_meta": {
            "agents_executed": agents_executed,
            "parallel_agents": parallel_agents,
            "conditional_agents_triggered": conditional_agents_triggered,
            "total_agents": 8,
            "ml_models": 4,  # Behavior, Residual, Dealer Health, Market Risk
            "llm_agents": 6,  # Agents 1, 4, 5, 6, 7, 8 use Bedrock
        },
    }
