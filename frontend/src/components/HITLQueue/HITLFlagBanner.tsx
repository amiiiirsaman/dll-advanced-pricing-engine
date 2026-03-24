import React from 'react';

interface Props { flag: string; reason?: string; dealId: string; }

export default function HITLFlagBanner({ flag, reason, dealId }: Props) {
  const isSoft = flag === 'SOFT';
  const bg     = isSoft ? 'bg-yellow-50 border-yellow-300' : 'bg-red-50 border-red-300';
  const text   = isSoft ? 'text-yellow-800' : 'text-red-800';
  const icon   = isSoft ? '⚠️' : '🔴';
  const title  = isSoft ? 'Soft Review Flag — Analyst Approval Recommended' : 'Hard Block — Analyst Approval Required';

  return (
    <div data-testid="hitl-banner" data-flag={flag} className={`rounded-lg border p-4 ${bg}`}>
      <div className="flex items-start gap-3">
        <span className="text-xl">{icon}</span>
        <div className="flex-1">
          <p className={`text-sm font-bold ${text}`}>{title}</p>
          {reason && (
            <p className={`text-sm mt-1 ${text} leading-relaxed`}>{reason}</p>
          )}
          <p className={`text-xs mt-2 ${text} opacity-70`}>
            Deal {dealId} has been added to the HITL Queue for analyst review.
          </p>
        </div>
      </div>
    </div>
  );
}
