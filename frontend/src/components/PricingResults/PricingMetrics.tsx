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

export default function PricingMetrics({ pricing, risk }: Props) {
  const riskBandColor = { A: 'text-green-700 bg-green-50', B: 'text-yellow-700 bg-yellow-50', C: 'text-red-700 bg-red-50' };
  const bc = riskBandColor[risk.risk_band as 'A' | 'B' | 'C'] || 'text-gray-700 bg-gray-50';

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
      {/* AI Pricing Commentary */}
      <div className="px-5 pb-4 pt-2 border-t border-gray-100">
        <div className="flex items-center gap-2 mb-2">
          <svg className="w-4 h-4 text-purple-600" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
          </svg>
          <span className="text-xs font-semibold text-purple-700 uppercase tracking-wide">AI Pricing Analysis</span>
        </div>
        <p className="text-sm text-gray-600 leading-relaxed">
          The {(pricing.all_in_rate * 100).toFixed(2)}% all-in rate reflects Risk Band {risk.risk_band} classification with {pricing.margin_bps}bps margin spread.
          {risk.risk_band === 'A' && ' This deal qualifies for auto-approval with excellent risk metrics across all dimensions.'}
          {risk.risk_band === 'B' && ' Moderate risk factors suggest soft review may be beneficial before final approval.'}
          {risk.risk_band === 'C' && ' Elevated risk profile requires careful analyst review before proceeding.'}
          {' '}ROA of {pricing.projected_roa}% {Number(pricing.projected_roa) >= 0.30 ? 'exceeds' : 'meets'} target thresholds.
        </p>
      </div>
    </div>
  );
}
