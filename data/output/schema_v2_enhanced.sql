-- DLL Advanced Pricing Engine — Enhanced Schema v2.0
-- Adds: Deal Outcomes, Payment Behavior, Residual Intelligence, Market Indicators
-- ═══════════════════════════════════════════════════════════════════════════════

-- ─────────────────────────────────────────────────────────────────────────────
-- PHASE 1: DEAL OUTCOME TRACKING (Feedback Loop for ML)
-- ─────────────────────────────────────────────────────────────────────────────

-- Track actual deal performance vs predictions
CREATE TABLE deal_outcomes (
    outcome_id          SERIAL PRIMARY KEY,
    deal_id             VARCHAR(20) REFERENCES deals(deal_id),
    
    -- Predicted values (at origination)
    predicted_risk_band     CHAR(1),
    predicted_pd            DECIMAL(6,4),  -- Probability of Default
    predicted_lgd           DECIMAL(6,4),  -- Loss Given Default
    predicted_expected_loss DECIMAL(6,4),
    predicted_confidence    INT,
    
    -- Actual outcomes (updated over time)
    actual_status           VARCHAR(20) DEFAULT 'PERFORMING',  -- PERFORMING, DELINQUENT, DEFAULT, PAID_OFF, EARLY_PAYOFF
    actual_loss_amount      DECIMAL(14,2) DEFAULT 0,
    recovery_amount         DECIMAL(14,2) DEFAULT 0,
    actual_lgd              DECIMAL(6,4),
    
    -- Tracking dates
    first_delinquency_date  DATE,
    default_date            DATE,
    resolution_date         DATE,
    
    -- Performance metrics
    total_payments_made     INT DEFAULT 0,
    total_late_payments     INT DEFAULT 0,
    avg_days_to_pay         DECIMAL(5,2),
    max_days_delinquent     INT DEFAULT 0,
    
    created_at              TIMESTAMP DEFAULT NOW(),
    updated_at              TIMESTAMP DEFAULT NOW()
);

-- Monthly payment tracking for behavior analysis
CREATE TABLE payment_history (
    payment_id          SERIAL PRIMARY KEY,
    deal_id             VARCHAR(20) REFERENCES deals(deal_id),
    payment_number      INT NOT NULL,
    due_date            DATE NOT NULL,
    payment_date        DATE,
    amount_due          DECIMAL(12,2),
    amount_paid         DECIMAL(12,2),
    days_late           INT DEFAULT 0,
    payment_status      VARCHAR(20) DEFAULT 'PENDING',  -- PENDING, ON_TIME, LATE, MISSED, PARTIAL
    
    -- Running balance
    principal_balance   DECIMAL(14,2),
    interest_paid       DECIMAL(12,2),
    principal_paid      DECIMAL(12,2),
    
    created_at          TIMESTAMP DEFAULT NOW()
);

-- Delinquency events for early warning
CREATE TABLE delinquency_events (
    event_id            SERIAL PRIMARY KEY,
    deal_id             VARCHAR(20) REFERENCES deals(deal_id),
    customer_id         VARCHAR(10) REFERENCES customers(customer_id),
    
    event_date          DATE NOT NULL,
    event_type          VARCHAR(20) NOT NULL,  -- DPD_30, DPD_60, DPD_90, DEFAULT, CURE
    days_past_due       INT,
    amount_past_due     DECIMAL(12,2),
    
    -- Resolution
    resolved            BOOLEAN DEFAULT FALSE,
    resolution_date     DATE,
    resolution_type     VARCHAR(20),  -- CURED, RESTRUCTURED, CHARGED_OFF, RECOVERED
    
    created_at          TIMESTAMP DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────────────────────
-- PHASE 2: CUSTOMER PAYMENT BEHAVIOR SCORING
-- ─────────────────────────────────────────────────────────────────────────────

-- Customer-level behavior aggregates (updated nightly)
CREATE TABLE customer_behavior_scores (
    score_id            SERIAL PRIMARY KEY,
    customer_id         VARCHAR(10) REFERENCES customers(customer_id),
    
    -- Payment behavior metrics
    total_deals         INT DEFAULT 0,
    active_deals        INT DEFAULT 0,
    completed_deals     INT DEFAULT 0,
    defaulted_deals     INT DEFAULT 0,
    
    -- Timeliness metrics
    on_time_payment_pct DECIMAL(5,2),  -- % of payments on time
    avg_days_to_pay     DECIMAL(5,2),  -- Trend indicator
    days_to_pay_trend   VARCHAR(10),   -- IMPROVING, STABLE, WORSENING
    
    -- Exposure metrics
    total_exposure      DECIMAL(14,2),
    weighted_avg_term   INT,
    
    -- Behavioral flags
    ever_delinquent     BOOLEAN DEFAULT FALSE,
    ever_defaulted      BOOLEAN DEFAULT FALSE,
    recent_delinquency  BOOLEAN DEFAULT FALSE,  -- Last 12 months
    
    -- Calculated behavior score (1-100)
    behavior_score      INT,
    behavior_grade      CHAR(1),  -- A/B/C/D/F
    
    score_date          DATE DEFAULT CURRENT_DATE,
    model_version       VARCHAR(20) DEFAULT 'BehaviorML-v1.0',
    created_at          TIMESTAMP DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────────────────────
-- PHASE 3: EQUIPMENT RESIDUAL INTELLIGENCE
-- ─────────────────────────────────────────────────────────────────────────────

-- Historical residual values by asset class
CREATE TABLE residual_history (
    residual_id         SERIAL PRIMARY KEY,
    equip_id            VARCHAR(10) REFERENCES equipment_catalog(equip_id),
    asset_class         VARCHAR(80),
    manufacturer        VARCHAR(100),
    
    -- Original terms
    original_value      DECIMAL(14,2),
    original_term       INT,
    projected_residual  DECIMAL(5,4),
    
    -- Actual disposition
    disposition_date    DATE,
    disposition_type    VARCHAR(20),  -- SALE, AUCTION, TRADE_IN, SCRAP, RENEWAL
    actual_residual     DECIMAL(5,4),
    sale_price          DECIMAL(14,2),
    
    -- Age and condition at disposition
    age_at_disposition  INT,  -- months
    condition_rating    VARCHAR(10),  -- EXCELLENT, GOOD, FAIR, POOR
    hours_usage         INT,
    
    created_at          TIMESTAMP DEFAULT NOW()
);

-- Depreciation curves by asset class (model output)
CREATE TABLE depreciation_curves (
    curve_id            SERIAL PRIMARY KEY,
    asset_class         VARCHAR(80) NOT NULL,
    manufacturer        VARCHAR(100),
    
    -- Curve parameters
    month_12_residual   DECIMAL(5,4),  -- % of original value
    month_24_residual   DECIMAL(5,4),
    month_36_residual   DECIMAL(5,4),
    month_48_residual   DECIMAL(5,4),
    month_60_residual   DECIMAL(5,4),
    month_72_residual   DECIMAL(5,4),
    month_84_residual   DECIMAL(5,4),
    
    -- Confidence and volatility
    curve_confidence    INT,  -- 1-100
    volatility_index    DECIMAL(5,2),  -- Higher = more uncertain
    sample_size         INT,
    
    -- Market factors
    demand_index        DECIMAL(5,2),  -- Current market demand (1-10)
    seasonal_factor     DECIMAL(5,4),  -- Current season adjustment
    
    model_version       VARCHAR(20) DEFAULT 'ResidualML-v1.0',
    updated_at          TIMESTAMP DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────────────────────
-- PHASE 4: DEALER ROLLING HEALTH SCORE
-- ─────────────────────────────────────────────────────────────────────────────

-- Dealer performance metrics (updated weekly)
CREATE TABLE dealer_health_scores (
    health_id           SERIAL PRIMARY KEY,
    dealer_id           VARCHAR(10) REFERENCES dealers(dealer_id),
    
    -- Volume metrics (trailing 12 months)
    t12_deal_count      INT DEFAULT 0,
    t12_deal_volume     DECIMAL(14,2) DEFAULT 0,
    volume_trend        VARCHAR(10),  -- GROWING, STABLE, DECLINING
    
    -- Quality metrics
    t12_delinquency_rate    DECIMAL(5,4),  -- % of deals delinquent
    t12_default_rate        DECIMAL(5,4),  -- % of deals defaulted
    avg_customer_credit     VARCHAR(5),    -- Avg credit rating of customers
    
    -- Operational metrics
    doc_accuracy_pct    DECIMAL(5,2),  -- % clean submissions
    avg_funding_days    DECIMAL(5,2),  -- Days to fund
    customer_retention  DECIMAL(5,2),  -- % repeat customers
    
    -- Risk concentration
    top_customer_pct    DECIMAL(5,2),  -- Largest customer % of portfolio
    industry_concentration DECIMAL(5,2),
    
    -- Calculated health score (1-100)
    health_score        INT,
    health_grade        CHAR(1),  -- A/B/C/D/F
    tier_recommendation VARCHAR(10),  -- Suggested tier adjustment
    
    score_date          DATE DEFAULT CURRENT_DATE,
    model_version       VARCHAR(20) DEFAULT 'DealerHealthML-v1.0',
    created_at          TIMESTAMP DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────────────────────
-- PHASE 5: MARKET & ECONOMIC INDICATORS
-- ─────────────────────────────────────────────────────────────────────────────

-- External market data (updated daily/weekly)
CREATE TABLE market_indicators (
    indicator_id        SERIAL PRIMARY KEY,
    indicator_date      DATE NOT NULL,
    
    -- Interest rates
    fed_funds_rate      DECIMAL(5,4),
    prime_rate          DECIMAL(5,4),
    sofr_rate           DECIMAL(5,4),
    treasury_10yr       DECIMAL(5,4),
    
    -- Credit spreads
    bbb_spread          DECIMAL(5,4),  -- BBB-AAA spread
    high_yield_spread   DECIMAL(5,4),
    
    -- Economic indicators
    unemployment_rate   DECIMAL(5,2),
    gdp_growth          DECIMAL(5,2),
    pmi_manufacturing   DECIMAL(5,2),
    pmi_services        DECIMAL(5,2),
    
    -- Industry-specific
    equipment_demand_idx DECIMAL(5,2),  -- Composite equipment demand
    
    created_at          TIMESTAMP DEFAULT NOW(),
    UNIQUE(indicator_date)
);

-- Industry/sector risk factors
CREATE TABLE sector_risk_factors (
    sector_id           SERIAL PRIMARY KEY,
    sector_name         VARCHAR(50) NOT NULL,
    
    -- Risk adjustments
    base_pd_adjustment  DECIMAL(5,4),  -- Added to base PD
    base_lgd_adjustment DECIMAL(5,4),
    
    -- Current conditions
    sector_pmi          DECIMAL(5,2),
    default_rate_12m    DECIMAL(5,4),
    outlook             VARCHAR(20),  -- POSITIVE, NEUTRAL, NEGATIVE
    
    -- Pricing adjustments
    rate_adjustment_bps INT,  -- Basis points adjustment
    
    updated_at          TIMESTAMP DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────────────────────
-- PHASE 6: PORTFOLIO CONCENTRATION LIMITS
-- ─────────────────────────────────────────────────────────────────────────────

-- Portfolio limits and current utilization
CREATE TABLE portfolio_limits (
    limit_id            SERIAL PRIMARY KEY,
    limit_type          VARCHAR(30) NOT NULL,  -- CUSTOMER, DEALER, INDUSTRY, GEOGRAPHY, ASSET_CLASS
    limit_key           VARCHAR(50) NOT NULL,  -- e.g., customer_id, industry name
    
    -- Limits
    exposure_limit      DECIMAL(14,2),
    concentration_limit DECIMAL(5,4),  -- % of total portfolio
    
    -- Current utilization
    current_exposure    DECIMAL(14,2) DEFAULT 0,
    current_concentration DECIMAL(5,4) DEFAULT 0,
    utilization_pct     DECIMAL(5,2) DEFAULT 0,
    
    -- Status
    limit_status        VARCHAR(20) DEFAULT 'WITHIN_LIMIT',  -- WITHIN_LIMIT, APPROACHING, BREACHED
    
    updated_at          TIMESTAMP DEFAULT NOW(),
    UNIQUE(limit_type, limit_key)
);

-- ─────────────────────────────────────────────────────────────────────────────
-- PHASE 7: WIN/LOSS TRACKING
-- ─────────────────────────────────────────────────────────────────────────────

-- Track deal outcomes for competitive analysis
CREATE TABLE deal_win_loss (
    win_loss_id         SERIAL PRIMARY KEY,
    deal_id             VARCHAR(20) REFERENCES deals(deal_id),
    
    outcome             VARCHAR(20) NOT NULL,  -- WON, LOST_PRICE, LOST_TERMS, LOST_SPEED, LOST_OTHER, WITHDRAWN
    competitor          VARCHAR(100),
    competitor_rate     DECIMAL(6,4),
    competitor_terms    TEXT,
    
    -- Our offer
    our_rate            DECIMAL(6,4),
    our_margin          INT,
    
    -- Analysis
    rate_difference     DECIMAL(6,4),  -- Positive = we were higher
    loss_reason         TEXT,
    
    recorded_at         TIMESTAMP DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────────────────────
-- INDEXES FOR PERFORMANCE
-- ─────────────────────────────────────────────────────────────────────────────

CREATE INDEX idx_deal_outcomes_deal ON deal_outcomes(deal_id);
CREATE INDEX idx_deal_outcomes_status ON deal_outcomes(actual_status);
CREATE INDEX idx_payment_history_deal ON payment_history(deal_id);
CREATE INDEX idx_payment_history_date ON payment_history(due_date);
CREATE INDEX idx_delinquency_customer ON delinquency_events(customer_id);
CREATE INDEX idx_customer_behavior_customer ON customer_behavior_scores(customer_id);
CREATE INDEX idx_dealer_health_dealer ON dealer_health_scores(dealer_id);
CREATE INDEX idx_residual_history_class ON residual_history(asset_class);
CREATE INDEX idx_market_indicators_date ON market_indicators(indicator_date);
CREATE INDEX idx_portfolio_limits_type ON portfolio_limits(limit_type, limit_key);
