import React from 'react';
import { PricingResult, RiskResult } from '../../services/api';
import InfoTooltip from '../shared/InfoTooltip';

interface Props { pricing: PricingResult; risk: RiskResult; }

const TOOLTIPS = {
  allInRate: "Total interest rate charged to customer, combining buy rate plus margin spread. This is the headline rate on the financing agreement.",
  projectedROA: "Return on Assets — projected profit as percentage of total assets deployed. Target is typically 0.25-0.40% for vendor finance.",
  projectedNIM: "Net Interest Margin — difference between interest earned and cost of funds. Higher NIM indicates better deal profitability.",
  projectedROI: "Return on Investment — projected return relative to capital deployed. Used to compare deals across different structures.",
  costOfFunds: "DLL's internal borrowing cost to fund this deal. Based on treasury rates plus internal cost allocation.",
  expectedLoss: "Projected credit loss rate over the deal lifetime based on customer credit profile and historical performance.",
  delinquency: "Probability of payment being 30+ days past due within 12 months, based on credit scoring model.",
  marginSpread: "Basis points (bps) added on top of buy rate. 100 bps = 1%. Reflects risk premium and profit margin.",
  sectorRisk: "Industry risk score (0-100). Higher is better. Considers sector volatility, cyclicality, and historical default rates.",
  collateralQuality: "Asset quality score (0-100). Higher is better. Based on brand, resale market depth, and depreciation curve.",
  vendorRelationship: "Dealer relationship score (0-100). Higher is better. Reflects volume history, portfolio performance, and strategic value.",
  riskBand: "Overall risk classification. A = Low Risk (auto-approve), B = Moderate (soft review), C = High Risk (hard stop).",
};

function Metric({ label, value, sub, tooltip }: { label: string; value: string; sub?: string; tooltip: string }) {
  return (
    <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
      <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold flex items-center">
        {label}
        <InfoTooltip text={tooltip} position="right" />
      </p>
      <p className="text-xl font-bold text-gray-900 mt-0.5">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  );
}

// Spread label thresholds scale with risk band — Band C has higher EL so needs more bps to be 'strong'
const spreadLabel = (bps: number, band: string): string => {
  const thresholds: Record<string, [number, number]> = { A: [150, 80], B: [200, 100], C: [300, 120] };
  const [strong, adequate] = thresholds[band] ?? thresholds['B'];
  if (bps >= strong) return 'Strong risk-adjusted spread';
  if (bps >= adequate) return 'Adequate spread';
  return 'Thin margin — review required';
};
const spreadColor = (bps: number, band: string): string => {
  const thresholds: Record<string, [number, number]> = { A: [150, 80], B: [200, 100], C: [300, 120] };
  const [strong, adequate] = thresholds[band] ?? thresholds['B'];
  if (bps >= strong) return 'green';
  if (bps >= adequate) return 'yellow';
  return 'red';
};

export default function PricingMetrics({ pricing, risk }: Props) {
  const riskBandColor = { A: 'text-green-700 bg-green-50', B: 'text-yellow-700 bg-yellow-50', C: 'text-red-700 bg-red-50' };
  const bc = riskBandColor[risk.risk_band as 'A' | 'B' | 'C'] || 'text-gray-700 bg-gray-50';
  const sc = spreadColor(pricing.margin_bps, risk.risk_band);

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between">
        <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Pricing Output</h2>
        <span className={`text-xs font-bold px-2 py-0.5 rounded flex items-center gap-1 ${bc}`}>
          Risk Band {risk.risk_band}
          <InfoTooltip text={TOOLTIPS.riskBand} position="left" />
        </span>
      </div>
      <div className="p-5 grid grid-cols-2 md:grid-cols-4 gap-3">
        <Metric label="All-in Rate" value={`${(pricing.all_in_rate * 100).toFixed(2)}%`} sub={`Buy ${(pricing.buy_rate * 100).toFixed(2)}% + ${pricing.margin_bps}bps`} tooltip={TOOLTIPS.allInRate} />
        <Metric label="Projected ROA" value={`${pricing.projected_roa}%`} sub="Return on Assets" tooltip={TOOLTIPS.projectedROA} />
        <Metric label="Projected NIM" value={`${pricing.projected_nim}%`} sub="Net Interest Margin" tooltip={TOOLTIPS.projectedNIM} />
        <Metric label="Projected ROI" value={`${pricing.projected_roi}%`} sub="Return on Investment" tooltip={TOOLTIPS.projectedROI} />
        <Metric label="Cost of Funds" value={`${(risk.cost_of_funds * 100).toFixed(2)}%`} tooltip={TOOLTIPS.costOfFunds} />
        <Metric label="Expected Loss" value={`${(risk.expected_loss_rate * 100).toFixed(2)}%`} tooltip={TOOLTIPS.expectedLoss} />
        <Metric label="Delinquency" value={`${(risk.delinquency_prob * 100).toFixed(1)}%`} sub="12-month probability" tooltip={TOOLTIPS.delinquency} />
        <Metric label="Margin Spread" value={`${pricing.margin_bps} bps`} tooltip={TOOLTIPS.marginSpread} />
      </div>
      {/* Risk Score Bar */}
      <div className="px-5 pb-4 grid grid-cols-3 gap-3">
        {[
          { label: 'Sector Risk', val: risk.sector_risk_score, tooltip: TOOLTIPS.sectorRisk },
          { label: 'Collateral Quality', val: risk.collateral_quality, tooltip: TOOLTIPS.collateralQuality },
          { label: 'Vendor Relationship', val: risk.vendor_rel_score, tooltip: TOOLTIPS.vendorRelationship },
        ].map(({ label, val, tooltip }) => (
          <div key={label}>
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span className="flex items-center">{label}<InfoTooltip text={tooltip} position="top" /></span>
              <span className="font-semibold">{val}/100</span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${val >= 80 ? 'bg-green-500' : val >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}
                style={{ width: `${val}%` }}
              />
            </div>
          </div>
        ))}
      </div>
      {/* Pricing Intelligence Summary */}
      <div className="px-5 pb-4 pt-3 border-t border-gray-100">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Pricing Intelligence</p>
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-blue-50 rounded-lg p-3 border border-blue-100">
            <p className="text-xs text-blue-600 font-semibold uppercase tracking-wide">Buy Rate</p>
            <p className="text-lg font-bold text-blue-900">{(pricing.buy_rate * 100).toFixed(2)}%</p>
            <p className="text-xs text-blue-500 mt-0.5">Cost of funds: {(risk.cost_of_funds * 100).toFixed(2)}%</p>
          </div>
          <div className={`rounded-lg p-3 border ${sc === 'green' ? 'bg-green-50 border-green-100' : sc === 'yellow' ? 'bg-yellow-50 border-yellow-100' : 'bg-red-50 border-red-100'}`}>
            <p className={`text-xs font-semibold uppercase tracking-wide ${sc === 'green' ? 'text-green-600' : sc === 'yellow' ? 'text-yellow-600' : 'text-red-600'}`}>Margin Spread</p>
            <p className={`text-lg font-bold ${sc === 'green' ? 'text-green-900' : sc === 'yellow' ? 'text-yellow-900' : 'text-red-900'}`}>{pricing.margin_bps} bps</p>
            <p className={`text-xs mt-0.5 ${sc === 'green' ? 'text-green-500' : sc === 'yellow' ? 'text-yellow-500' : 'text-red-500'}`}>
              {spreadLabel(pricing.margin_bps, risk.risk_band)}
            </p>
          </div>
          <div className={`rounded-lg p-3 border ${Number(pricing.projected_roa) >= 0.30 ? 'bg-green-50 border-green-100' : Number(pricing.projected_roa) >= 0.20 ? 'bg-yellow-50 border-yellow-100' : 'bg-red-50 border-red-100'}`}>
            <p className={`text-xs font-semibold uppercase tracking-wide ${Number(pricing.projected_roa) >= 0.30 ? 'text-green-600' : Number(pricing.projected_roa) >= 0.20 ? 'text-yellow-600' : 'text-red-600'}`}>Projected ROA</p>
            <p className={`text-lg font-bold ${Number(pricing.projected_roa) >= 0.30 ? 'text-green-900' : Number(pricing.projected_roa) >= 0.20 ? 'text-yellow-900' : 'text-red-900'}`}>{pricing.projected_roa}%</p>
            <p className={`text-xs mt-0.5 ${Number(pricing.projected_roa) >= 0.30 ? 'text-green-500' : Number(pricing.projected_roa) >= 0.20 ? 'text-yellow-500' : 'text-red-500'}`}>
              {Number(pricing.projected_roa) >= 0.35 ? 'Exceeds target (0.30%)' : Number(pricing.projected_roa) >= 0.25 ? 'Meets target (0.30%)' : 'Below target (0.30%)'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
