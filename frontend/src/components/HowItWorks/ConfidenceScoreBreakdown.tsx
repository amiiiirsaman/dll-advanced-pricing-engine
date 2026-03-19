import { useState, useEffect } from 'react';

const CONFIDENCE_ZONES = [
  { min: 0, max: 70, label: 'HARD', desc: 'Approval Required', color: 'rose', gradientFrom: 'from-rose-500', gradientTo: 'to-red-500', bgLight: 'bg-rose-100', textColor: 'text-rose-600', barColor: 'bg-rose-400' },
  { min: 70, max: 85, label: 'SOFT', desc: 'Review Suggested', color: 'amber', gradientFrom: 'from-amber-500', gradientTo: 'to-yellow-500', bgLight: 'bg-amber-100', textColor: 'text-amber-600', barColor: 'bg-amber-400' },
  { min: 85, max: 100, label: 'NONE', desc: 'Auto-Approved', color: 'emerald', gradientFrom: 'from-emerald-500', gradientTo: 'to-green-500', bgLight: 'bg-emerald-100', textColor: 'text-emerald-600', barColor: 'bg-emerald-400' },
];

const BASE_CONFIDENCE = [
  { rating: 'AAA', base: 95, color: 'emerald' },
  { rating: 'AA', base: 93, color: 'emerald' },
  { rating: 'A', base: 90, color: 'emerald' },
  { rating: 'BBB', base: 80, color: 'amber' },
  { rating: 'BB', base: 62, color: 'rose' },
  { rating: 'B', base: 50, color: 'rose' },
];

const ADJUSTMENTS = [
  { name: 'Tier 1 Dealer', impact: '+4', positive: true },
  { name: 'Tier 2 Dealer', impact: '+0', positive: null },
  { name: 'Tier 3 Dealer', impact: '-8', positive: false },
  { name: 'Term > 72 months', impact: '-3', positive: false },
  { name: 'Deal > $2M', impact: '+2', positive: true },
];

export default function ConfidenceScoreBreakdown() {
  const [demoScore, setDemoScore] = useState(85);
  const [isAnimating, setIsAnimating] = useState(true);

  // Animate the gauge
  useEffect(() => {
    if (!isAnimating) return;
    const interval = setInterval(() => {
      setDemoScore(prev => {
        const next = prev + (Math.random() - 0.4) * 8;
        return Math.max(45, Math.min(98, next));
      });
    }, 2000);
    return () => clearInterval(interval);
  }, [isAnimating]);

  const currentZone = CONFIDENCE_ZONES.find(z => demoScore >= z.min && demoScore < z.max) || CONFIDENCE_ZONES[2];

  return (
    <section className="py-12">
      <div className="text-center mb-10">
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">Confidence Score & HITL Logic</h2>
        <p className="text-gray-500">How confidence drives human-in-the-loop routing decisions</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Linear Gauge */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">Confidence Gauge</h3>
            <button
              onClick={() => setIsAnimating(!isAnimating)}
              className={`text-xs px-3 py-1 rounded-full transition-colors ${isAnimating ? 'bg-emerald-100 text-emerald-600 hover:bg-emerald-200' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              {isAnimating ? 'Pause' : 'Animate'}
            </button>
          </div>

          {/* Linear gauge visualization */}
          <div className="mb-8">
            {/* Gauge bar */}
            <div className="relative h-4 bg-gray-100 rounded-full overflow-hidden mb-4">
              {/* Zone markers */}
              <div className="absolute inset-0 flex">
                <div className="w-[70%] bg-gradient-to-r from-rose-400 to-rose-300" />
                <div className="w-[15%] bg-gradient-to-r from-amber-400 to-amber-300" />
                <div className="w-[15%] bg-gradient-to-r from-emerald-400 to-emerald-300" />
              </div>
              {/* Indicator */}
              <div 
                className={`absolute top-0 h-full w-1.5 rounded-full bg-gradient-to-b ${currentZone.gradientFrom} ${currentZone.gradientTo} shadow-lg transition-all duration-500 ease-out`}
                style={{ left: `${demoScore}%`, transform: 'translateX(-50%)' }}
              />
            </div>

            {/* Labels */}
            <div className="flex justify-between text-xs text-gray-500 mb-6">
              <span>0%</span>
              <span className="absolute left-[70%] -translate-x-1/2">70%</span>
              <span className="absolute left-[85%] -translate-x-1/2">85%</span>
              <span>100%</span>
            </div>

            {/* Score display */}
            <div className="text-center">
              <div className={`text-5xl font-semibold mb-2 ${currentZone.textColor}`}>{Math.round(demoScore)}%</div>
              <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r ${currentZone.gradientFrom} ${currentZone.gradientTo} text-white text-sm font-medium shadow-lg`}>
                {currentZone.label}
                <span className="text-white/60">·</span>
                <span className="text-white/90">{currentZone.desc}</span>
              </div>
            </div>
          </div>

          {/* Zone legend */}
          <div className="flex justify-center gap-6 pt-4 border-t border-gray-100">
            {CONFIDENCE_ZONES.map((zone) => (
              <div key={zone.label} className="text-center">
                <div className={`w-4 h-4 rounded mx-auto mb-1 bg-gradient-to-br ${zone.gradientFrom} ${zone.gradientTo}`} />
                <div className={`text-xs font-semibold ${zone.textColor}`}>{zone.label}</div>
                <div className="text-[10px] text-gray-400">{zone.min}–{zone.max}%</div>
              </div>
            ))}
          </div>
        </div>

        {/* Formula Breakdown */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-6">Confidence Formula</h3>

          {/* Visual formula */}
          <div className="bg-gradient-to-r from-slate-50 to-slate-100 rounded-lg p-4 mb-6 border border-slate-200">
            <div className="flex items-center justify-center gap-2 text-sm font-mono flex-wrap">
              <span className="px-3 py-1.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded font-semibold shadow-sm">Base(Credit)</span>
              <span className="text-gray-400">+</span>
              <span className="px-3 py-1.5 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded font-semibold shadow-sm">Tier Adj.</span>
              <span className="text-gray-400">+</span>
              <span className="px-3 py-1.5 bg-gradient-to-r from-cyan-500 to-cyan-600 text-white rounded font-semibold shadow-sm">Deal Adj.</span>
              <span className="text-gray-400">=</span>
              <span className="px-3 py-1.5 bg-gradient-to-r from-emerald-500 to-green-500 text-white rounded font-semibold shadow-sm">Final Score</span>
            </div>
          </div>

          {/* Base confidence by rating */}
          <div className="mb-6">
            <h4 className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-3">Base Confidence (by Credit Rating)</h4>
            <div className="flex flex-wrap gap-2">
              {BASE_CONFIDENCE.map(({ rating, base, color }) => (
                <div
                  key={rating}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${color === 'emerald' ? 'bg-emerald-50 border-emerald-200' : color === 'amber' ? 'bg-amber-50 border-amber-200' : 'bg-rose-50 border-rose-200'}`}
                >
                  <span className={`font-mono font-semibold ${color === 'emerald' ? 'text-emerald-700' : color === 'amber' ? 'text-amber-700' : 'text-rose-700'}`}>{rating}</span>
                  <span className="text-gray-300">→</span>
                  <span className={`font-semibold ${color === 'emerald' ? 'text-emerald-600' : color === 'amber' ? 'text-amber-600' : 'text-rose-600'}`}>{base}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Adjustments */}
          <div>
            <h4 className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-3">Adjustments</h4>
            <div className="space-y-2">
              {ADJUSTMENTS.map(adj => (
                <div
                  key={adj.name}
                  className={`flex items-center justify-between p-3 rounded-lg border ${adj.positive === true ? 'bg-emerald-50 border-emerald-200' : adj.positive === false ? 'bg-rose-50 border-rose-200' : 'bg-gray-50 border-gray-200'}`}
                >
                  <span className="text-sm text-gray-700">{adj.name}</span>
                  <span className={`font-mono font-semibold ${adj.positive === true ? 'text-emerald-600' : adj.positive === false ? 'text-rose-600' : 'text-gray-500'}`}>
                    {adj.impact}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Example calculation */}
          <div className="mt-6 p-4 bg-gradient-to-r from-gray-800 to-gray-900 rounded-lg shadow-lg">
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Example: AA + Tier 1 + Term 60mo</h4>
            <div className="flex items-center gap-2 text-sm font-mono text-white">
              <span className="text-emerald-400">93</span>
              <span className="text-gray-500">+</span>
              <span className="text-emerald-400">4</span>
              <span className="text-gray-500">+</span>
              <span className="text-gray-300">0</span>
              <span className="text-gray-500">=</span>
              <span className="px-2 py-1 bg-gradient-to-r from-emerald-500 to-green-500 text-white rounded font-bold shadow-sm">97%</span>
              <span className="text-emerald-400 ml-2">→ NONE (Auto-Approve)</span>
            </div>
          </div>
        </div>
      </div>

      {/* HITL Decision Tree */}
      <div className="mt-8 bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl border border-slate-200 p-6">
        <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-6 text-center">HITL Decision Flow</h3>
        
        <div className="flex flex-wrap items-center justify-center gap-4">
          {/* Start */}
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center shadow-lg">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
              </svg>
            </div>
            <span className="text-xs text-gray-500 mt-1">Deal Input</span>
          </div>

          <svg className="w-8 h-8 text-gray-300" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
          </svg>

          {/* Pipeline */}
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-violet-600 text-white flex items-center justify-center shadow-lg">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
              </svg>
            </div>
            <span className="text-xs text-gray-500 mt-1">Pipeline</span>
          </div>

          <svg className="w-8 h-8 text-gray-300" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
          </svg>

          {/* Decision diamond */}
          <div className="flex flex-col items-center">
            <div className="w-14 h-14 rotate-45 bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg rounded-lg">
              <span className="text-white text-lg -rotate-45 font-semibold">?</span>
            </div>
            <span className="text-xs text-gray-500 mt-2">Confidence?</span>
          </div>

          {/* Branches */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500 w-16 text-right">≥85%</span>
              <svg className="w-6 h-6 text-emerald-300" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
              <div className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-green-500 text-white text-xs font-semibold shadow-md">NONE</div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500 w-16 text-right">70-85%</span>
              <svg className="w-6 h-6 text-amber-300" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
              <div className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-500 text-white text-xs font-semibold shadow-md">SOFT</div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500 w-16 text-right">&lt;70%</span>
              <svg className="w-6 h-6 text-rose-300" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
              <div className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-rose-500 to-red-500 text-white text-xs font-semibold shadow-md">HARD</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
