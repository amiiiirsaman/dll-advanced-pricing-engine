import React from 'react';

interface Props { allInRate: number; riskBand: string; }

export default function PricingSpectrum({ allInRate, riskBand }: Props) {
  // Market rate ranges by risk band
  const ranges: Record<string, { min: number; max: number; floor: number; ceiling: number }> = {
    A: { min: 0.055, max: 0.075, floor: 0.048, ceiling: 0.085 },
    B: { min: 0.060, max: 0.085, floor: 0.055, ceiling: 0.095 },
    C: { min: 0.070, max: 0.100, floor: 0.065, ceiling: 0.115 },
  };
  const r = ranges[riskBand] || ranges['B'];
  const span = r.ceiling - r.floor;
  const pct  = Math.min(100, Math.max(0, ((allInRate - r.floor) / span) * 100));

  const zones = [
    { label: 'Below Market', color: 'bg-blue-200',   from: 0,   to: ((r.min - r.floor) / span) * 100 },
    { label: 'Market Range', color: 'bg-green-300',  from: ((r.min - r.floor) / span) * 100, to: ((r.max - r.floor) / span) * 100 },
    { label: 'Above Market', color: 'bg-orange-200', from: ((r.max - r.floor) / span) * 100, to: 100 },
  ];

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-5">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Pricing Spectrum</h2>
        <span className="text-xs text-gray-500">Risk Band {riskBand} · Market Range {(r.min*100).toFixed(2)}% – {(r.max*100).toFixed(2)}%</span>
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
        {/* Pointer */}
        <div
          className="absolute top-0 h-full flex flex-col items-center"
          style={{ left: `${pct}%`, transform: 'translateX(-50%)' }}
        >
          <div className="w-0.5 h-full bg-dll-navy" />
        </div>
      </div>

      {/* Labels */}
      <div className="flex justify-between text-xs text-gray-400 mt-1">
        <span>{(r.floor * 100).toFixed(2)}% (Floor)</span>
        <span className="font-bold text-dll-navy text-sm">{(allInRate * 100).toFixed(2)}% ← Your Rate</span>
        <span>{(r.ceiling * 100).toFixed(2)}% (Ceiling)</span>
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
