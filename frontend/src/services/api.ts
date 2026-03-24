const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8064';

export interface EvaluateRequest {
  dealer_id:      string;
  customer_id:    string;
  equip_id:       string;
  deal_size:      number;
  term_months:    number;
  deal_type:      'Flow' | 'Structured';
  advance_rate?:  number;
  residual_value?: number;
}

export interface RiskResult {
  risk_band:          string;
  expected_loss_rate: number;
  delinquency_prob:   number;
  cost_of_funds:      number;
  sector_risk_score:  number;
  collateral_quality: number;
  vendor_rel_score:   number;
  confidence_score:   number;
  hitl_flag:          'NONE' | 'SOFT' | 'HARD';
}

export interface PricingResult {
  buy_rate:         number;
  margin_bps:       number;
  all_in_rate:      number;
  projected_roa:    number;
  projected_nim:    number;
  projected_roi:    number;
  confidence_score: number;
  hitl_flag:        'NONE' | 'SOFT' | 'HARD';
  hitl_flag_reason?: string;
}

export interface Scenario {
  label:             string;
  advance_rate:      number;
  residual_value:    number;
  projected_roa:     number;
  projected_nim:     number;
  monthly_payment:   number;
  is_recommended:    boolean;
  scenario_assessment?: string;
  optimization_note?:   string;
  is_optimal?:       boolean;
}

export interface AIInsights {
  pricing_rationale:    string;
  risk_summary:         string;
  negotiation_talking_pts: string[];
  term_sheet_language:  string;
}

// 8-Agent Pipeline: New interfaces for Agent 4 (Compliance)
export interface ComplianceResult {
  policy_status:         'PASS' | 'WARN' | 'BLOCK';
  policy_findings:       string[];
  policy_summary:        string;
  recommended_adjustments: string[];
}

// 8-Agent Pipeline: New interfaces for Agent 7 (HITL Escalation)
export interface HITLDetail {
  hitl_flag_reason:       string;
  primary_risk_driver:    string;
  analyst_action_required: string;
  escalation_level:       'SENIOR_ANALYST' | 'RISK_COMMITTEE';
}

// 8-Agent Pipeline: Data Intelligence Agent result
export interface DataIntelligenceResult {
  data_quality_score:    number;
  validation_status:     'PASS' | 'WARN' | 'FAIL';
  warnings:              string[];
  enrichments:           Record<string, unknown>;
  cross_entity_insights: string;
  recommended_actions:   string[];
}

// 8-Agent Pipeline: Bedrock API call log entry
export interface BedrockLogEntry {
  agent:         string;
  model:         string;
  input_tokens:  number;
  output_tokens: number;
  latency_ms:    number;
  status:        'success' | 'error';
  error?:        string;
}

// 8-Agent Pipeline: Validator Agent result
export interface ValidationReport {
  validation_status:   'VALID' | 'WARN' | 'CORRECTED';
  issues_found:        string[];
  corrections_applied: string[];
  harmony_score:       number;
  validation_summary:  string;
  agent:               string;
  latency_ms:          number;
}

// 8-Agent Pipeline: Pipeline execution metadata
export interface PipelineMeta {
  agents_executed:             string[];
  parallel_agents:             string[];
  conditional_agents_triggered: string[];
  total_agents:                number;
  llm_agents:                  number;
  ml_models?:                  number;
}

// Enhanced ML model outputs (Agent 2.5: Risk Intelligence)
export interface BehaviorScoreML {
  score:        number;
  grade:        string;
  on_time_pct:  number;
  trend:        string;
  risk_factors: string[];
  model_version: string;
}

export interface ResidualPredictionML {
  predicted:          number;
  confidence_band:    [number, number];
  depreciation_curve: string;
  market_demand:      string;
  volatility:         number;
  key_factors:        string[];
  model_version:      string;
}

export interface DealerHealthML {
  health_score:        number;
  health_grade:        string;
  delinquency_rate:    number;
  volume_trend:        string;
  tier_recommendation: string;
  risk_factors:        string[];
  model_version:       string;
}

export interface MarketRiskML {
  base_pd:                  number;
  adjusted_pd:              number;
  lgd:                      number;
  expected_loss:            number;
  market_condition_adj_bps: number;
  risk_band:                string;
  model_version:            string;
}

export interface EnhancedRiskAssessment {
  behavior_score:        BehaviorScoreML;
  residual_prediction:   ResidualPredictionML;
  dealer_health:         DealerHealthML;
  market_risk:           MarketRiskML;
  pricing_adjustment_bps: number;
}

export interface EvaluateResponse {
  deal_context:             Record<string, unknown>;
  data_intelligence:        DataIntelligenceResult;
  risk:                     RiskResult;
  pricing:                  PricingResult;
  scenarios:                Scenario[];
  compliance:               ComplianceResult;
  ai_insights:              AIInsights;
  hitl_detail:              HITLDetail | Record<string, never>;
  validation_report?:       ValidationReport;
  bedrock_logs:             BedrockLogEntry[];
  pipeline_meta:            PipelineMeta;
  enhanced_risk_assessment: EnhancedRiskAssessment;
}

export interface HITLQueueItem {
  deal_id:          string;
  label:            string;
  dealer_id:        string;
  customer_id:      string;
  deal_size:        number;
  deal_type:        string;
  confidence_score: number;
  hitl_flag:        string;
  deal_status:      string;
  demo_note:        string;
  all_in_rate:      number;
  margin_bps:       number;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || 'API error');
  }
  return res.json();
}

// Create entity interfaces
export interface DealerCreate {
  name: string;
  segment: string;
  region: string;
  yrs_relationship?: number;
  portfolio_volume_m?: number;
  tier?: string;
}

export interface CustomerCreate {
  name: string;
  credit_rating?: string;  // Optional when using ML prediction
  industry: string;
  annual_revenue_m?: number;
  yrs_in_business?: number;
  existing_dll_exposure_m?: number;
}

export interface EquipmentCreate {
  name: string;
  manufacturer: string;
  asset_class: string;
  useful_life_yrs?: number;
  residual_benchmark?: number;
}

export const api = {
  getDealers:   () => request<any[]>('/api/v1/dealers/'),
  getCustomers: () => request<any[]>('/api/v1/customers/'),
  getEquipment: () => request<any[]>('/api/v1/equipment/'),

  createDealer: (data: DealerCreate) =>
    request<any>('/api/v1/dealers/', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  createCustomer: (data: CustomerCreate) =>
    request<any>('/api/v1/customers/', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  createEquipment: (data: EquipmentCreate) =>
    request<any>('/api/v1/equipment/', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  evaluateDeal: (payload: EvaluateRequest) =>
    request<EvaluateResponse>('/api/v1/pricing/evaluate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getDemoScenario: (label: string) =>
    request<any>(`/api/v1/pricing/demo/${label}`),

  getHITLQueue: () =>
    request<{ queue: HITLQueueItem[]; count: number }>('/api/v1/hitl/queue'),

  submitHITLAction: (payload: {
    deal_id: string;
    analyst_id: string;
    action: 'APPROVE' | 'REJECT' | 'MODIFY';
    override_reason: string;
    new_rate?: number;
  }) =>
    request<any>('/api/v1/hitl/action', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
