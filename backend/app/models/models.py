from sqlalchemy import Column, String, Integer, Numeric, Boolean, Text, DateTime, ForeignKey
from sqlalchemy.sql import func
from app.db.session import Base

class Dealer(Base):
    __tablename__ = "dealers"
    dealer_id           = Column(String(10), primary_key=True)
    name                = Column(String(100), nullable=False)
    tier                = Column(String(10))
    segment             = Column(String(50))
    region              = Column(String(50))
    yrs_relationship    = Column(Integer)
    portfolio_volume_m  = Column(Numeric(10, 2))

class Customer(Base):
    __tablename__ = "customers"
    customer_id             = Column(String(10), primary_key=True)
    name                    = Column(String(100), nullable=False)
    credit_rating           = Column(String(5))
    industry                = Column(String(50))
    annual_revenue_m        = Column(Numeric(10, 2))
    yrs_in_business         = Column(Integer)
    existing_dll_exposure_m = Column(Numeric(10, 2))

class EquipmentCatalog(Base):
    __tablename__ = "equipment_catalog"
    equip_id            = Column(String(10), primary_key=True)
    name                = Column(String(150), nullable=False)
    manufacturer        = Column(String(100))
    asset_class         = Column(String(80))
    useful_life_yrs     = Column(Integer)
    residual_benchmark  = Column(Numeric(5, 4))

class Deal(Base):
    __tablename__ = "deals"
    deal_id             = Column(String(20), primary_key=True)
    label               = Column(String(50))
    dealer_id           = Column(String(10), ForeignKey("dealers.dealer_id"))
    customer_id         = Column(String(10), ForeignKey("customers.customer_id"))
    equip_id            = Column(String(10), ForeignKey("equipment_catalog.equip_id"))
    deal_size           = Column(Numeric(14, 2))
    term_months         = Column(Integer)
    deal_type           = Column(String(20))
    advance_rate        = Column(Numeric(5, 4))
    residual_value      = Column(Numeric(5, 4))
    origination_date    = Column(DateTime, server_default=func.now())
    deal_status         = Column(String(30), default="PENDING")
    demo_note           = Column(Text)

class RiskProfile(Base):
    __tablename__ = "risk_profiles"
    risk_id             = Column(Integer, primary_key=True, autoincrement=True)
    deal_id             = Column(String(20), ForeignKey("deals.deal_id"))
    risk_band           = Column(String(1))
    expected_loss_rate  = Column(Numeric(6, 4))
    delinquency_prob    = Column(Numeric(6, 4))
    cost_of_funds       = Column(Numeric(6, 4))
    sector_risk_score   = Column(Numeric(5, 2))
    collateral_quality  = Column(Numeric(5, 2))
    vendor_rel_score    = Column(Numeric(5, 2))
    model_version       = Column(String(20), default="XGBoost-v2.3")
    scored_at           = Column(DateTime, server_default=func.now())

class PricingOutput(Base):
    __tablename__ = "pricing_outputs"
    pricing_id          = Column(Integer, primary_key=True, autoincrement=True)
    deal_id             = Column(String(20), ForeignKey("deals.deal_id"))
    buy_rate            = Column(Numeric(6, 4))
    margin_bps          = Column(Integer)
    all_in_rate         = Column(Numeric(6, 4))
    projected_roa       = Column(Numeric(5, 2))
    projected_nim       = Column(Numeric(5, 2))
    projected_roi       = Column(Numeric(5, 2))
    confidence_score    = Column(Integer)
    hitl_flag           = Column(String(10), default="NONE")
    hitl_flag_reason    = Column(Text)   # Written LIVE by BedrockHITLAgent
    pricing_engine_ver  = Column(String(20), default="APE-v1.0")
    priced_at           = Column(DateTime, server_default=func.now())

class Scenario(Base):
    __tablename__ = "scenarios"
    scenario_id         = Column(Integer, primary_key=True, autoincrement=True)
    deal_id             = Column(String(20), ForeignKey("deals.deal_id"))
    label               = Column(String(30))
    advance_rate        = Column(Numeric(5, 4))
    residual_value      = Column(Numeric(5, 4))
    projected_roa       = Column(Numeric(5, 2))
    projected_nim       = Column(Numeric(5, 2))
    monthly_payment     = Column(Numeric(12, 2))
    is_recommended      = Column(Boolean, default=False)

class AIInsight(Base):
    __tablename__ = "ai_insights"
    insight_id          = Column(Integer, primary_key=True, autoincrement=True)
    deal_id             = Column(String(20), ForeignKey("deals.deal_id"))
    pricing_id          = Column(Integer, ForeignKey("pricing_outputs.pricing_id"))
    pricing_rationale   = Column(Text)   # BedrockInsightAgent
    risk_summary        = Column(Text)   # BedrockInsightAgent
    negotiation_pts     = Column(Text)   # BedrockInsightAgent
    term_sheet_language = Column(Text)   # BedrockInsightAgent
    bedrock_model_id    = Column(String(80))
    prompt_tokens       = Column(Integer)
    completion_tokens   = Column(Integer)
    latency_ms          = Column(Integer)
    generated_at        = Column(DateTime, server_default=func.now())

class HITLReview(Base):
    __tablename__ = "hitl_reviews"
    review_id           = Column(Integer, primary_key=True, autoincrement=True)
    deal_id             = Column(String(20), ForeignKey("deals.deal_id"))
    pricing_id          = Column(Integer, ForeignKey("pricing_outputs.pricing_id"))
    analyst_id          = Column(String(50))
    action              = Column(String(20))   # APPROVE / REJECT / MODIFY
    override_reason     = Column(Text)
    new_rate            = Column(Numeric(6, 4))
    reviewed_at         = Column(DateTime, server_default=func.now())
