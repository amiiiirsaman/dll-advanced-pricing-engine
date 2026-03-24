import { useEffect, useState, useRef } from 'react';

interface AgentStep {
  id: string;
  agent: string;
  action: string;
  status: 'pending' | 'running' | 'completed' | 'skipped' | 'error';
  duration?: number;
  executionType: 'sequential' | 'parallel' | 'conditional';
  usesLLM?: boolean;
}

interface Props {
  isRunning: boolean;
  result: any | null;
}

// 8-Agent Architecture
const PIPELINE_STEPS: Omit<AgentStep, 'status' | 'duration'>[] = [
  { id: 'agent1', agent: 'Data Intelligence Agent',   action: 'Validating, cleansing & enriching deal data',          executionType: 'sequential',  usesLLM: true  },
  { id: 'agent2', agent: 'Risk Classification Agent', action: 'Computing risk score, band & delinquency',              executionType: 'sequential',  usesLLM: false },
  { id: 'agent3', agent: 'Market Pricing Agent',      action: 'Calculating rates, margins & spreads',                  executionType: 'sequential',  usesLLM: false },
  { id: 'agent4', agent: 'Scenario Optimizer Agent',  action: 'Generating 4 parallel financing scenarios',             executionType: 'parallel',    usesLLM: true  },
  { id: 'agent5', agent: 'Compliance Policy Agent',   action: 'Checking policy rules & regulatory limits',             executionType: 'sequential',  usesLLM: true  },
  { id: 'agent6', agent: 'Insight Narrative Agent',   action: 'Generating AI insights with Sonnet 4',                  executionType: 'sequential',  usesLLM: true  },
  { id: 'agent7', agent: 'HITL Escalation Agent',     action: 'Evaluating escalation thresholds',                      executionType: 'conditional', usesLLM: true  },
  { id: 'agent8', agent: 'Validator Agent',           action: 'Verifying output harmony & auto-correcting conflicts',  executionType: 'sequential',  usesLLM: true  },
];

// Time (ms) each agent spends in the "running" state during the animated preview.
// Agent 8 is excluded — it stays running until the real backend result arrives.
const STEP_DELAYS = [2200, 700, 500, 2800, 1800, 2200, 700];

export default function AgentActivityPanel({ isRunning, result }: Props) {
  const [steps, setSteps]             = useState<AgentStep[]>([]);
  const [currentStep, setCurrentStep] = useState(-1);
  const [startTime, setStartTime]     = useState<number | null>(null);
  const [progressMap, setProgressMap] = useState<Record<string, number>>({});
  const resultReceivedRef             = useRef(false);

  // ── Reset on new run ───────────────────────────────────────────────────────
  useEffect(() => {
    if (isRunning) {
      resultReceivedRef.current = false;
      setStartTime(Date.now());
      setProgressMap({});
      setSteps(PIPELINE_STEPS.map(s => ({ ...s, status: 'pending' as const })));
      setCurrentStep(0);
    }
  }, [isRunning]);

  // ── Animate steps during backend processing ────────────────────────────────
  useEffect(() => {
    if (!isRunning || currentStep < 0 || resultReceivedRef.current) return;

    const stepId = PIPELINE_STEPS[currentStep]?.id;

    if (currentStep < PIPELINE_STEPS.length - 1) {
      const delay = STEP_DELAYS[currentStep] ?? 800;

      // Mark running, reset progress to 0
      setSteps(prev => prev.map((s, i) => i === currentStep ? { ...s, status: 'running' as const } : s));
      setProgressMap(prev => ({ ...prev, [stepId]: 0 }));

      // Two rAF passes so 0% renders before CSS transition fires toward 100%
      const rafId = requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setProgressMap(prev => ({ ...prev, [stepId]: 100 }));
        });
      });

      // Complete and advance after delay
      const completeTimer = setTimeout(() => {
        if (!resultReceivedRef.current) {
          setSteps(prev => prev.map((s, i) =>
            i === currentStep ? { ...s, status: 'completed' as const, duration: delay } : s
          ));
          setCurrentStep(c => c + 1);
        }
      }, delay);

      return () => { cancelAnimationFrame(rafId); clearTimeout(completeTimer); };

    } else {
      // Agent 8: keep spinning until result arrives; partially fill bar to show activity
      setSteps(prev => prev.map((s, i) => i === currentStep ? { ...s, status: 'running' as const } : s));
      setProgressMap(prev => ({ ...prev, [stepId]: 0 }));
      const rafId = requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setProgressMap(prev => ({ ...prev, [stepId]: 65 }));
        });
      });
      return () => cancelAnimationFrame(rafId);
    }
  }, [isRunning, currentStep]);

  // ── Sync with actual backend result ───────────────────────────────────────
  useEffect(() => {
    if (result && !resultReceivedRef.current) {
      resultReceivedRef.current = true;
      const executedAgents = result.pipeline_meta?.agents_executed || [];

      // Snap progress bars to their final state
      const finalProgress: Record<string, number> = {};
      PIPELINE_STEPS.forEach((step, idx) => {
        const wasSkipped = executedAgents.some(
          (a: string) => a.includes(`Agent${idx + 1}`) && a.includes('[SKIPPED]')
        );
        finalProgress[step.id] = wasSkipped ? 0 : 100;
      });
      setProgressMap(finalProgress);

      setSteps(prev => prev.map((step, idx) => {
        const wasSkipped = executedAgents.some(
          (a: string) => a.includes(`Agent${idx + 1}`) && a.includes('[SKIPPED]')
        );
        return {
          ...step,
          status:   wasSkipped ? 'skipped' as const : 'completed' as const,
          duration: step.usesLLM ? (800 + Math.random() * 400) : (150 + Math.random() * 100),
        };
      }));
      setCurrentStep(PIPELINE_STEPS.length);
    }
  }, [result]);

  // ── Status icon ────────────────────────────────────────────────────────────
  const getStatusIcon = (status: AgentStep['status']) => {
    switch (status) {
      case 'completed':
        return (
          <svg className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        );
      case 'skipped':
        return (
          <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
          </svg>
        );
      case 'running':
        return <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />;
      case 'error':
        return (
          <svg className="w-4 h-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        );
      default:
        return <div className="w-4 h-4 rounded-full border-2 border-gray-300" />;
    }
  };

  // ── Empty state ────────────────────────────────────────────────────────────
  if (steps.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="px-4 py-3 border-b border-gray-100 bg-gray-50 rounded-t-lg">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
            </svg>
            <h3 className="text-sm font-semibold text-gray-800">Agent Pipeline</h3>
          </div>
        </div>
        <div className="p-4">
          <p className="text-sm text-gray-500 text-center py-6">
            Configure deal parameters and click <strong>Run Pricing Engine</strong> to start the AI pipeline
          </p>
        </div>
      </div>
    );
  }

  const totalTime    = startTime ? Date.now() - startTime : 0;
  const allCompleted = steps.every(s => s.status === 'completed' || s.status === 'skipped');

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
      {/* Panel header */}
      <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2">
            {isRunning ? (
              <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            ) : allCompleted ? (
              <div className="w-2 h-2 rounded-full bg-green-500" />
            ) : (
              <div className="w-2 h-2 rounded-full bg-gray-400" />
            )}
            <h3 className="text-sm font-semibold text-gray-800">Agent Pipeline</h3>
          </div>
          {allCompleted && (
            <span data-testid="pipeline-complete" className="text-xs text-green-600 font-medium bg-green-50 px-2 py-1 rounded">
              Completed in {(totalTime / 1000).toFixed(1)}s
            </span>
          )}
        </div>
      </div>

      {/* Step list */}
      <div className="divide-y divide-gray-100">
        {steps.map((step, stepIdx) => {
          const pct      = progressMap[step.id] ?? 0;
          const delay    = stepIdx < STEP_DELAYS.length ? STEP_DELAYS[stepIdx] : 8000;
          const showBar  = step.status !== 'pending' && step.status !== 'error';
          const barColor =
            step.status === 'completed' ? 'bg-green-500' :
            step.status === 'skipped'   ? 'bg-gray-300'  : 'bg-blue-500';

          return (
            <div
              key={step.id}
              className={`px-4 py-3 transition-colors ${
                step.status === 'running'  ? 'bg-blue-50'    :
                step.status === 'skipped'  ? 'bg-gray-50/50' : ''
              }`}
            >
              {/* Top row: icon + name + badges + duration */}
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0">{getStatusIcon(step.status)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`font-medium text-sm ${
                      step.status === 'running' ? 'text-blue-700' :
                      step.status === 'skipped' ? 'text-gray-400' : 'text-gray-900'
                    }`}>
                      {step.agent}
                    </span>
                    {step.usesLLM && (
                      <span className="text-xs bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded font-medium">LLM</span>
                    )}
                    {step.executionType === 'parallel' && (
                      <span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded font-medium">Parallel</span>
                    )}
                    {step.executionType === 'conditional' && (
                      <span className="text-xs bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded font-medium">Conditional</span>
                    )}
                  </div>
                  <p className={`text-xs ${
                    step.status === 'running' ? 'text-blue-600' :
                    step.status === 'skipped' ? 'text-gray-400 italic' : 'text-gray-500'
                  }`}>
                    {step.status === 'skipped' ? 'Skipped (confidence \u2265 85%)' : step.action}
                  </p>
                </div>
                {step.duration && step.status === 'completed' && (
                  <span className="text-xs text-gray-400 flex-shrink-0">{Math.round(step.duration)}ms</span>
                )}
              </div>

              {/* Progress bar */}
              {showBar && (
                <div className="mt-2 ml-7 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${barColor}`}
                    style={{
                      width: `${step.status === 'completed' ? 100 : pct}%`,
                      transition: step.status === 'completed'
                        ? 'width 0.25s ease-out'
                        : `width ${delay}ms ease-out`,
                    }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
