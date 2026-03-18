"""
HITL Queue Routes — Analyst approval, rejection, and override workflow
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
import json, os

router = APIRouter()

# In-memory HITL queue for demo (replace with DB in production)
HITL_QUEUE: list = []

class HITLAction(BaseModel):
    deal_id:        str
    pricing_id:     Optional[int] = None
    analyst_id:     str
    action:         str   # APPROVE | REJECT | MODIFY
    override_reason: str
    new_rate:       Optional[float] = None

@router.get("/queue")
def get_hitl_queue():
    """Return all deals currently pending human review."""
    path = os.path.join(os.path.dirname(__file__), "../../../../data/output/demo_scenarios.json")
    flagged = []
    if os.path.exists(path):
        with open(path) as f:
            scenarios = json.load(f)
        flagged = [
            {
                "deal_id":        s["deal_id"],
                "label":          s["label"],
                "dealer_id":      s["dealer_id"],
                "customer_id":    s["customer_id"],
                "deal_size":      s["deal_size"],
                "deal_type":      s["deal_type"],
                "confidence_score": s["confidence_score"],
                "hitl_flag":      s["hitl_flag"],
                "deal_status":    s["deal_status"],
                "demo_note":      s["demo_note"],
                "all_in_rate":    s["all_in_rate"],
                "margin_bps":     s["margin_bps"],
            }
            for s in scenarios if s["hitl_flag"] in ("SOFT", "HARD")
        ]
    return {"queue": flagged, "count": len(flagged)}

@router.post("/action")
def submit_hitl_action(action: HITLAction):
    """Analyst submits approve / reject / modify decision."""
    if action.action not in ("APPROVE", "REJECT", "MODIFY"):
        raise HTTPException(status_code=400, detail="action must be APPROVE, REJECT, or MODIFY")
    if not action.override_reason or len(action.override_reason.strip()) < 10:
        raise HTTPException(status_code=400, detail="override_reason must be at least 10 characters")

    record = action.dict()
    HITL_QUEUE.append(record)
    return {
        "status": "recorded",
        "message": f"Deal {action.deal_id} marked as {action.action} by {action.analyst_id}",
        "record": record,
    }

@router.get("/history")
def get_hitl_history():
    return {"history": HITL_QUEUE, "count": len(HITL_QUEUE)}
