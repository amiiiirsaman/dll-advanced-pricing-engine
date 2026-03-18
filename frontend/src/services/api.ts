const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8001';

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
  label:          string;
  advance_rate:   number;
  residual_value: number;
  projected_roa:  number;
  projected_nim:  number;
  monthly_payment: number;
  is_recommended: boolean;
}

export interface AIInsights {
  pricing_rationale:    string;
  risk_summary:         string;
  negotiation_talking_pts: string[];
  term_sheet_language:  string;
}

export interface EvaluateResponse {
  deal_context: Record<string, unknown>;
  risk:         RiskResult;
  pricing:      PricingResult;
  scenarios:    Scenario[];
  ai_insights:  AIInsights;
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

export const api = {
  getDealers:   () => request<any[]>('/api/v1/dealers/'),
  getCustomers: () => request<any[]>('/api/v1/customers/'),
  getEquipment: () => request<any[]>('/api/v1/equipment/'),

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
