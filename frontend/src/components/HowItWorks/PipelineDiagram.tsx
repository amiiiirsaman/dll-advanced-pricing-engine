import React, { useState } from 'react';

// SVG Icons for pipeline steps
const RiskIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
  </svg>
);

const DataIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75m16.5 0c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125" />
  </svg>
);

const PriceIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
  </svg>
);

const ScenarioIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21 3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
  </svg>
);

const ShieldCheckIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
  </svg>
);

const InsightIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 0 0 1.5-.189m-1.5.189a6.01 6.01 0 0 1-1.5-.189m3.75 7.478a12.06 12.06 0 0 1-4.5 0m3.75 2.383a14.406 14.406 0 0 1-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 1 0-7.517 0c.85.493 1.509 1.333 1.509 2.316V18" />
  </svg>
);

const HITLIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
  </svg>
);

const ValidateIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M11.35 3.836c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m8.9-4.414c.376.023.75.05 1.124.08 1.131.094 1.976 1.057 1.976 2.192V16.5A2.25 2.25 0 0 1 18 18.75h-2.25m-7.5-10.5H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V18.75m-7.5-10.5h6.375c.621 0 1.125.504 1.125 1.125v9.375m-8.25-3 1.5 1.5 3-3.75" />
  </svg>
);

type ExecutionType = 'Sequential' | 'Parallel' | 'Conditional';

interface PipelineStep {
  id: number;
  name: string;
  shortName: string;
  Icon: React.FC;
  description: string;
  executionType: ExecutionType;
  usesLLM: boolean;
  condition?: string;
  details: string[];
  output: string;
  color: string;
  gradientFrom: string;
  gradientTo: string;
  bgLight: string;
  borderColor: string;
}

const PIPELINE_STEPS: PipelineStep[] = [
  {
    id: 1,
    name: 'Data Intelligence Agent',
    shortName: 'Data',
    Icon: DataIcon,
    description: 'Sequential LLM (Bedrock)',
    executionType: 'Sequential',
    usesLLM: true,
    color: 'sky',
    gradientFrom: 'from-sky-500',
    gradientTo: 'to-sky-600',
    bgLight: 'bg-sky-50',
    borderColor: 'border-sky-200',
    details: [
      'Validates dealer, customer, equipment data',
      'Checks for missing or inconsistent fields',
      'Enriches sparse data with inferred defaults',
      'Cross-references entity relationships',
      'Computes data quality score (0-100)',
    ],
    output: 'Validation Status + Enrichments',
  },
  {
    id: 2,
    name: 'Risk Intelligence Agent',
    shortName: 'Risk',
    Icon: RiskIcon,
    description: '4 XGBoost Models + SHAP',
    executionType: 'Sequential',
    usesLLM: false,
    color: 'amber',
    gradientFrom: 'from-amber-500',
    gradientTo: 'to-amber-600',
    bgLight: 'bg-amber-50',
    borderColor: 'border-amber-200',
    details: [
      'Payment Behavior: Score 1-100, Grade A-F',
      'Equipment Residual: Depreciation prediction',
      'Dealer Health: Rolling portfolio health',
      'Market Risk: PD/LGD with macro factors',
      'Outputs blended confidence + HITL flag',
    ],
    output: 'Risk Band + 4 ML Scores',
  },
  {
    id: 3,
    name: 'Market Pricing Agent',
    shortName: 'Price',
    Icon: PriceIcon,
    description: 'Rules + Math',
    executionType: 'Sequential',
    usesLLM: false,
    color: 'emerald',
    gradientFrom: 'from-emerald-500',
    gradientTo: 'to-emerald-600',
    bgLight: 'bg-emerald-50',
    borderColor: 'border-emerald-200',
    details: [
      'Buy Rate = Cost of Funds + (Expected Loss × 2)',
      'Base Margin: A=190bps, B=155bps, C=100bps',
      'Tier Modifier: Tier 1 (+15), Tier 2 (0), Tier 3 (-20)',
      'All-in Rate = Buy Rate + Margin (bps)',
      'Projects ROA, NIM, ROI for deal economics',
    ],
    output: 'All-in Rate + Projected Returns',
  },
  {
    id: 4,
    name: 'Scenario Optimizer Agent',
    shortName: 'Scenarios',
    Icon: ScenarioIcon,
    description: 'Parallel LLM (Bedrock)',
    executionType: 'Parallel',
    usesLLM: true,
    condition: 'Structured deals only',
    color: 'amber',
    gradientFrom: 'from-amber-500',
    gradientTo: 'to-orange-500',
    bgLight: 'bg-amber-50',
    borderColor: 'border-amber-200',
    details: [
      'Evaluates 4 financing structures simultaneously',
      'Uses asyncio.gather() for parallel execution',
      'Conservative, Balanced, Aggressive, Custom',
      'Recalculates ROA/NIM for each structure',
      'Marks optimal structure with is_recommended',
    ],
    output: '4 Parallel Evaluations',
  },
  {
    id: 5,
    name: 'Compliance & Policy Agent',
    shortName: 'Compliance',
    Icon: ShieldCheckIcon,
    description: 'Sequential LLM (Bedrock)',
    executionType: 'Sequential',
    usesLLM: true,
    color: 'purple',
    gradientFrom: 'from-purple-500',
    gradientTo: 'to-purple-600',
    bgLight: 'bg-purple-50',
    borderColor: 'border-purple-200',
    details: [
      'Checks advance rate cap (max 90%)',
      'Validates margin floors by risk band',
      'Enforces expected loss limit (max 8%)',
      'Flags sector concentration risks',
      'Returns PASS / WARN / BLOCK status',
    ],
    output: 'Policy Status + Findings',
  },
  {
    id: 6,
    name: 'Insight & Narrative Agent',
    shortName: 'Insight',
    Icon: InsightIcon,
    description: 'Sequential LLM (Bedrock)',
    executionType: 'Sequential',
    usesLLM: true,
    color: 'cyan',
    gradientFrom: 'from-cyan-500',
    gradientTo: 'to-cyan-600',
    bgLight: 'bg-cyan-50',
    borderColor: 'border-cyan-200',
    details: [
      'Pricing Rationale: Explains rate justification',
      'Risk Summary: Synthesizes risk factors',
      'Negotiation Points: 3 dealer-facing talking points',
      'Term Sheet Language: Formal proposal text',
      'Must acknowledge any compliance WARNs',
    ],
    output: 'AI-Generated Narratives',
  },
  {
    id: 7,
    name: 'HITL Escalation Agent',
    shortName: 'HITL',
    Icon: HITLIcon,
    description: 'Conditional LLM (Bedrock)',
    executionType: 'Conditional',
    usesLLM: true,
    condition: 'Only if confidence < 85%',
    color: 'rose',
    gradientFrom: 'from-rose-500',
    gradientTo: 'to-pink-500',
    bgLight: 'bg-rose-50',
    borderColor: 'border-rose-200',
    details: [
      '≥85% Confidence → SKIPPED (Auto-Approved)',
      '70-85% Confidence → SOFT (Senior Analyst)',
      '<70% Confidence → HARD (Risk Committee)',
      'Generates formal analyst escalation brief',
      'Specifies primary risk driver and action',
    ],
    output: 'Escalation Brief + Level',
  },
  {
    id: 8,
    name: 'Validator Agent',
    shortName: 'Validate',
    Icon: ValidateIcon,
    description: 'Sequential LLM (Bedrock)',
    executionType: 'Sequential',
    usesLLM: true,
    color: 'indigo',
    gradientFrom: 'from-indigo-500',
    gradientTo: 'to-violet-500',
    bgLight: 'bg-indigo-50',
    borderColor: 'border-indigo-200',
    details: [
      'Audits all AI text for number accuracy',
      'Checks tone coherence vs risk band & HITL flag',
      'Validates term sheet is NOT offer language for HARD blocks',
      'Auto-corrects misaligned fields before returning result',
      'Assigns harmony score 0-100 for output quality',
    ],
    output: 'Validation Report + Corrected Fields',
  },
];

const ExecutionBadge = ({ type, condition }: { type: ExecutionType; condition?: string }) => {
  const styles = {
    Sequential: 'bg-gradient-to-r from-slate-500 to-slate-600 text-white',
    Parallel: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white',
    Conditional: 'bg-gradient-to-r from-rose-500 to-pink-500 text-white',
  };

  const labels = {
    Sequential: 'Sequential',
    Parallel: 'Parallel',
    Conditional: 'Conditional',
  };

  return (
    <div className="flex flex-col items-center gap-1">
      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shadow-sm ${styles[type]}`}>
        {labels[type]}
      </span>
      {condition && (
        <span className="text-[9px] text-gray-400 text-center">{condition}</span>
      )}
    </div>
  );
};

const LLMBadge = ({ usesLLM }: { usesLLM: boolean }) => (
  <span className={`text-[10px] font-medium px-2 py-0.5 rounded shadow-sm ${usesLLM ? 'bg-gradient-to-r from-purple-500 to-violet-500 text-white' : 'bg-gradient-to-r from-sky-500 to-blue-500 text-white'}`}>
    {usesLLM ? 'Bedrock LLM' : 'XGBoost ML'}
  </span>
);

export default function PipelineDiagram() {
  const [activeStep, setActiveStep] = useState<number | null>(null);

  return (
    <section className="py-12">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">8-Agent Pipeline</h2>
        <p className="text-gray-500">Eight intelligent agents orchestrate every deal evaluation</p>
        <div className="flex justify-center gap-4 mt-4">
          <span className="text-xs text-gray-500 flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-gradient-to-r from-sky-500 to-blue-600" /> 2 ML/Math
          </span>
          <span className="text-xs text-gray-500 flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-gradient-to-r from-purple-500 to-violet-500" /> 6 Bedrock LLM
          </span>
          <span className="text-xs text-gray-500 flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-gradient-to-r from-amber-500 to-orange-500" /> 1 Parallel
          </span>
          <span className="text-xs text-gray-500 flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-gradient-to-r from-rose-500 to-pink-500" /> 1 Conditional
          </span>
        </div>
      </div>

      {/* Pipeline visualization */}
      <div className="relative bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl border border-slate-200 p-8">
        {/* Pipeline steps - 2 rows of 3 for better layout */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {PIPELINE_STEPS.map((step) => (
            <div key={step.id} className="relative flex">
              {/* Step card */}
              <div
                onClick={() => setActiveStep(activeStep === step.id ? null : step.id)}
                className={`
                  cursor-pointer transition-all duration-200 w-full
                  ${activeStep === step.id ? 'scale-105 z-10' : 'hover:scale-102'}
                `}
              >
                <div
                  className={`
                    relative rounded-xl border-2 p-4 transition-all duration-200 h-full flex flex-col
                    ${activeStep === step.id 
                      ? `${step.borderColor} ${step.bgLight} shadow-lg` 
                      : `border-gray-200 bg-white hover:${step.borderColor} hover:shadow-md`}
                  `}
                >
                  {/* Step number badge */}
                  <div className={`absolute -top-3 -left-3 w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shadow-md bg-gradient-to-br ${step.gradientFrom} ${step.gradientTo} text-white`}>
                    {step.id}
                  </div>

                  {/* Icon */}
                  <div className={`flex justify-center mb-2 ${activeStep === step.id ? `text-${step.color}-600` : 'text-gray-700'}`}>
                    <step.Icon />
                  </div>

                  {/* Name */}
                  <h3 className={`text-xs md:text-sm font-semibold text-center truncate mb-2 ${activeStep === step.id ? `text-${step.color}-700` : 'text-gray-900'}`}>
                    <span className="hidden md:inline">{step.name}</span>
                    <span className="md:hidden">{step.shortName}</span>
                  </h3>

                  {/* Execution Badge */}
                  <div className="flex justify-center mt-auto pt-2">
                    <ExecutionBadge type={step.executionType} condition={step.condition} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Expanded detail panel */}
        {activeStep && (
          <div className="mt-6 animate-slide-up">
            {PIPELINE_STEPS.filter(s => s.id === activeStep).map(step => (
              <div
                key={step.id}
                className={`rounded-xl border ${step.borderColor} ${step.bgLight} p-6`}
              >
                <div className="flex items-start gap-4">
                  <div className={`flex-shrink-0 w-14 h-14 rounded-xl bg-gradient-to-br ${step.gradientFrom} ${step.gradientTo} text-white flex items-center justify-center shadow-md`}>
                    <step.Icon />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <h4 className="text-lg font-semibold text-gray-900">{step.name}</h4>
                      <LLMBadge usesLLM={step.usesLLM} />
                      <ExecutionBadge type={step.executionType} />
                    </div>
                    <p className="text-sm text-gray-500 mb-3">{step.description}</p>
                    
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <h5 className="text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Process Details</h5>
                        <ul className="space-y-1.5">
                          {step.details.map((detail, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                              <span className={`text-${step.color}-500 mt-0.5`}>→</span>
                              {detail}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="md:text-right">
                        <h5 className="text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Output</h5>
                        <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r ${step.gradientFrom} ${step.gradientTo} text-white font-medium shadow-md`}>
                          {step.output}
                        </div>
                        {step.condition && (
                          <p className="text-xs text-gray-500 mt-2 italic">{step.condition}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
