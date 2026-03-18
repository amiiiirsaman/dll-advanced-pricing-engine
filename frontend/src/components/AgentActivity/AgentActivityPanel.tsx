import { useEffect, useState } from 'react';

interface AgentStep {
  id: string;
  agent: string;
  action: string;
  status: 'pending' | 'running' | 'completed' | 'error';
  duration?: number;
}

interface Props {
  isRunning: boolean;
  result: any | null;
}

const PIPELINE_STEPS: Omit<AgentStep, 'status' | 'duration'>[] = [
  { id: 'validate', agent: 'Input Validator', action: 'Validating deal parameters' },
  { id: 'risk', agent: 'Risk Assessment Agent', action: 'Computing risk score & band' },
  { id: 'pricing', agent: 'Pricing Engine', action: 'Calculating rates & margins' },
  { id: 'scenarios', agent: 'Scenario Generator', action: 'Generating parallel scenarios' },
  { id: 'bedrock', agent: 'Bedrock Insight Agent', action: 'Calling Claude Sonnet 4 for AI insights' },
  { id: 'hitl', agent: 'HITL Evaluator', action: 'Evaluating confidence thresholds' },
];

export default function AgentActivityPanel({ isRunning, result }: Props) {
  const [steps, setSteps] = useState<AgentStep[]>([]);
  const [currentStep, setCurrentStep] = useState(-1);
  const [startTime, setStartTime] = useState<number | null>(null);

  useEffect(() => {
    if (isRunning) {
      setStartTime(Date.now());
      setSteps(PIPELINE_STEPS.map(s => ({ ...s, status: 'pending' as const })));
      setCurrentStep(0);
    }
  }, [isRunning]);

  useEffect(() => {
    if (!isRunning || currentStep < 0) return;

    if (currentStep < PIPELINE_STEPS.length) {
      // Mark current step as running
      setSteps(prev => prev.map((s, i) => 
        i === currentStep ? { ...s, status: 'running' as const } : s
      ));

      // Simulate step completion with realistic timings
      const delays = [150, 300, 250, 200, 1200, 100]; // Bedrock call is longest
      const timer = setTimeout(() => {
        setSteps(prev => prev.map((s, i) => 
          i === currentStep ? { ...s, status: 'completed' as const, duration: delays[currentStep] } : s
        ));
        setCurrentStep(c => c + 1);
      }, delays[currentStep]);

      return () => clearTimeout(timer);
    }
  }, [isRunning, currentStep]);

  useEffect(() => {
    if (result && !isRunning) {
      // Mark all steps as completed when we have a result
      setSteps(prev => prev.map(s => ({ ...s, status: 'completed' as const })));
      setCurrentStep(PIPELINE_STEPS.length);
    }
  }, [result, isRunning]);

  const getStatusIcon = (status: AgentStep['status']) => {
    switch (status) {
      case 'completed':
        return (
          <svg className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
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
              step.status === 'running' ? 'bg-blue-50' : ''
            }`}
          >
            <div className="flex-shrink-0">{getStatusIcon(step.status)}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className={`font-medium text-sm ${
                  step.status === 'running' ? 'text-blue-700' : 'text-gray-900'
                }`}>
                  {step.agent}
                </span>
                {step.id === 'bedrock' && (
                  <span className="text-xs bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded font-medium">
                    Sonnet 4
                  </span>
                )}
              </div>
              <p className={`text-xs ${
                step.status === 'running' ? 'text-blue-600' : 'text-gray-500'
              }`}>
                {step.action}
              </p>
            </div>
            {step.duration && (
              <span className="text-xs text-gray-400 flex-shrink-0">
                {step.duration}ms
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
