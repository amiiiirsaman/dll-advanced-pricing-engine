import React from 'react';

interface Props { allInRate: number; riskBand: string; dealSize?: number; termMonths?: number; }

export default function PricingSpectrum({ allInRate, riskBand, dealSize = 500000, termMonths = 60 }: Props) {
  // Market rate ranges by risk band
  const ranges: Record<string, { min: number; max: number; floor: number; ceiling: number }> = {
    A: { min: 0.055, max: 0.075, floor: 0.048, ceiling: 0.085 },
    B: { min: 0.060, max: 0.085, floor: 0.055, ceiling: 0.095 },
    C: { min: 0.070, max: 0.100, floor: 0.065, ceiling: 0.115 },
  };
  const baseRange = ranges[riskBand] || ranges['B'];
  // Dynamically extend ceiling so outlier rates (e.g. high-risk Band C deals) always fit in the spectrum
  const r = allInRate > baseRange.ceiling
    ? { ...baseRange, ceiling: allInRate * 1.08 }
    : baseRange;
  const span = r.ceiling - r.floor;
  const pct  = Math.min(100, Math.max(0, ((allInRate - r.floor) / span) * 100));

  // Calculate monthly payment range
  const calcMonthly = (rate: number) => {
    const monthlyRate = rate / 12;
    const payment = (dealSize * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -termMonths));
    return Math.round(payment);
  };
  const minPayment = calcMonthly(r.min);
  const maxPayment = calcMonthly(r.max);
  const yourPayment = calcMonthly(allInRate);

  const zones = [
    { label: 'Below Market', color: 'bg-blue-200',   from: 0,   to: ((r.min - r.floor) / span) * 100 },
    { label: 'Market Range', color: 'bg-green-300',  from: ((r.min - r.floor) / span) * 100, to: ((r.max - r.floor) / span) * 100 },
    { label: 'Above Market', color: 'bg-orange-200', from: ((r.max - r.floor) / span) * 100, to: 100 },
  ];

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Pricing Spectrum</h2>
        <span className="text-xs text-gray-500">Risk Band {riskBand} · Market Range {(r.min*100).toFixed(2)}% – {(r.max*100).toFixed(2)}%</span>
      </div>

      {/* Your Rate Highlight */}
      <div className="flex items-center justify-center gap-3 mb-4 py-3 bg-gradient-to-r from-dll-primary-dark/5 via-dll-primary-dark/10 to-dll-primary-dark/5 rounded-lg">
        <span className="text-2xl font-bold text-dll-primary-dark">{(allInRate * 100).toFixed(2)}%</span>
        <span className="text-dll-primary text-xl">←</span>
        <span className="text-sm font-semibold text-gray-700">Your Rate</span>
        <span className="text-gray-400 mx-2">|</span>
        <span className="text-lg font-bold text-gray-800">${yourPayment.toLocaleString()}/mo</span>
      </div>

      {/* Spectrum Bar */}
      <div className="relative h-8 rounded-full overflow-hidden flex">
        {zones.map(z => (
          <div
            key={z.label}
            className={`${z.color} h-full`}
            style={{ width: `${z.to - z.from}%` }}
          />
        ))}
        {/* Min Rate Dotted Line */}
        <div
          className="absolute top-0 h-full flex flex-col items-center"
          style={{ left: `${((r.min - r.floor) / span) * 100}%`, transform: 'translateX(-50%)' }}
        >
          <div className="w-0.5 h-full border-l-2 border-dashed border-green-600" />
        </div>
        {/* Max Rate Dotted Line */}
        <div
          className="absolute top-0 h-full flex flex-col items-center"
          style={{ left: `${((r.max - r.floor) / span) * 100}%`, transform: 'translateX(-50%)' }}
        >
          <div className="w-0.5 h-full border-l-2 border-dashed border-green-600" />
        </div>
        {/* Pointer with Arrow */}
        <div
          className="absolute top-0 h-full flex flex-col items-center"
          style={{ left: `${pct}%`, transform: 'translateX(-50%)' }}
        >
          <div className="w-0 h-0 border-l-[6px] border-r-[6px] border-t-[8px] border-l-transparent border-r-transparent border-t-dll-primary-dark" />
          <div className="w-0.5 flex-1 bg-dll-primary-dark" />
        </div>
      </div>

      {/* Rate Labels */}
      <div className="relative flex justify-between text-xs text-gray-400 mt-1.5 h-10">
        <span>{(r.floor * 100).toFixed(2)}%</span>
        {/* Min Rate Label */}
        <span 
          className="absolute text-green-600 font-medium"
          style={{ left: `${((r.min - r.floor) / span) * 100}%`, transform: 'translateX(-50%)' }}
        >
          {(r.min * 100).toFixed(2)}%
        </span>
        {/* Your Rate Label */}
        <span 
          className="absolute text-dll-primary-dark font-bold top-5"
          style={{ left: `${pct}%`, transform: 'translateX(-50%)' }}
        >
          {(allInRate * 100).toFixed(2)}%
        </span>
        {/* Max Rate Label */}
        <span 
          className="absolute text-green-600 font-medium"
          style={{ left: `${((r.max - r.floor) / span) * 100}%`, transform: 'translateX(-50%)' }}
        >
          {(r.max * 100).toFixed(2)}%
        </span>
        <span>{(r.ceiling * 100).toFixed(2)}%</span>
      </div>

      {/* Price Range */}
      <div className="flex justify-between text-xs text-gray-500 mt-1 border-t border-gray-100 pt-2">
        <span>Floor Payment</span>
        <span className="font-semibold text-gray-700">${minPayment.toLocaleString()} – ${maxPayment.toLocaleString()}/mo</span>
        <span>Ceiling Payment</span>
      </div>

      {/* Zone Legend */}
      <div className="flex gap-4 mt-3">
        {zones.map(z => (
          <div key={z.label} className="flex items-center gap-1.5 text-xs text-gray-600">
            <div className={`w-3 h-3 rounded ${z.color}`} />
            {z.label}
          </div>
        ))}
      </div>
    </div>
  );
}
