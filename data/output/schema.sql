-- DLL Advanced Pricing Engine — PostgreSQL Schema
-- ai_insights and hitl_reviews are populated LIVE by Bedrock agents at runtime

CREATE TABLE dealers (
    dealer_id           VARCHAR(10) PRIMARY KEY,
    name                VARCHAR(100) NOT NULL,
    tier                VARCHAR(10)  NOT NULL,
    segment             VARCHAR(50)  NOT NULL,
    region              VARCHAR(50),
    yrs_relationship    INT,
    portfolio_volume_m  DECIMAL(10,2)
);

CREATE TABLE customers (
    customer_id         VARCHAR(10) PRIMARY KEY,
    name                VARCHAR(100) NOT NULL,
    credit_rating       VARCHAR(5)   NOT NULL,
    industry            VARCHAR(50)  NOT NULL,
    annual_revenue_m    DECIMAL(10,2),
    yrs_in_business     INT,
    existing_dll_exposure_m DECIMAL(10,2)
);

CREATE TABLE equipment_catalog (
    equip_id            VARCHAR(10) PRIMARY KEY,
    name                VARCHAR(150) NOT NULL,
    manufacturer        VARCHAR(100) NOT NULL,
    asset_class         VARCHAR(80)  NOT NULL,
    useful_life_yrs     INT,
    residual_benchmark  DECIMAL(5,4)
);

CREATE TABLE deals (
    deal_id             VARCHAR(20) PRIMARY KEY,
    label               VARCHAR(50),
    dealer_id           VARCHAR(10) REFERENCES dealers(dealer_id),
    customer_id         VARCHAR(10) REFERENCES customers(customer_id),
    equip_id            VARCHAR(10) REFERENCES equipment_catalog(equip_id),
    deal_size           DECIMAL(14,2) NOT NULL,
    term_months         INT NOT NULL,
    deal_type           VARCHAR(20) NOT NULL,
    advance_rate        DECIMAL(5,4),
    residual_value      DECIMAL(5,4),
    origination_date    DATE DEFAULT CURRENT_DATE,
    deal_status         VARCHAR(30) DEFAULT 'PENDING',
    demo_note           TEXT
);

CREATE TABLE risk_profiles (
    risk_id             SERIAL PRIMARY KEY,
    deal_id             VARCHAR(20) REFERENCES deals(deal_id),
    risk_band           CHAR(1) NOT NULL,
    expected_loss_rate  DECIMAL(6,4),
    delinquency_prob    DECIMAL(6,4),
    cost_of_funds       DECIMAL(6,4),
    sector_risk_score   DECIMAL(5,2),
    collateral_quality  DECIMAL(5,2),
    vendor_rel_score    DECIMAL(5,2),
    model_version       VARCHAR(20) DEFAULT 'XGBoost-v2.3',
    scored_at           TIMESTAMP DEFAULT NOW()
);

CREATE TABLE pricing_outputs (
    pricing_id          SERIAL PRIMARY KEY,
    deal_id             VARCHAR(20) REFERENCES deals(deal_id),
    buy_rate            DECIMAL(6,4),
    margin_bps          INT,
    all_in_rate         DECIMAL(6,4),
    projected_roa       DECIMAL(5,2),
    projected_nim       DECIMAL(5,2),
    projected_roi       DECIMAL(5,2),
    confidence_score    INT,
    hitl_flag           VARCHAR(10) DEFAULT 'NONE',
    hitl_flag_reason    TEXT,       -- Written LIVE by BedrockHITLAgent
    pricing_engine_ver  VARCHAR(20) DEFAULT 'APE-v1.0',
    priced_at           TIMESTAMP DEFAULT NOW()
);

CREATE TABLE scenarios (
    scenario_id         SERIAL PRIMARY KEY,
    deal_id             VARCHAR(20) REFERENCES deals(deal_id),
    label               VARCHAR(30),
    advance_rate        DECIMAL(5,4),
    residual_value      DECIMAL(5,4),
    projected_roa       DECIMAL(5,2),
    projected_nim       DECIMAL(5,2),
    monthly_payment     DECIMAL(12,2),
    is_recommended      BOOLEAN DEFAULT FALSE
);

-- AI-generated tables: populated LIVE by Bedrock agents, never seeded
CREATE TABLE ai_insights (
    insight_id          SERIAL PRIMARY KEY,
    deal_id             VARCHAR(20) REFERENCES deals(deal_id),
    pricing_id          INT REFERENCES pricing_outputs(pricing_id),
    pricing_rationale   TEXT,       -- BedrockInsightAgent output
    risk_summary        TEXT,       -- BedrockInsightAgent output
    negotiation_pts     TEXT,       -- BedrockInsightAgent output
    term_sheet_language TEXT,       -- BedrockInsightAgent output
    bedrock_model_id    VARCHAR(80),
    prompt_tokens       INT,
    completion_tokens   INT,
    latency_ms          INT,
    generated_at        TIMESTAMP DEFAULT NOW()
);

CREATE TABLE hitl_reviews (
    review_id           SERIAL PRIMARY KEY,
    deal_id             VARCHAR(20) REFERENCES deals(deal_id),
    pricing_id          INT REFERENCES pricing_outputs(pricing_id),
    analyst_id          VARCHAR(50),
    action              VARCHAR(20), -- 'APPROVE', 'REJECT', 'MODIFY'
    override_reason     TEXT,
    new_rate            DECIMAL(6,4),
    reviewed_at         TIMESTAMP DEFAULT NOW()
);
