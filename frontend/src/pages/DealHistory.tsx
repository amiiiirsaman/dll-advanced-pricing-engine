import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import ConfidenceBadge from '../components/shared/ConfidenceBadge';

export default function DealHistory() {
  const [deals, setDeals] = useState<any[]>([]);

  useEffect(() => {
    // Load hero scenarios as deal history for demo
    const labels = [
      'S01_AGRI_FLOW_GREEN','S02_HEALTH_STRUCT_GREEN','S03_TRANSPORT_FLOW_GREEN',
      'S04_AGRI_STRUCT_GREEN','S05_HEALTH_FLOW_GREEN','S06_ENERGY_STRUCT_GREEN',
      'S07_TECH_FLOW_GREEN','S08_CONST_FLOW_YELLOW','S09_TECH_STRUCT_YELLOW','S10_OFFICE_FLOW_RED',
    ];
    Promise.all(labels.map(l => api.getDemoScenario(l).catch(() => null)))
      .then(results => setDeals(results.filter(Boolean)));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Deal History</h1>
        <p className="text-sm text-gray-500 mt-0.5">All 10 demo scenarios with pricing outcomes</p>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              {['Deal ID','Type','Size','Term','All-in Rate','Margin','ROA','Confidence','Status'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {deals.map(d => (
              <tr key={d.deal_id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-mono text-xs text-gray-700">{d.deal_id}</td>
                <td className="px-4 py-3 text-gray-700">{d.deal_type}</td>
                <td className="px-4 py-3 font-semibold text-gray-900">${Number(d.deal_size).toLocaleString()}</td>
                <td className="px-4 py-3 text-gray-600">{d.term_months} mo</td>
                <td className="px-4 py-3 font-semibold text-gray-900">{(d.all_in_rate * 100).toFixed(2)}%</td>
                <td className="px-4 py-3 text-gray-700">{d.margin_bps} bps</td>
                <td className="px-4 py-3 font-semibold text-green-700">{d.projected_roa}%</td>
                <td className="px-4 py-3">
                  <ConfidenceBadge score={d.confidence_score} flag={d.hitl_flag} size="sm" />
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded ${
                    d.deal_status === 'AUTO_APPROVED'
                      ? 'bg-green-100 text-green-700'
                      : d.deal_status === 'PENDING_REVIEW'
                      ? 'bg-yellow-100 text-yellow-700'
                      : 'bg-red-100 text-red-700'
                  }`}>
                    {d.deal_status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
