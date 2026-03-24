import { useState } from 'react';
import { EnhancedRiskAssessment } from '../../services/api';

interface Props {
  enhanced: EnhancedRiskAssessment;
}

function GradeBadge({ grade }: { grade: string }) {
  const colors: Record<string, string> = {
    'A+': 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'A':  'bg-green-100 text-green-800 border-green-200',
    'B+': 'bg-teal-100 text-teal-800 border-teal-200',
    'B':  'bg-yellow-100 text-yellow-800 border-yellow-200',
    'C':  'bg-orange-100 text-orange-800 border-orange-200',
    'D':  'bg-red-100 text-red-800 border-red-200',
  };
  const color = colors[grade] ?? 'bg-gray-100 text-gray-700 border-gray-200';
  return (
    <span className={`inline-block text-xs font-bold px-2 py-0.5 rounded border ${color}`}>
      {grade}
    </span>
  );
}

function ScoreBar({ value, max = 100, color }: { value: number; max?: number; color: string }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
      <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

function TagList({ items, colorClass }: { items: string[]; colorClass: string }) {
  return (
    <div className="flex flex-wrap gap-1 mt-1">
      {items.map((item, i) => (
        <span key={i} className={`text-xs px-1.5 py-0.5 rounded ${colorClass}`}>{item}</span>
      ))}
    </div>
  );
}

export default function EnhancedMLPanel({ enhanced }: Props) {
  const [expanded, setExpanded] = useState<string | null>(null);

  const toggle = (key: string) => setExpanded(prev => prev === key ? null : key);

  const { behavior_score, residual_prediction, dealer_health, market_risk, pricing_adjustment_bps } = enhanced;

  return (
    <div className="bg-white rounded-lg border border-amber-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-5 py-3 bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-amber-500 flex items-center justify-center">
            <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.347.347a3.808 3.808 0 01-1.042.996L12 21l-1.349-.731a3.808 3.808 0 01-1.042-.996l-.347-.347z" />
            </svg>
          </div>
          <div>
            <h2 className="text-sm font-bold text-amber-900 uppercase tracking-wider">Risk Intelligence — 4 ML Models</h2>
            <p className="text-xs text-amber-600">Agent 2.5 · XGBoost + SHAP · Real-time inference</p>
          </div>
        </div>
        <div className={`text-xs font-bold px-3 py-1 rounded-full ${
          pricing_adjustment_bps > 0
            ? 'bg-orange-100 text-orange-800 border border-orange-200'
            : 'bg-green-100 text-green-800 border border-green-200'
        }`}>
          {pricing_adjustment_bps > 0 ? `+${pricing_adjustment_bps}` : pricing_adjustment_bps} bps ML adj
        </div>
      </div>

      {/* ── Summary Strip: 4 scores at a glance ── */}
      <div className="px-4 py-2 bg-amber-50 border-b border-amber-100 grid grid-cols-4 gap-2 text-center">
        <div>
          <p className="text-xs text-amber-600 font-semibold uppercase tracking-wide">Behavior</p>
          <p className="text-sm font-bold text-amber-900">{behavior_score.score}<span className="text-xs font-normal">/100</span></p>
          <p className="text-xs text-amber-500">{behavior_score.grade}</p>
        </div>
        <div>
          <p className="text-xs text-amber-600 font-semibold uppercase tracking-wide">Residual</p>
          <p className="text-sm font-bold text-amber-900">{(residual_prediction.predicted * 100).toFixed(0)}<span className="text-xs font-normal">%</span></p>
          <p className="text-xs text-amber-500">{residual_prediction.volatility <= 0.10 ? 'Low vol' : residual_prediction.volatility <= 0.18 ? 'Mod vol' : 'High vol'}</p>
        </div>
        <div>
          <p className="text-xs text-amber-600 font-semibold uppercase tracking-wide">Dealer</p>
          <p className="text-sm font-bold text-amber-900">{dealer_health.health_score}<span className="text-xs font-normal">/100</span></p>
          <p className="text-xs text-amber-500">{dealer_health.health_grade}</p>
        </div>
        <div>
          <p className="text-xs text-amber-600 font-semibold uppercase tracking-wide">Mkt Risk</p>
          <p className="text-sm font-bold text-amber-900">{(market_risk.adjusted_pd * 100).toFixed(1)}<span className="text-xs font-normal">% PD</span></p>
          <p className="text-xs text-amber-500">Band {market_risk.risk_band}</p>
        </div>
      </div>

      <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3">

        {/* ── Card 1: Payment Behavior ── */}
        <div className="border border-gray-100 rounded-lg overflow-hidden">
          <button
            onClick={() => toggle('behavior')}
            className="w-full px-4 py-3 flex items-center justify-between bg-gray-50 hover:bg-amber-50 transition-colors"
          >
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-gray-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
              <div className="text-left">
                <p className="text-xs font-bold text-gray-700 uppercase tracking-wide">Payment Behavior</p>
                <p className="text-xs text-gray-400">{behavior_score.model_version}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <GradeBadge grade={behavior_score.grade} />
              <span className="text-sm font-bold text-gray-700">{behavior_score.score}/100</span>
              <svg className={`w-4 h-4 text-gray-400 transition-transform ${expanded === 'behavior' ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </button>
          <div className="px-4 pb-3 pt-2">
            <ScoreBar value={behavior_score.score} color={behavior_score.score >= 80 ? 'bg-green-500' : behavior_score.score >= 60 ? 'bg-yellow-500' : 'bg-red-500'} />
            <div className="mt-2 flex gap-4 text-xs text-gray-500">
              <span>On-time: <strong className="text-gray-700">{behavior_score.on_time_pct > 0 ? `${(behavior_score.on_time_pct * 100).toFixed(0)}%` : 'No history'}</strong></span>
              <span>Trend: <strong className="text-gray-700 capitalize">{behavior_score.trend && behavior_score.trend !== 'N/A' ? behavior_score.trend.replace(/_/g, ' ') : 'N/A'}</strong></span>
            </div>
          </div>
          {expanded === 'behavior' && (
            <div className="px-4 pb-4 border-t border-gray-100 pt-3">
              <p className="text-xs font-semibold text-gray-600 mb-1">SHAP Risk Factors</p>
              <TagList items={behavior_score.risk_factors} colorClass="bg-amber-50 text-amber-700 border border-amber-100" />
            </div>
          )}
        </div>

        {/* ── Card 2: Equipment Residual ── */}
        <div className="border border-gray-100 rounded-lg overflow-hidden">
          <button
            onClick={() => toggle('residual')}
            className="w-full px-4 py-3 flex items-center justify-between bg-gray-50 hover:bg-amber-50 transition-colors"
          >
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-gray-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <div className="text-left">
                <p className="text-xs font-bold text-gray-700 uppercase tracking-wide">Equipment Residual</p>
                <p className="text-xs text-gray-400">{residual_prediction.model_version}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-gray-700">{(residual_prediction.predicted * 100).toFixed(1)}%</span>
              <span className="text-xs text-gray-400">predicted</span>
              <svg className={`w-4 h-4 text-gray-400 transition-transform ${expanded === 'residual' ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </button>
          <div className="px-4 pb-3 pt-2">
            <ScoreBar value={residual_prediction.predicted * 100} color={residual_prediction.predicted >= 0.60 ? 'bg-green-500' : residual_prediction.predicted >= 0.40 ? 'bg-yellow-500' : 'bg-red-500'} />
            <div className="mt-2 flex gap-4 text-xs text-gray-500">
              <span>Band: <strong className="text-gray-700">
                {Array.isArray(residual_prediction.confidence_band)
                  ? `${(residual_prediction.confidence_band[0] * 100).toFixed(0)}–${(residual_prediction.confidence_band[1] * 100).toFixed(0)}%`
                  : String(residual_prediction.confidence_band)}
              </strong></span>
              <span>Demand: <strong className="text-gray-700 capitalize">{residual_prediction.market_demand}</strong></span>
            </div>
          </div>
          {expanded === 'residual' && (
            <div className="px-4 pb-4 border-t border-gray-100 pt-3 space-y-2">
              <div className="flex gap-3 text-xs text-gray-500">
                <span>Curve: <strong className="text-gray-700 capitalize">{residual_prediction.depreciation_curve}</strong></span>
                <span>Volatility: <strong className="text-gray-700">{residual_prediction.volatility <= 0.10 ? 'Low' : residual_prediction.volatility <= 0.18 ? 'Moderate' : 'High'}</strong></span>
              </div>
              <p className="text-xs font-semibold text-gray-600">Key Factors</p>
              <TagList items={residual_prediction.key_factors} colorClass="bg-blue-50 text-blue-700 border border-blue-100" />
            </div>
          )}
        </div>

        {/* ── Card 3: Dealer Health ── */}
        <div className="border border-gray-100 rounded-lg overflow-hidden">
          <button
            onClick={() => toggle('dealer')}
            className="w-full px-4 py-3 flex items-center justify-between bg-gray-50 hover:bg-amber-50 transition-colors"
          >
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-gray-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              <div className="text-left">
                <p className="text-xs font-bold text-gray-700 uppercase tracking-wide">Dealer Health</p>
                <p className="text-xs text-gray-400">{dealer_health.model_version}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <GradeBadge grade={dealer_health.health_grade} />
              <span className="text-sm font-bold text-gray-700">{dealer_health.health_score}/100</span>
              <svg className={`w-4 h-4 text-gray-400 transition-transform ${expanded === 'dealer' ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </button>
          <div className="px-4 pb-3 pt-2">
            <ScoreBar value={dealer_health.health_score} color={dealer_health.health_score >= 80 ? 'bg-green-500' : dealer_health.health_score >= 60 ? 'bg-yellow-500' : 'bg-red-500'} />
            <div className="mt-2 flex gap-4 text-xs text-gray-500">
              <span>Delinquency: <strong className="text-gray-700">{(dealer_health.delinquency_rate * 100).toFixed(1)}%</strong></span>
              <span>Trend: <strong className="text-gray-700 capitalize">{dealer_health.volume_trend?.replace(/_/g, ' ')}</strong></span>
            </div>
          </div>
          {expanded === 'dealer' && (
            <div className="px-4 pb-4 border-t border-gray-100 pt-3 space-y-2">
              <p className="text-xs text-gray-500">Tier Recommendation: <strong className="text-gray-700">{dealer_health.tier_recommendation}</strong></p>
              <p className="text-xs font-semibold text-gray-600">Risk Factors</p>
              <TagList items={dealer_health.risk_factors} colorClass="bg-purple-50 text-purple-700 border border-purple-100" />
            </div>
          )}
        </div>

        {/* ── Card 4: Market Risk ── */}
        <div className="border border-gray-100 rounded-lg overflow-hidden">
          <button
            onClick={() => toggle('market')}
            className="w-full px-4 py-3 flex items-center justify-between bg-gray-50 hover:bg-amber-50 transition-colors"
          >
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-gray-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <div className="text-left">
                <p className="text-xs font-bold text-gray-700 uppercase tracking-wide">Market-Adjusted Risk</p>
                <p className="text-xs text-gray-400">MarketRisk-v1.0</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                market_risk.market_condition_adj_bps === 0 ? 'bg-green-100 text-green-700' :
                market_risk.market_condition_adj_bps <= 15 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
              }`}>
                {market_risk.market_condition_adj_bps > 0 ? '+' : ''}{market_risk.market_condition_adj_bps} bps
              </span>
              <svg className={`w-4 h-4 text-gray-400 transition-transform ${expanded === 'market' ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </button>
          <div className="px-4 pb-3 pt-2">
            <div className="grid grid-cols-2 gap-2 text-xs">
              <span className="text-gray-500">Adj PD: <strong className="text-gray-700">{(market_risk.adjusted_pd * 100).toFixed(2)}%</strong></span>
              <span className="text-gray-500">LGD: <strong className="text-gray-700">{(market_risk.lgd * 100).toFixed(0)}%</strong></span>
              <span className="text-gray-500">Exp Loss: <strong className="text-gray-700">{(market_risk.expected_loss * 100).toFixed(3)}%</strong></span>
              <span className="text-gray-500">Mkt Adj: <strong className="text-gray-700">{market_risk.market_condition_adj_bps > 0 ? '+' : ''}{market_risk.market_condition_adj_bps} bps</strong></span>
            </div>
          </div>
          {expanded === 'market' && (
            <div className="px-4 pb-4 border-t border-gray-100 pt-3">
              <div className="space-y-1 text-xs text-gray-500">
                <div className="flex justify-between"><span>Base PD</span><strong className="text-gray-700">{(market_risk.base_pd * 100).toFixed(2)}%</strong></div>
                <div className="flex justify-between"><span>Adjusted PD</span><strong className="text-gray-700">{(market_risk.adjusted_pd * 100).toFixed(2)}%</strong></div>
                <div className="flex justify-between"><span>Loss Given Default</span><strong className="text-gray-700">{(market_risk.lgd * 100).toFixed(0)}%</strong></div>
                <div className="flex justify-between"><span>Expected Loss</span><strong className="text-gray-700">{(market_risk.expected_loss * 100).toFixed(3)}%</strong></div>
                <div className="flex justify-between"><span>Market Condition Adj</span><strong className="text-gray-700">{market_risk.market_condition_adj_bps > 0 ? '+' : ''}{market_risk.market_condition_adj_bps} bps</strong></div>
                <div className="flex justify-between"><span>Risk Band</span><strong className="text-gray-700">{market_risk.risk_band}</strong></div>
                <div className="flex justify-between"><span>Model</span><strong className="text-gray-700">{market_risk.model_version}</strong></div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
