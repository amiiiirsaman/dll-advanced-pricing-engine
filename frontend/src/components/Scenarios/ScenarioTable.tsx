import React from 'react';
import { Scenario } from '../../services/api';

interface Props { scenarios: Scenario[]; dealSize: number; }

export default function ScenarioTable({ scenarios, dealSize }: Props) {
  return (
    <div data-testid="scenario-table" className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="px-5 py-3 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Parallel Financing Scenarios</h2>
          <span className="flex items-center gap-1.5 text-xs text-green-700 bg-green-50 px-2 py-1 rounded-full font-medium">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Validated by LLM
          </span>
        </div>
        <p className="text-xs text-gray-400 mt-0.5">Agent 3 evaluated 4 structures in parallel via <code className="bg-gray-100 px-1 rounded">asyncio.gather()</code></p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              {['Structure', 'Advance Rate', 'Residual', 'ROA', 'NIM', 'Monthly Payment'].map(h => (
                <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {scenarios.map(s => (
              <tr
                key={s.label}
                className={`border-b border-gray-50 ${s.is_recommended ? 'bg-orange-50' : 'hover:bg-gray-50'}`}
              >
                <td className="px-4 py-3 font-semibold text-gray-800">
                  {s.label}
                  {s.is_recommended && (
                    <span className="ml-2 text-xs bg-dll-primary text-white px-1.5 py-0.5 rounded font-medium">AI Pick</span>
                  )}
                </td>
                <td className="px-4 py-3 text-gray-700">{(s.advance_rate * 100).toFixed(0)}%</td>
                <td className="px-4 py-3 text-gray-700">{(s.residual_value * 100).toFixed(0)}%</td>
                <td className="px-4 py-3 font-semibold text-green-700">{s.projected_roa}%</td>
                <td className="px-4 py-3 text-gray-700">{s.projected_nim}%</td>
                <td className="px-4 py-3 font-semibold text-gray-900">${Number(s.monthly_payment).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
