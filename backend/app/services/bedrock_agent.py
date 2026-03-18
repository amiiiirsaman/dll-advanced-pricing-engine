"""
DLL Advanced Pricing Engine — Bedrock Agent Service
====================================================
Two agents:
  BedrockInsightAgent  → Pricing rationale, risk summary, talking points, term sheet
  BedrockHITLAgent     → Specific, defensible flag reason for analyst review

In DEMO_MODE=true: uses OpenAI proxy (gpt-4.1-mini)
In DEMO_MODE=false: uses AWS Bedrock (Claude Sonnet 4)
"""
import json
import logging
from typing import Dict, Any, List, Optional
import boto3
from openai import OpenAI
from app.core.config import settings

logger = logging.getLogger(__name__)

INSIGHT_SYSTEM = """You are the AI Pricing Intelligence Agent for DLL (De Lage Landen), a global vendor finance company.
DLL provides equipment financing and leasing solutions to dealers and end-customers across Agriculture, Construction, Healthcare, Technology, Transportation, and Clean Energy sectors.

Analyze the deal parameters and pricing model outputs, then generate:
1. pricing_rationale: 2-3 sentences for the deal analyst. Precise, uses DLL vendor finance terminology. References specific numbers.
2. risk_summary: 1-2 sentences. References risk band, expected loss rate, and the top 1-2 risk drivers.
3. negotiation_talking_pts: Array of 2-3 strings. Each must reference at least one specific number from the deal. Dealer-facing, persuasive.
4. term_sheet_language: One formal paragraph. Ready to send. Includes deal size, term, rate, advance rate, residual value.

Terminology to use: vendor finance, cost of funds, advance rate, residual value, margin spread (bps), NIM, ROA, risk band, delinquency probability, collateral quality, expected loss rate.
Do NOT soften risk framing for Risk Band C deals or confidence scores below 70%.
Return ONLY a valid JSON object with keys: pricing_rationale, risk_summary, negotiation_talking_pts, term_sheet_language."""

HITL_SYSTEM = """You are the HITL Risk Flagging Agent for DLL's Advanced Pricing Engine.
Generate a precise, defensible flag reason for a pricing analyst reviewing a deal below the auto-approval threshold.

Requirements:
- Specific to the deal parameters — no generic language
- Reference exact scores and rates from the input
- Use DLL vendor finance terminology
- 2-3 sentences maximum
- Written as a formal risk alert

Return ONLY a valid JSON object with key: hitl_flag_reason"""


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
                    import re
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

    @classmethod
    async def generate_insights(
        cls,
        deal_context: Dict[str, Any],
        risk_results: Dict[str, Any],
        pricing_results: Dict[str, Any],
        scenarios: Optional[List[Dict]] = None,
    ) -> Dict[str, Any]:
        logger.info(f"InsightAgent: deal {deal_context.get('deal_id')}")

        scenarios_text = ""
        if scenarios:
            scenarios_text = "\n\nParallel Financing Scenarios Evaluated:\n"
            for s in scenarios:
                rec = " [AI RECOMMENDED]" if s.get("is_recommended") else ""
                scenarios_text += (
                    f"  - {s['label']}{rec}: Advance {float(s['advance_rate'])*100:.0f}%, "
                    f"Residual {float(s['residual_value'])*100:.0f}%, "
                    f"ROA {s['projected_roa']}%, NIM {s['projected_nim']}%, "
                    f"Monthly ${float(s['monthly_payment']):,.0f}\n"
                )

        prompt = f"""Analyze this DLL vendor finance deal and generate pricing insights.

DEAL CONTEXT:
  Dealer: {deal_context.get('dealer_name')} ({deal_context.get('dealer_tier')})
  Customer: {deal_context.get('customer_name')} | Credit: {deal_context.get('credit_rating')}
  Segment: {deal_context.get('segment')} | Asset: {deal_context.get('asset_name')} ({deal_context.get('manufacturer')})
  Deal Size: ${float(deal_context.get('deal_size', 0)):,.0f} | Term: {deal_context.get('term_months')} months | Type: {deal_context.get('deal_type')}
  Advance Rate: {float(deal_context.get('advance_rate', 0))*100:.0f}% | Residual: {float(deal_context.get('residual_value', 0))*100:.0f}%

RISK MODEL OUTPUTS (XGBoost v2.3):
  Risk Band: {risk_results.get('risk_band')} | Expected Loss: {float(risk_results.get('expected_loss_rate', 0))*100:.2f}%
  Delinquency Probability: {float(risk_results.get('delinquency_prob', 0))*100:.1f}%
  Cost of Funds: {float(risk_results.get('cost_of_funds', 0))*100:.2f}%
  Sector Risk Score: {risk_results.get('sector_risk_score')}/100
  Collateral Quality: {risk_results.get('collateral_quality')}/100
  Vendor Relationship Score: {risk_results.get('vendor_rel_score')}/100

PRICING ENGINE OUTPUTS:
  Buy Rate: {float(pricing_results.get('buy_rate', 0))*100:.2f}% | Margin: {pricing_results.get('margin_bps')} bps
  All-in Rate: {float(pricing_results.get('all_in_rate', 0))*100:.2f}%
  Projected ROA: {pricing_results.get('projected_roa')}% | NIM: {pricing_results.get('projected_nim')}%
  Confidence Score: {pricing_results.get('confidence_score')}% | HITL Flag: {pricing_results.get('hitl_flag')}
{scenarios_text}"""

        try:
            return cls._call_llm(INSIGHT_SYSTEM, prompt)
        except Exception as e:
            logger.error(f"InsightAgent failed: {e}")
            return {
                "pricing_rationale": "Insight generation unavailable. Review pricing data directly.",
                "risk_summary": f"Risk Band {risk_results.get('risk_band')} | EL {float(risk_results.get('expected_loss_rate',0))*100:.2f}%",
                "negotiation_talking_pts": ["Contact pricing desk for talking points."],
                "term_sheet_language": "Term sheet generation unavailable.",
            }

    @classmethod
    async def generate_hitl_reason(
        cls,
        deal_context: Dict[str, Any],
        risk_results: Dict[str, Any],
        pricing_results: Dict[str, Any],
    ) -> str:
        conf = pricing_results.get("confidence_score", 100)
        if conf >= settings.HITL_SOFT_THRESHOLD:
            return ""

        logger.info(f"HITLAgent: deal {deal_context.get('deal_id')} score={conf}")

        prompt = f"""Generate a HITL flag reason for this DLL deal (confidence {conf}%, threshold {settings.HITL_SOFT_THRESHOLD}%).

DEAL:
  Dealer: {deal_context.get('dealer_name')} ({deal_context.get('dealer_tier')})
  Customer: {deal_context.get('customer_name')} | Credit: {deal_context.get('credit_rating')}
  Asset: {deal_context.get('asset_name')} | Size: ${float(deal_context.get('deal_size',0)):,.0f} / {deal_context.get('term_months')} months

RISK FACTORS:
  Risk Band: {risk_results.get('risk_band')} | EL: {float(risk_results.get('expected_loss_rate',0))*100:.2f}%
  Delinquency: {float(risk_results.get('delinquency_prob',0))*100:.1f}%
  Sector Risk: {risk_results.get('sector_risk_score')}/100
  Collateral: {risk_results.get('collateral_quality')}/100
  Vendor Rel: {risk_results.get('vendor_rel_score')}/100
  Margin: {pricing_results.get('margin_bps')} bps | All-in: {float(pricing_results.get('all_in_rate',0))*100:.2f}%
  Flag Type: {pricing_results.get('hitl_flag')}"""

        try:
            result = cls._call_llm(HITL_SYSTEM, prompt)
            return result.get("hitl_flag_reason", "Manual review required.")
        except Exception as e:
            logger.error(f"HITLAgent failed: {e}")
            return "Manual review required. Automated flag reason unavailable."
