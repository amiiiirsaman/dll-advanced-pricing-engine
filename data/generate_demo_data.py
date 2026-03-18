"""
DLL Advanced Pricing Engine — Demo Dataset Generator
=====================================================
Generates all seed data for the demo database.

10 HERO SCENARIOS:
  - 7 Auto-Approved (Green / confidence >= 85)
  - 3 HITL Flagged  (2 SOFT Yellow, 1 HARD Red)

Covers: Agriculture, Construction, Healthcare, Technology,
        Transportation, Clean Energy, Office Equipment

AI Insights and HITL Flag Reasons are NOT generated here.
They are produced LIVE by AWS Bedrock (Claude 3.5 Sonnet)
when /api/v1/pricing/evaluate is called.

Run:
    python3 generate_demo_data.py
"""

import csv
import json
import os
import random
from datetime import date, timedelta

random.seed(42)
OUT = "./output"
os.makedirs(OUT, exist_ok=True)

# ─────────────────────────────────────────────────────────────────────────────
# REFERENCE DATA
# ─────────────────────────────────────────────────────────────────────────────

DEALERS = [
    {"dealer_id": "D001", "name": "AgriPower Solutions",       "tier": "Tier 1", "segment": "Agriculture",      "region": "Midwest",    "yrs_relationship": 12, "portfolio_volume_m": 185.4},
    {"dealer_id": "D002", "name": "SiteForce Equipment",       "tier": "Tier 2", "segment": "Construction",     "region": "Southeast",  "yrs_relationship": 7,  "portfolio_volume_m": 92.1},
    {"dealer_id": "D003", "name": "MedTech Finance Partners",  "tier": "Tier 1", "segment": "Healthcare",       "region": "Northeast",  "yrs_relationship": 15, "portfolio_volume_m": 340.7},
    {"dealer_id": "D004", "name": "TechCapital Group",         "tier": "Tier 2", "segment": "Technology",       "region": "West",       "yrs_relationship": 5,  "portfolio_volume_m": 67.3},
    {"dealer_id": "D005", "name": "FleetPro Leasing",          "tier": "Tier 1", "segment": "Transportation",   "region": "National",   "yrs_relationship": 10, "portfolio_volume_m": 220.0},
    {"dealer_id": "D006", "name": "GreenCapital Finance",      "tier": "Tier 2", "segment": "Clean Energy",     "region": "West",       "yrs_relationship": 4,  "portfolio_volume_m": 55.8},
    {"dealer_id": "D007", "name": "PrintPro Capital",          "tier": "Tier 3", "segment": "Office Equipment", "region": "South",      "yrs_relationship": 2,  "portfolio_volume_m": 18.2},
    {"dealer_id": "D008", "name": "HarvestTech Funding",       "tier": "Tier 1", "segment": "Agriculture",      "region": "Plains",     "yrs_relationship": 9,  "portfolio_volume_m": 145.6},
    {"dealer_id": "D009", "name": "BuildRight Capital",        "tier": "Tier 2", "segment": "Construction",     "region": "Southwest",  "yrs_relationship": 6,  "portfolio_volume_m": 78.4},
    {"dealer_id": "D010", "name": "HealthFirst Equipment",     "tier": "Tier 1", "segment": "Healthcare",       "region": "Midwest",    "yrs_relationship": 11, "portfolio_volume_m": 198.3},
]

CUSTOMERS = [
    {"customer_id": "C001", "name": "Midwest Grain Co.",          "credit_rating": "A",   "industry": "Agriculture",      "annual_revenue_m": 45.2,  "yrs_in_business": 28, "existing_dll_exposure_m": 1.2},
    {"customer_id": "C002", "name": "Atlas Construction Group",   "credit_rating": "BBB", "industry": "Construction",     "annual_revenue_m": 120.5, "yrs_in_business": 15, "existing_dll_exposure_m": 3.8},
    {"customer_id": "C003", "name": "Regional Medical Center",    "credit_rating": "AA",  "industry": "Healthcare",       "annual_revenue_m": 580.0, "yrs_in_business": 45, "existing_dll_exposure_m": 12.4},
    {"customer_id": "C004", "name": "DataCore Technologies",      "credit_rating": "A",   "industry": "Technology",       "annual_revenue_m": 95.3,  "yrs_in_business": 12, "existing_dll_exposure_m": 2.1},
    {"customer_id": "C005", "name": "National Freight Lines",     "credit_rating": "A",   "industry": "Transportation",   "annual_revenue_m": 310.0, "yrs_in_business": 32, "existing_dll_exposure_m": 8.7},
    {"customer_id": "C006", "name": "SunVenture Energy LLC",      "credit_rating": "BBB", "industry": "Clean Energy",     "annual_revenue_m": 38.6,  "yrs_in_business": 6,  "existing_dll_exposure_m": 0.9},
    {"customer_id": "C007", "name": "DocuFlow Inc.",              "credit_rating": "BB",  "industry": "Office Equipment", "annual_revenue_m": 8.4,   "yrs_in_business": 4,  "existing_dll_exposure_m": 0.2},
    {"customer_id": "C008", "name": "Prairie Harvest Farms",      "credit_rating": "A",   "industry": "Agriculture",      "annual_revenue_m": 62.1,  "yrs_in_business": 35, "existing_dll_exposure_m": 2.8},
    {"customer_id": "C009", "name": "Vertex Infrastructure",      "credit_rating": "BBB", "industry": "Construction",     "annual_revenue_m": 88.4,  "yrs_in_business": 18, "existing_dll_exposure_m": 4.2},
    {"customer_id": "C010", "name": "ClearPath Diagnostics",      "credit_rating": "AA",  "industry": "Healthcare",       "annual_revenue_m": 145.0, "yrs_in_business": 22, "existing_dll_exposure_m": 6.5},
]

EQUIPMENT = [
    {"equip_id": "E001", "name": "John Deere 8R Tractor",         "manufacturer": "John Deere",         "asset_class": "Agricultural Machinery",  "useful_life_yrs": 15, "residual_benchmark": 0.42},
    {"equip_id": "E002", "name": "Caterpillar 320 Excavator",     "manufacturer": "Caterpillar",         "asset_class": "Heavy Construction",      "useful_life_yrs": 12, "residual_benchmark": 0.38},
    {"equip_id": "E003", "name": "Siemens MAGNETOM MRI Scanner",  "manufacturer": "Siemens Healthineers","asset_class": "Medical Imaging",         "useful_life_yrs": 10, "residual_benchmark": 0.25},
    {"equip_id": "E004", "name": "HPE ProLiant DL380 Server Rack","manufacturer": "HPE",                 "asset_class": "IT Infrastructure",       "useful_life_yrs": 5,  "residual_benchmark": 0.20},
    {"equip_id": "E005", "name": "Kenworth T680 Semi-Truck",      "manufacturer": "Kenworth",            "asset_class": "Commercial Transport",    "useful_life_yrs": 10, "residual_benchmark": 0.35},
    {"equip_id": "E006", "name": "SMA Sunny Tripower Solar Array", "manufacturer": "SMA Solar",          "asset_class": "Renewable Energy",        "useful_life_yrs": 25, "residual_benchmark": 0.30},
    {"equip_id": "E007", "name": "Canon varioPRINT Production Press","manufacturer": "Canon",            "asset_class": "Production Print",        "useful_life_yrs": 7,  "residual_benchmark": 0.22},
    {"equip_id": "E008", "name": "AGCO Fendt 900 Combine",        "manufacturer": "AGCO",                "asset_class": "Agricultural Machinery",  "useful_life_yrs": 12, "residual_benchmark": 0.40},
    {"equip_id": "E009", "name": "Komatsu PC360 Excavator",       "manufacturer": "Komatsu",             "asset_class": "Heavy Construction",      "useful_life_yrs": 12, "residual_benchmark": 0.36},
    {"equip_id": "E010", "name": "GE Voluson E10 Ultrasound",     "manufacturer": "GE Healthcare",       "asset_class": "Medical Imaging",         "useful_life_yrs": 8,  "residual_benchmark": 0.28},
]

# ─────────────────────────────────────────────────────────────────────────────
# 10 HERO DEMO SCENARIOS
# 7 Auto-Approved (Green), 2 SOFT Flag (Yellow), 1 HARD Flag (Red)
# ─────────────────────────────────────────────────────────────────────────────

HERO_SCENARIOS = [
    # ── SCENARIO 1 ── Agriculture Flow | Green | Auto-Approved
    {
        "deal_id": "DEAL-2025-0001", "label": "S01_AGRI_FLOW_GREEN",
        "dealer_id": "D001", "customer_id": "C001", "equip_id": "E001",
        "deal_size": 285000, "term_months": 60, "deal_type": "Flow",
        "advance_rate": 0.80, "residual_value": 0.42,
        "risk_band": "A", "expected_loss_rate": 0.008, "delinquency_prob": 0.040,
        "cost_of_funds": 0.0375, "sector_risk_score": 88, "collateral_quality": 92, "vendor_rel_score": 95,
        "buy_rate": 0.0425, "margin_bps": 185, "all_in_rate": 0.0610,
        "projected_roa": 2.8, "projected_nim": 1.85, "projected_roi": 14.2,
        "confidence_score": 94, "hitl_flag": "NONE",
        "deal_status": "AUTO_APPROVED",
        "demo_note": "Happy Path: Tier 1 dealer, A-rated customer, strong ag collateral. Auto-approved in seconds.",
    },
    # ── SCENARIO 2 ── Healthcare Structured | Green | Auto-Approved
    {
        "deal_id": "DEAL-2025-0002", "label": "S02_HEALTH_STRUCT_GREEN",
        "dealer_id": "D003", "customer_id": "C003", "equip_id": "E003",
        "deal_size": 3200000, "term_months": 84, "deal_type": "Structured",
        "advance_rate": 0.78, "residual_value": 0.25,
        "risk_band": "A", "expected_loss_rate": 0.005, "delinquency_prob": 0.020,
        "cost_of_funds": 0.0340, "sector_risk_score": 92, "collateral_quality": 95, "vendor_rel_score": 97,
        "buy_rate": 0.0390, "margin_bps": 210, "all_in_rate": 0.0600,
        "projected_roa": 3.1, "projected_nim": 2.10, "projected_roi": 16.8,
        "confidence_score": 91, "hitl_flag": "NONE",
        "deal_status": "AUTO_APPROVED",
        "demo_note": "Value Creator: $3.2M MRI deal. Parallel scenario optimizer picks Balanced structure at 210bps margin.",
        "scenarios": [
            {"label": "Conservative", "advance_rate": 0.70, "residual": 0.35, "roa": 2.4, "nim": 1.62, "monthly_payment": 47200},
            {"label": "Balanced",     "advance_rate": 0.78, "residual": 0.25, "roa": 3.1, "nim": 2.10, "monthly_payment": 52800, "recommended": True},
            {"label": "Aggressive",   "advance_rate": 0.86, "residual": 0.15, "roa": 2.7, "nim": 1.89, "monthly_payment": 58100},
            {"label": "Custom",       "advance_rate": 0.74, "residual": 0.30, "roa": 2.8, "nim": 1.96, "monthly_payment": 50400},
        ],
    },
    # ── SCENARIO 3 ── Transportation Flow | Green | Auto-Approved
    {
        "deal_id": "DEAL-2025-0003", "label": "S03_TRANSPORT_FLOW_GREEN",
        "dealer_id": "D005", "customer_id": "C005", "equip_id": "E005",
        "deal_size": 475000, "term_months": 60, "deal_type": "Flow",
        "advance_rate": 0.82, "residual_value": 0.35,
        "risk_band": "A", "expected_loss_rate": 0.010, "delinquency_prob": 0.045,
        "cost_of_funds": 0.0385, "sector_risk_score": 85, "collateral_quality": 90, "vendor_rel_score": 92,
        "buy_rate": 0.0440, "margin_bps": 175, "all_in_rate": 0.0615,
        "projected_roa": 2.6, "projected_nim": 1.75, "projected_roi": 13.5,
        "confidence_score": 92, "hitl_flag": "NONE",
        "deal_status": "AUTO_APPROVED",
        "demo_note": "Fleet Finance: National Freight Lines adding Kenworth T680. Strong repayment history, high residual.",
    },
    # ── SCENARIO 4 ── Agriculture Structured | Green | Auto-Approved
    {
        "deal_id": "DEAL-2025-0004", "label": "S04_AGRI_STRUCT_GREEN",
        "dealer_id": "D008", "customer_id": "C008", "equip_id": "E008",
        "deal_size": 820000, "term_months": 72, "deal_type": "Structured",
        "advance_rate": 0.79, "residual_value": 0.40,
        "risk_band": "A", "expected_loss_rate": 0.009, "delinquency_prob": 0.038,
        "cost_of_funds": 0.0370, "sector_risk_score": 87, "collateral_quality": 91, "vendor_rel_score": 93,
        "buy_rate": 0.0430, "margin_bps": 195, "all_in_rate": 0.0625,
        "projected_roa": 2.9, "projected_nim": 1.95, "projected_roi": 14.8,
        "confidence_score": 90, "hitl_flag": "NONE",
        "deal_status": "AUTO_APPROVED",
        "demo_note": "Premium Ag: AGCO Fendt combine for Prairie Harvest Farms. High residual benchmark supports advance rate.",
        "scenarios": [
            {"label": "Conservative", "advance_rate": 0.72, "residual": 0.45, "roa": 2.3, "nim": 1.55, "monthly_payment": 10800},
            {"label": "Balanced",     "advance_rate": 0.79, "residual": 0.40, "roa": 2.9, "nim": 1.95, "monthly_payment": 12400, "recommended": True},
            {"label": "Aggressive",   "advance_rate": 0.85, "residual": 0.32, "roa": 2.5, "nim": 1.72, "monthly_payment": 13900},
            {"label": "Custom",       "advance_rate": 0.76, "residual": 0.38, "roa": 2.7, "nim": 1.85, "monthly_payment": 11900},
        ],
    },
    # ── SCENARIO 5 ── Healthcare Flow | Green | Auto-Approved
    {
        "deal_id": "DEAL-2025-0005", "label": "S05_HEALTH_FLOW_GREEN",
        "dealer_id": "D010", "customer_id": "C010", "equip_id": "E010",
        "deal_size": 390000, "term_months": 60, "deal_type": "Flow",
        "advance_rate": 0.77, "residual_value": 0.28,
        "risk_band": "A", "expected_loss_rate": 0.006, "delinquency_prob": 0.025,
        "cost_of_funds": 0.0350, "sector_risk_score": 91, "collateral_quality": 93, "vendor_rel_score": 96,
        "buy_rate": 0.0405, "margin_bps": 200, "all_in_rate": 0.0605,
        "projected_roa": 3.0, "projected_nim": 2.00, "projected_roi": 15.6,
        "confidence_score": 95, "hitl_flag": "NONE",
        "deal_status": "AUTO_APPROVED",
        "demo_note": "Highest Confidence: ClearPath Diagnostics, AA-rated, GE ultrasound. 95% confidence — textbook deal.",
    },
    # ── SCENARIO 6 ── Clean Energy Structured | Green | Auto-Approved
    {
        "deal_id": "DEAL-2025-0006", "label": "S06_ENERGY_STRUCT_GREEN",
        "dealer_id": "D006", "customer_id": "C006", "equip_id": "E006",
        "deal_size": 1450000, "term_months": 120, "deal_type": "Structured",
        "advance_rate": 0.75, "residual_value": 0.30,
        "risk_band": "B", "expected_loss_rate": 0.018, "delinquency_prob": 0.065,
        "cost_of_funds": 0.0420, "sector_risk_score": 78, "collateral_quality": 82, "vendor_rel_score": 80,
        "buy_rate": 0.0480, "margin_bps": 160, "all_in_rate": 0.0640,
        "projected_roa": 2.4, "projected_nim": 1.60, "projected_roi": 12.1,
        "confidence_score": 86, "hitl_flag": "NONE",
        "deal_status": "AUTO_APPROVED",
        "demo_note": "Clean Energy: 10-year solar array deal. Long tenor offset by 25-year asset life and ITC tax credit support.",
        "scenarios": [
            {"label": "Conservative", "advance_rate": 0.68, "residual": 0.38, "roa": 1.9, "nim": 1.25, "monthly_payment": 11200},
            {"label": "Balanced",     "advance_rate": 0.75, "residual": 0.30, "roa": 2.4, "nim": 1.60, "monthly_payment": 13800, "recommended": True},
            {"label": "Aggressive",   "advance_rate": 0.82, "residual": 0.22, "roa": 2.1, "nim": 1.42, "monthly_payment": 15600},
            {"label": "Custom",       "advance_rate": 0.72, "residual": 0.33, "roa": 2.2, "nim": 1.50, "monthly_payment": 12900},
        ],
    },
    # ── SCENARIO 7 ── Technology Flow | Green | Auto-Approved
    {
        "deal_id": "DEAL-2025-0007", "label": "S07_TECH_FLOW_GREEN",
        "dealer_id": "D004", "customer_id": "C004", "equip_id": "E004",
        "deal_size": 340000, "term_months": 48, "deal_type": "Flow",
        "advance_rate": 0.76, "residual_value": 0.20,
        "risk_band": "B", "expected_loss_rate": 0.014, "delinquency_prob": 0.060,
        "cost_of_funds": 0.0410, "sector_risk_score": 74, "collateral_quality": 70, "vendor_rel_score": 79,
        "buy_rate": 0.0465, "margin_bps": 165, "all_in_rate": 0.0630,
        "projected_roa": 2.4, "projected_nim": 1.65, "projected_roi": 12.8,
        "confidence_score": 85, "hitl_flag": "NONE",
        "deal_status": "AUTO_APPROVED",
        "demo_note": "Tech Borderline: Exactly at 85% threshold. Demonstrates the precision of the confidence model.",
    },
    # ── SCENARIO 8 ── Construction Flow | SOFT Flag | Yellow
    {
        "deal_id": "DEAL-2025-0008", "label": "S08_CONST_FLOW_YELLOW",
        "dealer_id": "D002", "customer_id": "C002", "equip_id": "E002",
        "deal_size": 420000, "term_months": 48, "deal_type": "Flow",
        "advance_rate": 0.78, "residual_value": 0.38,
        "risk_band": "B", "expected_loss_rate": 0.022, "delinquency_prob": 0.110,
        "cost_of_funds": 0.0460, "sector_risk_score": 68, "collateral_quality": 74, "vendor_rel_score": 72,
        "buy_rate": 0.0510, "margin_bps": 145, "all_in_rate": 0.0655,
        "projected_roa": 2.1, "projected_nim": 1.45, "projected_roi": 11.4,
        "confidence_score": 77, "hitl_flag": "SOFT",
        "deal_status": "PENDING_REVIEW",
        "demo_note": "HITL #1 SOFT: Construction sector headwinds + 11% delinquency probability triggers soft flag. Analyst reviews.",
    },
    # ── SCENARIO 9 ── Technology Structured | SOFT Flag | Yellow
    {
        "deal_id": "DEAL-2025-0009", "label": "S09_TECH_STRUCT_YELLOW",
        "dealer_id": "D004", "customer_id": "C004", "equip_id": "E004",
        "deal_size": 1850000, "term_months": 60, "deal_type": "Structured",
        "advance_rate": 0.76, "residual_value": 0.20,
        "risk_band": "B", "expected_loss_rate": 0.015, "delinquency_prob": 0.070,
        "cost_of_funds": 0.0415, "sector_risk_score": 72, "collateral_quality": 68, "vendor_rel_score": 78,
        "buy_rate": 0.0465, "margin_bps": 170, "all_in_rate": 0.0635,
        "projected_roa": 2.5, "projected_nim": 1.70, "projected_roi": 13.1,
        "confidence_score": 83, "hitl_flag": "SOFT",
        "deal_status": "PENDING_REVIEW",
        "demo_note": "HITL #2 SOFT: $1.85M server deal. Collateral quality 68 + sector risk 72 = soft flag despite A-rated customer.",
        "scenarios": [
            {"label": "Conservative", "advance_rate": 0.70, "residual": 0.35, "roa": 1.9, "nim": 1.30, "monthly_payment": 27400},
            {"label": "Balanced",     "advance_rate": 0.78, "residual": 0.25, "roa": 2.5, "nim": 1.70, "monthly_payment": 31800, "recommended": True},
            {"label": "Aggressive",   "advance_rate": 0.86, "residual": 0.15, "roa": 2.2, "nim": 1.50, "monthly_payment": 35200},
            {"label": "Custom",       "advance_rate": 0.76, "residual": 0.20, "roa": 2.5, "nim": 1.70, "monthly_payment": 30100},
        ],
    },
    # ── SCENARIO 10 ── Office Equipment Flow | HARD Flag | Red
    {
        "deal_id": "DEAL-2025-0010", "label": "S10_OFFICE_FLOW_RED",
        "dealer_id": "D007", "customer_id": "C007", "equip_id": "E007",
        "deal_size": 195000, "term_months": 36, "deal_type": "Flow",
        "advance_rate": 0.75, "residual_value": 0.22,
        "risk_band": "C", "expected_loss_rate": 0.048, "delinquency_prob": 0.230,
        "cost_of_funds": 0.0670, "sector_risk_score": 45, "collateral_quality": 55, "vendor_rel_score": 48,
        "buy_rate": 0.0720, "margin_bps": 95, "all_in_rate": 0.0815,
        "projected_roa": 1.2, "projected_nim": 0.95, "projected_roi": 7.8,
        "confidence_score": 61, "hitl_flag": "HARD",
        "deal_status": "BLOCKED_PENDING_REVIEW",
        "demo_note": "HITL #3 HARD: BB credit + 23% delinquency + Tier 3 dealer + low collateral = hard block. Policy defender.",
    },
]

# ─────────────────────────────────────────────────────────────────────────────
# BULK HISTORICAL DATA (200 records for ML training context)
# ─────────────────────────────────────────────────────────────────────────────

def generate_bulk_deals(n=200):
    deals = []
    segments = ["Agriculture", "Construction", "Healthcare", "Technology", "Transportation", "Clean Energy"]
    risk_bands = ["A", "A", "A", "B", "B", "C"]
    start = date(2025, 1, 1)
    for i in range(n):
        seg = random.choice(segments)
        rb  = random.choice(risk_bands)
        size = random.randint(80000, 4000000)
        term = random.choice([24, 36, 48, 60, 72, 84])
        cof  = round(random.uniform(0.032, 0.072), 4)
        el   = {"A": random.uniform(0.004, 0.015), "B": random.uniform(0.015, 0.035), "C": random.uniform(0.035, 0.065)}[rb]
        margin = {"A": random.randint(160, 220), "B": random.randint(120, 175), "C": random.randint(70, 125)}[rb]
        conf = {"A": random.randint(85, 97), "B": random.randint(70, 89), "C": random.randint(50, 74)}[rb]
        flag = "NONE" if conf >= 85 else ("SOFT" if conf >= 70 else "HARD")
        deals.append({
            "deal_id": f"HIST-{2025}-{i+1:04d}",
            "label": f"HIST_{seg[:4].upper()}_{i+1:04d}",
            "segment": seg, "risk_band": rb,
            "deal_size": size, "term_months": term,
            "deal_type": "Flow" if size < 1000000 else "Structured",
            "cost_of_funds": round(cof, 4),
            "expected_loss_rate": round(el, 4),
            "margin_bps": margin,
            "all_in_rate": round(cof + margin / 10000, 4),
            "confidence_score": conf,
            "hitl_flag": flag,
            "deal_status": "CLOSED_WON" if random.random() > 0.15 else "CLOSED_LOST",
            "origination_date": str(start + timedelta(days=random.randint(0, 440))),
        })
    return deals

# ─────────────────────────────────────────────────────────────────────────────
# WRITE OUTPUT FILES
# ─────────────────────────────────────────────────────────────────────────────

def write_csv(filename, rows, fieldnames=None):
    if not rows:
        return
    path = os.path.join(OUT, filename)
    keys = fieldnames or [k for k in rows[0].keys() if k != "scenarios"]
    with open(path, "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=keys, extrasaction="ignore")
        w.writeheader()
        w.writerows(rows)
    print(f"  ✓ {filename:<40} {len(rows)} rows")

def write_sql_schema():
    sql = """-- DLL Advanced Pricing Engine — PostgreSQL Schema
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
"""
    with open(os.path.join(OUT, "schema.sql"), "w") as f:
        f.write(sql)
    print(f"  ✓ schema.sql")

def write_seed_sql(hero_scenarios, dealers, customers, equipment):
    lines = ["-- DLL Demo Seed Data\n"]
    for d in dealers:
        lines.append(f"INSERT INTO dealers VALUES ('{d['dealer_id']}','{d['name']}','{d['tier']}','{d['segment']}','{d['region']}',{d['yrs_relationship']},{d['portfolio_volume_m']});")
    lines.append("")
    for c in customers:
        lines.append(f"INSERT INTO customers VALUES ('{c['customer_id']}','{c['name']}','{c['credit_rating']}','{c['industry']}',{c['annual_revenue_m']},{c['yrs_in_business']},{c['existing_dll_exposure_m']});")
    lines.append("")
    for e in equipment:
        lines.append(f"INSERT INTO equipment_catalog VALUES ('{e['equip_id']}','{e['name']}','{e['manufacturer']}','{e['asset_class']}',{e['useful_life_yrs']},{e['residual_benchmark']});")
    lines.append("")
    for s in hero_scenarios:
        lines.append(f"INSERT INTO deals (deal_id,label,dealer_id,customer_id,equip_id,deal_size,term_months,deal_type,advance_rate,residual_value,deal_status,demo_note) VALUES ('{s['deal_id']}','{s['label']}','{s['dealer_id']}','{s['customer_id']}','{s['equip_id']}',{s['deal_size']},{s['term_months']},'{s['deal_type']}',{s['advance_rate']},{s['residual_value']},'{s['deal_status']}','{s['demo_note'].replace(chr(39), chr(39)+chr(39))}');")
        lines.append(f"INSERT INTO risk_profiles (deal_id,risk_band,expected_loss_rate,delinquency_prob,cost_of_funds,sector_risk_score,collateral_quality,vendor_rel_score) VALUES ('{s['deal_id']}','{s['risk_band']}',{s['expected_loss_rate']},{s['delinquency_prob']},{s['cost_of_funds']},{s['sector_risk_score']},{s['collateral_quality']},{s['vendor_rel_score']});")
        lines.append(f"INSERT INTO pricing_outputs (deal_id,buy_rate,margin_bps,all_in_rate,projected_roa,projected_nim,projected_roi,confidence_score,hitl_flag) VALUES ('{s['deal_id']}',{s['buy_rate']},{s['margin_bps']},{s['all_in_rate']},{s['projected_roa']},{s['projected_nim']},{s['projected_roi']},{s['confidence_score']},'{s['hitl_flag']}');")
        if "scenarios" in s:
            for sc in s["scenarios"]:
                rec = "TRUE" if sc.get("recommended") else "FALSE"
                lines.append(f"INSERT INTO scenarios (deal_id,label,advance_rate,residual_value,projected_roa,projected_nim,monthly_payment,is_recommended) VALUES ('{s['deal_id']}','{sc['label']}',{sc['advance_rate']},{sc['residual']},{sc['roa']},{sc['nim']},{sc['monthly_payment']},{rec});")
        lines.append("")
    with open(os.path.join(OUT, "seed.sql"), "w") as f:
        f.write("\n".join(lines))
    print(f"  ✓ seed.sql")

def write_scenarios_json(hero_scenarios):
    out = []
    for s in hero_scenarios:
        out.append({k: v for k, v in s.items()})
    with open(os.path.join(OUT, "demo_scenarios.json"), "w") as f:
        json.dump(out, f, indent=2)
    print(f"  ✓ demo_scenarios.json")

if __name__ == "__main__":
    print("\n" + "="*60)
    print("  DLL Demo Dataset Generator")
    print("="*60)
    print("[1/5] Writing schema...")
    write_sql_schema()
    print("[2/5] Writing reference data...")
    write_csv("dealers.csv", DEALERS)
    write_csv("customers.csv", CUSTOMERS)
    write_csv("equipment_catalog.csv", EQUIPMENT)
    print("[3/5] Writing hero scenarios...")
    write_csv("hero_deals.csv", HERO_SCENARIOS)
    write_scenarios_json(HERO_SCENARIOS)
    print("[4/5] Writing seed SQL...")
    write_seed_sql(HERO_SCENARIOS, DEALERS, CUSTOMERS, EQUIPMENT)
    print("[5/5] Writing bulk historical data...")
    bulk = generate_bulk_deals(200)
    write_csv("historical_deals.csv", bulk)
    print("\n" + "="*60)
    print("  ✅ Done. 10 hero scenarios + 200 historical records.")
    print("\n  DEMO SCENARIOS:")
    for s in HERO_SCENARIOS:
        flag_icon = {"NONE": "🟢", "SOFT": "🟡", "HARD": "🔴"}[s["hitl_flag"]]
        print(f"  {flag_icon} [{s['label']}]  conf={s['confidence_score']}%  ${s['deal_size']:>12,.0f}  {s['deal_type']:<12}  {s['hitl_flag']}")
    print("\n  ⚠️  ai_insights and hitl_reviews are EMPTY — populated LIVE by Bedrock.")
    print("="*60 + "\n")
