import { ComplianceResult } from '../../services/api';

interface CompliancePanelProps {
  compliance: ComplianceResult;
}

const StatusIcon = ({ status }: { status: 'PASS' | 'WARN' | 'BLOCK' }) => {
  if (status === 'PASS') {
    return (
      <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    );
  }
  if (status === 'WARN') {
    return (
      <svg className="w-6 h-6 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    );
  }
  // BLOCK
  return (
    <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
    </svg>
  );
};

export default function CompliancePanel({ compliance }: CompliancePanelProps) {
  const { policy_status, policy_findings, policy_summary, recommended_adjustments } = compliance;

  const statusStyles = {
    PASS: {
      bg: 'bg-green-50',
      border: 'border-green-200',
      badge: 'bg-green-600 text-white',
      text: 'Compliant',
    },
    WARN: {
      bg: 'bg-yellow-50',
      border: 'border-yellow-200',
      badge: 'bg-yellow-500 text-white',
      text: 'Warning',
    },
    BLOCK: {
      bg: 'bg-red-50',
      border: 'border-red-200',
      badge: 'bg-red-600 text-white',
      text: 'Blocked',
    },
  };

  const style = statusStyles[policy_status] || statusStyles.PASS;

  return (
    <div className={`rounded-xl border ${style.border} ${style.bg} p-5`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-white rounded-lg border border-gray-200">
            <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900">Compliance & Policy Check</h3>
            <p className="text-xs text-gray-500">Agent 4 — Sequential LLM</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <StatusIcon status={policy_status} />
          <span data-testid="compliance-status" data-status={policy_status} className={`px-3 py-1 rounded-full text-sm font-medium ${style.badge}`}>
            {style.text}
          </span>
        </div>
      </div>

      {/* Summary */}
      <p className="text-sm text-gray-700 mb-4">{policy_summary}</p>

      {/* Findings */}
      {policy_findings.length > 0 && (
        <div className="mb-4">
          <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
            Policy Findings
          </h4>
          <ul className="space-y-2">
            {policy_findings.map((finding, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-sm text-gray-700 bg-white rounded-lg px-3 py-2 border border-gray-200"
              >
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center text-xs font-medium">
                  {idx + 1}
                </span>
                <span>{finding}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Recommended Adjustments */}
      {recommended_adjustments.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
            Recommended Adjustments
          </h4>
          <ul className="space-y-1">
            {recommended_adjustments.map((adjustment, idx) => (
              <li key={idx} className="flex items-center gap-2 text-sm text-gray-700">
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
                {adjustment}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
