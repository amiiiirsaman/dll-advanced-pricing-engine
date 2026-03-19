import { useState } from 'react';

const RISK_BANDS = [
  {
    band: 'A',
    label: 'Low Risk',
    ratings: ['AAA', 'AA', 'A'],
    metrics: {
      expectedLoss: '0.3% – 1.0%',
      delinquency: '1.5% – 4.5%',
      baseMargin: '190 bps',
      baseConfidence: '90 – 95%',
    },
    description: 'Investment-grade credits with minimal default risk. Eligible for auto-approval at competitive rates.',
    width: 100,
    color: 'emerald',
    gradientFrom: 'from-emerald-500',
    gradientTo: 'to-green-500',
    bgLight: 'bg-emerald-50',
    borderColor: 'border-emerald-200',
    textColor: 'text-emerald-600',
    barColor: 'bg-emerald-400',
  },
  {
    band: 'B',
    label: 'Medium Risk',
    ratings: ['BBB'],
    metrics: {
      expectedLoss: '2.2%',
      delinquency: '11.0%',
      baseMargin: '155 bps',
      baseConfidence: '80%',
    },
    description: 'Borderline investment-grade. May trigger soft HITL review for deal size or term outliers.',
    width: 75,
    color: 'amber',
    gradientFrom: 'from-amber-500',
    gradientTo: 'to-yellow-500',
    bgLight: 'bg-amber-50',
    borderColor: 'border-amber-200',
    textColor: 'text-amber-600',
    barColor: 'bg-amber-400',
  },
  {
    band: 'C',
    label: 'High Risk',
    ratings: ['BB', 'B'],
    metrics: {
      expectedLoss: '4.8% – 7.5%',
      delinquency: '23% – 34%',
      baseMargin: '100 bps',
      baseConfidence: '50 – 62%',
    },
    description: 'Sub-investment grade. Typically requires hard HITL approval and enhanced collateral terms.',
    width: 50,
    color: 'rose',
    gradientFrom: 'from-rose-500',
    gradientTo: 'to-red-500',
    bgLight: 'bg-rose-50',
    borderColor: 'border-rose-200',
    textColor: 'text-rose-600',
    barColor: 'bg-rose-400',
  },
];

const CREDIT_MAPPING = [
  { rating: 'AAA', band: 'A', el: '0.30%', conf: 95, color: 'emerald' },
  { rating: 'AA', band: 'A', el: '0.50%', conf: 93, color: 'emerald' },
  { rating: 'A', band: 'A', el: '1.00%', conf: 90, color: 'emerald' },
  { rating: 'BBB', band: 'B', el: '2.20%', conf: 80, color: 'amber' },
  { rating: 'BB', band: 'C', el: '4.80%', conf: 62, color: 'rose' },
  { rating: 'B', band: 'C', el: '7.50%', conf: 50, color: 'rose' },
];

export default function RiskTierVisualization() {
  const [activeBand, setActiveBand] = useState<string | null>(null);
  const getActiveBandData = () => RISK_BANDS.find(b => b.band === activeBand);

  return (
    <section className="py-12">
      <div className="text-center mb-10">
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">Risk Tier System</h2>
        <p className="text-gray-500">Credit ratings mapped to three risk bands with distinct pricing structures</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Risk Band Bars */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-6">Risk Bands</h3>
          
          <div className="space-y-4">
            {RISK_BANDS.map((band) => (
              <div
                key={band.band}
                onClick={() => setActiveBand(activeBand === band.band ? null : band.band)}
                className={`
                  cursor-pointer transition-all duration-200 rounded-lg p-4
                  ${activeBand === band.band ? `${band.bgLight} ${band.borderColor} border shadow-md` : `hover:${band.bgLight} border border-transparent hover:${band.borderColor}`}
                `}
              >
                <div className="flex items-center gap-4 mb-2">
                  {/* Band badge */}
                  <div className={`w-10 h-10 rounded-lg font-bold text-lg flex items-center justify-center bg-gradient-to-br ${band.gradientFrom} ${band.gradientTo} text-white shadow-md`}>
                    {band.band}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className={`font-semibold ${activeBand === band.band ? band.textColor : 'text-gray-900'}`}>{band.label}</span>
                      <span className={`text-xs ${activeBand === band.band ? band.textColor : 'text-gray-500'}`}>{band.ratings.join(', ')}</span>
                    </div>
                    
                    {/* Progress bar */}
                    <div className={`h-2 rounded-full overflow-hidden ${activeBand === band.band ? `${band.bgLight}` : 'bg-gray-100'}`}>
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${band.barColor}`}
                        style={{ width: `${band.width}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Expanded details */}
                {activeBand === band.band && (
                  <div className={`mt-4 pt-4 border-t ${band.borderColor} animate-slide-up`}>
                    <p className="text-sm text-gray-600 mb-4">{band.description}</p>
                    <div className="grid grid-cols-2 gap-3">
                      <div className={`${band.bgLight} rounded-lg p-3 border ${band.borderColor}`}>
                        <div className="text-xs text-gray-500 mb-1">Expected Loss</div>
                        <div className={`font-semibold ${band.textColor}`}>{band.metrics.expectedLoss}</div>
                      </div>
                      <div className={`${band.bgLight} rounded-lg p-3 border ${band.borderColor}`}>
                        <div className="text-xs text-gray-500 mb-1">Delinquency Prob.</div>
                        <div className={`font-semibold ${band.textColor}`}>{band.metrics.delinquency}</div>
                      </div>
                      <div className={`${band.bgLight} rounded-lg p-3 border ${band.borderColor}`}>
                        <div className="text-xs text-gray-500 mb-1">Base Margin</div>
                        <div className={`font-semibold ${band.textColor}`}>{band.metrics.baseMargin}</div>
                      </div>
                      <div className={`${band.bgLight} rounded-lg p-3 border ${band.borderColor}`}>
                        <div className="text-xs text-gray-500 mb-1">Base Confidence</div>
                        <div className={`font-semibold ${band.textColor}`}>{band.metrics.baseConfidence}</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Credit Rating Mapping Table */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-6">Credit Rating Mapping</h3>
          
          <div className="overflow-hidden rounded-lg border border-gray-200">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">Rating</th>
                  <th className="px-4 py-3 text-center font-semibold text-gray-700">Band</th>
                  <th className="px-4 py-3 text-right font-semibold text-gray-700">Exp. Loss</th>
                  <th className="px-4 py-3 text-right font-semibold text-gray-700">Base Conf.</th>
                </tr>
              </thead>
              <tbody>
                {CREDIT_MAPPING.map((row) => {
                  const bandData = RISK_BANDS.find(b => b.band === row.band);
                  return (
                    <tr
                      key={row.rating}
                      className={`
                        border-t border-gray-100 transition-colors cursor-pointer
                        ${activeBand === row.band ? `${bandData?.bgLight}` : 'hover:bg-gray-50'}
                      `}
                      onClick={() => setActiveBand(activeBand === row.band ? null : row.band)}
                    >
                      <td className={`px-4 py-3 font-mono font-semibold ${activeBand === row.band ? bandData?.textColor : 'text-gray-900'}`}>{row.rating}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-flex w-7 h-7 rounded-md text-xs font-bold items-center justify-center bg-gradient-to-br ${bandData?.gradientFrom} ${bandData?.gradientTo} text-white shadow-sm`}>
                          {row.band}
                        </span>
                      </td>
                      <td className={`px-4 py-3 text-right font-mono ${activeBand === row.band ? bandData?.textColor : 'text-gray-600'}`}>{row.el}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <div className={`w-16 h-2 rounded-full overflow-hidden ${activeBand === row.band ? bandData?.bgLight : 'bg-gray-100'}`}>
                            <div
                              className={`h-full rounded-full ${bandData?.barColor}`}
                              style={{ width: `${row.conf}%` }}
                            />
                          </div>
                          <span className={`font-mono ${activeBand === row.band ? bandData?.textColor : 'text-gray-600'}`}>{row.conf}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Legend */}
          <div className="mt-4 flex flex-wrap gap-3 justify-center">
            {RISK_BANDS.map(band => (
              <div
                key={band.band}
                className="flex items-center gap-2 text-xs text-gray-600"
              >
                <div className={`w-6 h-6 rounded bg-gradient-to-br ${band.gradientFrom} ${band.gradientTo} text-white flex items-center justify-center text-[10px] font-bold shadow-sm`}>{band.band}</div>
                <span>{band.ratings.join('/')}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
