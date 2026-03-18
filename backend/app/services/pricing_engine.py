"""
DLL Pricing Engine — Orchestrator Service
==========================================
Orchestrates the full agent pipeline:
  Step 1: Risk Agent    (XGBoost mock — returns risk_band, EL, confidence)
  Step 2: Pricing Agent (calculates buy_rate, margin, all_in_rate)
  Step 3: Insight Agent (Bedrock → rationale, talking points, term sheet)
  Step 4: HITL Agent    (Bedrock → flag reason, only if confidence < 85)
"""
import random
from typing import Dict, Any, Optional
from app.core.config import settings
from app.services.bedrock_agent import BedrockAgentService

# ─────────────────────────────────────────────────────────────────────────────
# STEP 1: RISK AGENT (XGBoost mock — replace with real model in production)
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
# STEP 2: PRICING AGENT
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
# FULL ORCHESTRATOR
# ─────────────────────────────────────────────────────────────────────────────

async def evaluate_deal(payload: Dict[str, Any], db_context: Dict[str, Any]) -> Dict[str, Any]:
    """
    Full agent pipeline:
      Risk → Pricing → Scenarios (if Structured) → BedrockInsight → BedrockHITL
    """
    credit  = db_context["customer"]["credit_rating"]
    segment = db_context["dealer"]["segment"]
    tier    = db_context["dealer"]["tier"]
    size    = float(payload["deal_size"])
    term    = int(payload["term_months"])
    d_type  = payload["deal_type"]

    # Step 1: Risk
    risk = run_risk_model(credit, segment, tier, size, term)
    risk["confidence_score"] = payload.get("override_confidence", risk["confidence_score"])

    # Step 2: Pricing
    pricing = calculate_pricing(risk, tier, size, term)
    pricing["confidence_score"] = risk["confidence_score"]
    pricing["hitl_flag"] = risk["hitl_flag"]

    # Step 3: Scenarios (Structured only)
    scenarios = build_scenarios(risk, pricing, size, term) if d_type == "Structured" else []

    # Build deal context for Bedrock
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

    # Step 4: Bedrock Insight Agent
    insights = await BedrockAgentService.generate_insights(deal_ctx, risk, pricing, scenarios)

    # Step 5: Bedrock HITL Agent (conditional)
    hitl_reason = await BedrockAgentService.generate_hitl_reason(deal_ctx, risk, pricing)
    if hitl_reason:
        pricing["hitl_flag_reason"] = hitl_reason

    return {
        "deal_context":  deal_ctx,
        "risk":          risk,
        "pricing":       pricing,
        "scenarios":     scenarios,
        "ai_insights":   insights,
    }
