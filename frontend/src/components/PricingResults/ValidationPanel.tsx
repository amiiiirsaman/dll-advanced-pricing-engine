import { useState } from 'react';
import { ValidationReport } from '../../services/api';

interface Props { report: ValidationReport; }

export default function ValidationPanel({ report }: Props) {
  const [expanded, setExpanded] = useState(false);

  // Only render for non-VALID outcomes
  if (report.validation_status === 'VALID') return null;

  const isCorrected = report.validation_status === 'CORRECTED';

  const containerClass = isCorrected
    ? 'bg-green-50 border border-green-200'
    : 'bg-yellow-50 border border-yellow-200';

  const headerTextClass = isCorrected ? 'text-green-800' : 'text-yellow-800';
  const badgeClass      = isCorrected
    ? 'bg-green-100 text-green-800 border border-green-300'
    : 'bg-yellow-100 text-yellow-800 border border-yellow-300';
  const iconClass       = isCorrected ? 'text-green-600' : 'text-yellow-600';

  const icon = isCorrected ? '✓' : '⚠';

  return (
    <div className={`rounded-lg p-4 ${containerClass}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <span className={`font-bold text-base ${iconClass}`}>{icon}</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center flex-wrap gap-2">
              <span className={`text-sm font-bold ${headerTextClass}`}>
                Agent 8 Validator
              </span>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${badgeClass}`}>
                {report.validation_status}
              </span>
              <span className="text-xs text-gray-500">
                Harmony Score: <strong>{report.harmony_score}/100</strong>
              </span>
              <span className="text-xs text-gray-400">{report.latency_ms}ms</span>
            </div>
            <p className={`text-xs mt-0.5 ${isCorrected ? 'text-green-700' : 'text-yellow-700'}`}>
              {report.validation_summary}
            </p>
          </div>
        </div>
        {(report.issues_found.length > 0 || report.corrections_applied.length > 0) && (
          <button
            onClick={() => setExpanded(e => !e)}
            className={`flex-shrink-0 text-xs font-semibold px-2 py-1 rounded ${isCorrected ? 'text-green-700 hover:text-green-900' : 'text-yellow-700 hover:text-yellow-900'}`}
          >
            {expanded ? 'Hide detail ▲' : 'Show detail ▼'}
          </button>
        )}
      </div>

      {expanded && (
        <div className="mt-3 space-y-3 border-t border-opacity-30 pt-3 border-gray-300">
          {report.issues_found.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Issues Found</p>
              <ul className="space-y-1">
                {report.issues_found.map((issue, i) => (
                  <li key={i} className="text-xs text-gray-700 flex gap-2">
                    <span className="text-yellow-500 flex-shrink-0">→</span>
                    {issue}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {report.corrections_applied.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Corrections Applied</p>
              <ul className="space-y-1">
                {report.corrections_applied.map((correction, i) => (
                  <li key={i} className="text-xs text-gray-700 flex gap-2">
                    <span className="text-green-600 flex-shrink-0">✓</span>
                    {correction}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
