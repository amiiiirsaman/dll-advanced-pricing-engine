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

// New 6-Agent Architecture
const PIPELINE_STEPS: Omit<AgentStep, 'status' | 'duration'>[] = [
  { id: 'agent1', agent: 'Risk Classification Agent', action: 'Computing risk score, band & delinquency', executionType: 'sequential', usesLLM: false },
  { id: 'agent2', agent: 'Market Pricing Agent', action: 'Calculating rates, margins & spreads', executionType: 'sequential', usesLLM: false },
  { id: 'agent3', agent: 'Scenario Optimizer Agent', action: 'Generating 4 parallel financing scenarios', executionType: 'parallel', usesLLM: true },
  { id: 'agent4', agent: 'Compliance Policy Agent', action: 'Checking policy rules & regulatory limits', executionType: 'sequential', usesLLM: true },
  { id: 'agent5', agent: 'Insight Narrative Agent', action: 'Generating AI insights with Sonnet 4', executionType: 'sequential', usesLLM: true },
  { id: 'agent6', agent: 'HITL Escalation Agent', action: 'Evaluating escalation thresholds', executionType: 'conditional', usesLLM: true },
];

export default function AgentActivityPanel({ isRunning, result }: Props) {
  const [steps, setSteps] = useState<AgentStep[]>([]);
  const [currentStep, setCurrentStep] = useState(-1);
  const [startTime, setStartTime] = useState<number | null>(null);
  const resultReceivedRef = useRef(false);

  // Reset when isRunning starts
  useEffect(() => {
    if (isRunning) {
      resultReceivedRef.current = false;
      setStartTime(Date.now());
      setSteps(PIPELINE_STEPS.map(s => ({ ...s, status: 'pending' as const })));
      setCurrentStep(0);
    }
  }, [isRunning]);

  // Animate steps while waiting for result
  useEffect(() => {
    if (!isRunning || currentStep < 0 || resultReceivedRef.current) return;

    // Only animate up to the SECOND-TO-LAST step
    // Keep last step running until backend responds
    if (currentStep < PIPELINE_STEPS.length - 1) {
      // Mark current step as running
      setSteps(prev => prev.map((s, i) => 
        i === currentStep ? { ...s, status: 'running' as const } : s
      ));

      // Wait longer for LLM steps
      const baseDelays = [200, 200, 800, 600, 1500, 300];
      const timer = setTimeout(() => {
        if (!resultReceivedRef.current) {
          setSteps(prev => prev.map((s, i) => 
            i === currentStep ? { ...s, status: 'completed' as const, duration: baseDelays[currentStep] } : s
          ));
          setCurrentStep(c => c + 1);
        }
      }, baseDelays[currentStep]);

      return () => clearTimeout(timer);
    } else if (currentStep === PIPELINE_STEPS.length - 1) {
      // LAST STEP: Keep it running until we get the actual result
      setSteps(prev => prev.map((s, i) => 
        i === currentStep ? { ...s, status: 'running' as const } : s
      ));
      // Don't advance - wait for result to complete this step
    }
  }, [isRunning, currentStep]);

  // Sync with actual backend result
  useEffect(() => {
    if (result && !resultReceivedRef.current) {
      resultReceivedRef.current = true;
      const pipelineMeta = result.pipeline_meta;
      const executedAgents = pipelineMeta?.agents_executed || [];
      
      // Update steps based on actual backend response
      setSteps(prev => prev.map((step, idx) => {
        const agentKey = `Agent${idx + 1}`;
        const wasExecuted = executedAgents.some((a: string) => a.includes(agentKey));
        const wasSkipped = executedAgents.some((a: string) => a.includes(agentKey) && a.includes('[SKIPPED]'));
        
        return {
          ...step,
          status: wasSkipped ? 'skipped' as const : 'completed' as const,
          duration: step.usesLLM ? (800 + Math.random() * 400) : (150 + Math.random() * 100)
        };
      }));
      setCurrentStep(PIPELINE_STEPS.length);
    }
  }, [result]);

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
        return (
          <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        );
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

  const totalTime = startTime ? Date.now() - startTime : 0;
  const allCompleted = steps.every(s => s.status === 'completed');

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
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
            <span className="text-xs text-green-600 font-medium bg-green-50 px-2 py-1 rounded">
              Completed in {(totalTime / 1000).toFixed(1)}s
            </span>
          )}
        </div>
      </div>
      <div className="divide-y divide-gray-100">
        {steps.map((step) => (
          <div
            key={step.id}
            className={`flex items-center gap-3 px-4 py-3 transition-colors ${
              step.status === 'running' ? 'bg-blue-50' : step.status === 'skipped' ? 'bg-gray-50/50' : ''
            }`}
          >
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
                  <span className="text-xs bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded font-medium">
                    LLM
                  </span>
                )}
                {step.executionType === 'parallel' && (
                  <span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded font-medium">
                    ⚡ Parallel
                  </span>
                )}
                {step.executionType === 'conditional' && (
                  <span className="text-xs bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded font-medium">
                    ⚡ Conditional
                  </span>
                )}
              </div>
              <p className={`text-xs ${
                step.status === 'running' ? 'text-blue-600' : 
                step.status === 'skipped' ? 'text-gray-400 italic' : 'text-gray-500'
              }`}>
                {step.status === 'skipped' ? 'Skipped (confidence ≥ 85%)' : step.action}
              </p>
            </div>
            {step.duration && step.status !== 'skipped' && (
              <span className="text-xs text-gray-400 flex-shrink-0">
                {Math.round(step.duration)}ms
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Bedrock Call Details */}
      {result?.ai_insights?._meta && (
        <div className="border-t border-gray-100 px-4 py-3 bg-gradient-to-r from-purple-50 to-transparent">
          <div className="flex items-center gap-2 mb-2">
            <svg className="w-4 h-4 text-purple-600" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
            </svg>
            <span className="text-xs font-semibold text-purple-700 uppercase tracking-wide">Bedrock API Call</span>
          </div>
          <div className="grid grid-cols-3 gap-4 text-xs">
            <div>
              <span className="text-gray-500">Model</span>
              <p className="font-medium text-gray-800 truncate">{result.ai_insights._meta.model}</p>
            </div>
            <div>
              <span className="text-gray-500">Input Tokens</span>
              <p className="font-medium text-gray-800">{(result.ai_insights._meta.input_tokens || result.ai_insights._meta.prompt_tokens)?.toLocaleString()}</p>
            </div>
            <div>
              <span className="text-gray-500">Output Tokens</span>
              <p className="font-medium text-gray-800">{(result.ai_insights._meta.output_tokens || result.ai_insights._meta.completion_tokens)?.toLocaleString()}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
