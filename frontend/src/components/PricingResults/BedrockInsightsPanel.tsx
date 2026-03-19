import React, { useState } from 'react';
import { AIInsights } from '../../services/api';

interface Props { insights: AIInsights; }

export default function BedrockInsightsPanel({ insights }: Props) {
  const [tab, setTab] = useState<'rationale' | 'risk' | 'talking' | 'termsheet'>('rationale');
  const isLoading = insights.pricing_rationale === 'Loading from Bedrock...';

  const tabs = [
    { key: 'rationale', label: 'Pricing Rationale' },
    { key: 'risk',      label: 'Risk Summary' },
    { key: 'talking',   label: 'Talking Points' },
    { key: 'termsheet', label: 'Term Sheet Draft' },
  ] as const;

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-dll-orange animate-pulse" />
          <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Bedrock AI Insights</h2>
        </div>
        <span className="text-xs text-gray-400">Claude Sonnet 4 · Live</span>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-100">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2.5 text-xs font-semibold transition-colors border-b-2 ${
              tab === t.key
                ? 'border-dll-orange text-dll-orange'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="p-5">
        {isLoading ? (
          <div className="flex items-center gap-3 text-sm text-gray-500">
            <div className="w-5 h-5 border-2 border-dll-orange border-t-transparent rounded-full animate-spin" />
            Querying Bedrock Claude Sonnet 4 for Insights...
          </div>
        ) : (
          <>
            {tab === 'rationale' && (
              <p className="text-sm text-gray-700 leading-relaxed">{insights.pricing_rationale}</p>
            )}
            {tab === 'risk' && (
              <p className="text-sm text-gray-700 leading-relaxed">{insights.risk_summary}</p>
            )}
            {tab === 'talking' && (
              <ul className="space-y-2">
                {(Array.isArray(insights.negotiation_talking_pts)
                  ? insights.negotiation_talking_pts
                  : [insights.negotiation_talking_pts]
                ).map((pt, i) => (
                  <li key={i} className="flex gap-2 text-sm text-gray-700">
                    <span className="text-dll-orange font-bold flex-shrink-0">{i + 1}.</span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            )}
            {tab === 'termsheet' && (
              <div className="bg-gray-50 rounded-md p-4 border border-gray-200">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Draft Term Sheet Language</p>
                <p className="text-sm text-gray-700 leading-relaxed font-mono">{insights.term_sheet_language}</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
