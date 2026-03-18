import React, { useState } from 'react';

// SVG Icons for pipeline steps
const RiskIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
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

const InsightIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 0 0 1.5-.189m-1.5.189a6.01 6.01 0 0 1-1.5-.189m3.75 7.478a12.06 12.06 0 0 1-4.5 0m3.75 2.383a14.406 14.406 0 0 1-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 1 0-7.517 0c.85.493 1.509 1.333 1.509 2.316V18" />
  </svg>
);

const HITLIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
  </svg>
);

const PIPELINE_STEPS = [
  {
    id: 1,
    name: 'Risk Model',
    shortName: 'Risk',
    Icon: RiskIcon,
    description: 'XGBoost-powered risk assessment',
    details: [
      'Maps credit rating (AAA→B) to risk band (A/B/C)',
      'Calculates Expected Loss Rate (0.3% – 7.5%)',
      'Computes Delinquency Probability (1.5% – 34%)',
      'Derives Cost of Funds by industry segment',
      'Scores Sector Risk, Collateral Quality, Vendor Relationship',
    ],
    output: 'Risk Band + Confidence Score',
  },
  {
    id: 2,
    name: 'Pricing Engine',
    shortName: 'Price',
    Icon: PriceIcon,
    description: 'Margin and rate calculation',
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
    id: 3,
    name: 'Scenario Generator',
    shortName: 'Scenarios',
    Icon: ScenarioIcon,
    description: 'Alternative deal structures',
    details: [
      'Conservative: Lower advance, higher residual',
      'Balanced: Optimized risk/return trade-off',
      'Aggressive: Higher advance, lower residual',
      'Custom: User-defined parameters',
      'Only triggered for Structured deal types',
    ],
    output: '4 Alternative Structures',
  },
  {
    id: 4,
    name: 'Insight Agent',
    shortName: 'Insight',
    Icon: InsightIcon,
    description: 'Bedrock Claude generates narratives',
    details: [
      'Pricing Rationale: Explains rate justification',
      'Risk Summary: Synthesizes risk factors',
      'Negotiation Points: Key talking points for sales',
      'Term Sheet Language: Formal proposal text',
      'Uses full deal context for reasoning',
    ],
    output: 'AI-Generated Narratives',
  },
  {
    id: 5,
    name: 'HITL Agent',
    shortName: 'HITL',
    Icon: HITLIcon,
    description: 'Human-in-the-loop decision',
    details: [
      '≥85% Confidence → NONE (Auto-Approved)',
      '70-85% Confidence → SOFT (Review Suggested)',
      '<70% Confidence → HARD (Approval Required)',
      'Generates defensible flag reasoning',
      'Only invokes Bedrock if flag ≠ NONE',
    ],
    output: 'HITL Flag + Reason',
  },
];

export default function PipelineDiagram() {
  const [activeStep, setActiveStep] = useState<number | null>(null);

  return (
    <section className="py-12">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">Agentic Pipeline</h2>
        <p className="text-gray-500">Five intelligent agents work in sequence to evaluate every deal</p>
      </div>

      {/* Pipeline visualization */}
      <div className="relative bg-white rounded-2xl border border-gray-200 p-8">
        {/* Pipeline steps */}
        <div className="relative flex items-center justify-between gap-2 md:gap-4">
          {PIPELINE_STEPS.map((step, idx) => (
            <React.Fragment key={step.id}>
              {/* Step card */}
              <div
                onClick={() => setActiveStep(activeStep === step.id ? null : step.id)}
                className={`
                  relative flex-1 min-w-0 cursor-pointer transition-all duration-200
                  ${activeStep === step.id ? 'scale-105 z-10' : 'hover:scale-102'}
                `}
              >
                <div
                  className={`
                    relative rounded-xl border-2 p-4 transition-all duration-200
                    ${activeStep === step.id 
                      ? 'border-gray-900 bg-gray-900 shadow-lg' 
                      : 'border-gray-200 bg-white hover:border-gray-400 hover:shadow-md'}
                  `}
                >
                  {/* Step number badge */}
                  <div className={`absolute -top-3 -left-3 w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shadow-md ${activeStep === step.id ? 'bg-white text-gray-900' : 'bg-gray-900 text-white'}`}>
                    {step.id}
                  </div>

                  {/* Icon */}
                  <div className={`flex justify-center mb-2 ${activeStep === step.id ? 'text-white' : 'text-gray-700'}`}>
                    <step.Icon />
                  </div>

                  {/* Name */}
                  <h3 className={`text-xs md:text-sm font-semibold text-center truncate ${activeStep === step.id ? 'text-white' : 'text-gray-900'}`}>
                    <span className="hidden md:inline">{step.name}</span>
                    <span className="md:hidden">{step.shortName}</span>
                  </h3>

                  {/* Click indicator */}
                  <div className={`text-[10px] text-center mt-1 ${activeStep === step.id ? 'text-gray-400' : 'text-gray-400'}`}>click for details</div>
                </div>
              </div>

              {/* Connector arrow */}
              {idx < PIPELINE_STEPS.length - 1 && (
                <div className="flex-shrink-0 hidden sm:flex items-center">
                  <div className="w-8 md:w-12 h-px bg-gray-300" />
                  <svg className="w-3 h-3 text-gray-400 -ml-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Expanded detail panel */}
        {activeStep && (
          <div className="mt-6 animate-slide-up">
            {PIPELINE_STEPS.filter(s => s.id === activeStep).map(step => (
              <div
                key={step.id}
                className="rounded-xl border border-gray-200 bg-gray-50 p-6"
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-14 h-14 rounded-xl bg-gray-900 text-white flex items-center justify-center shadow-md">
                    <step.Icon />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-lg font-semibold text-gray-900 mb-1">{step.name}</h4>
                    <p className="text-sm text-gray-500 mb-3">{step.description}</p>
                    
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <h5 className="text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Process Details</h5>
                        <ul className="space-y-1.5">
                          {step.details.map((detail, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                              <span className="text-gray-400 mt-0.5">→</span>
                              {detail}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="md:text-right">
                        <h5 className="text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Output</h5>
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-900 text-white font-medium shadow-md">
                          {step.output}
                        </div>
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
