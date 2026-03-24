
import { useState } from 'react';
import TechStackGrid from '../components/HowItWorks/TechStackGrid';
import PipelineDiagram from '../components/HowItWorks/PipelineDiagram';
import MLEnginesSection from '../components/HowItWorks/MLEnginesSection';
import RiskTierVisualization from '../components/HowItWorks/RiskTierVisualization';
import ConfidenceScoreBreakdown from '../components/HowItWorks/ConfidenceScoreBreakdown';
import DatabaseSchema from '../components/HowItWorks/DatabaseSchema';

// Source type badges for data provenance with algorithm/framework details
const SourceBadge = ({ type, detail }: { type: 'db' | 'ml' | 'agent' | 'genai' | 'math' | 'input'; detail?: string }) => {
  const styles = {
    db: 'bg-blue-100 text-blue-700 border-blue-300',
    ml: 'bg-emerald-100 text-emerald-700 border-emerald-300',
    agent: 'bg-purple-100 text-purple-700 border-purple-300',
    genai: 'bg-violet-100 text-violet-700 border-violet-300',
    math: 'bg-gray-100 text-gray-700 border-gray-300',
    input: 'bg-cyan-100 text-cyan-700 border-cyan-300',
  };
  const labels = {
    db: 'PostgreSQL',
    ml: 'ML',
    agent: 'Agent',
    genai: 'Bedrock',
    math: 'Calc',
    input: 'Request',
  };
  return (
    <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border ${styles[type]} inline-flex items-center gap-1`}>
      {labels[type]}
      {detail && <span className="opacity-80">· {detail}</span>}
    </span>
  );
};

// GenAI explanation indicator
const ExplanationBadge = () => (
  <span className="px-1.5 py-0.5 rounded text-[9px] font-medium bg-gradient-to-r from-violet-500 to-purple-500 text-white shadow-sm" title="AI-generated explanation available">
    Explainable
  </span>
);

// Example step component with optional AI explanation
const ExampleStep = ({ 
  label, 
  field, 
  value, 
  source,
  detail,
  hasExplanation
}: { 
  label: string; 
  field: string; 
  value: string; 
  source: 'db' | 'ml' | 'agent' | 'genai' | 'math' | 'input';
  detail?: string;
  hasExplanation?: boolean;
}) => (
  <div className="flex items-center justify-between py-1.5 border-b border-gray-100 last:border-0 flex-nowrap gap-3">
    <div className="flex items-center gap-1.5 flex-shrink-0">
      <span className="text-gray-500 text-xs whitespace-nowrap">{label}</span>
      <code className="text-[10px] font-mono text-gray-600 bg-gray-50 px-1 rounded">{field}</code>
    </div>
    <div className="flex items-center gap-1.5 flex-shrink-0">
      {hasExplanation && <ExplanationBadge />}
      <span className="text-sm font-semibold text-gray-900 whitespace-nowrap">{value}</span>
      <SourceBadge type={source} detail={detail} />
    </div>
  </div>
);

export default function HowItWorks() {
  const [showFlowExample, setShowFlowExample] = useState(false);
  const [showStructuredExample, setShowStructuredExample] = useState(false);

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white">
        {/* Animated gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-dll-primary/10 via-transparent to-dll-primary-light/10" />
        {/* Grid pattern overlay */}
        <div 
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '40px 40px',
          }}
        />

        <div className="relative px-8 py-16 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-dll-primary/20 border border-dll-primary/30 text-sm font-medium mb-6">
            <span className="w-2 h-2 rounded-full bg-dll-primary animate-pulse" />
            Powered by AWS Bedrock + Claude Sonnet 4
          </div>

          {/* Title */}
          <h1 className="text-4xl md:text-5xl font-semibold mb-4 tracking-tight">
            How It Works
          </h1>

          {/* Subtitle */}
          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-8">
            An intelligent, agentic architecture for vendor finance pricing — 
            combining ML risk models with LLM reasoning for defensible, 
            transparent decisions.
          </p>

          {/* Quick stats - Updated for 8 agents + 4 ML models */}
          <div className="flex flex-wrap justify-center gap-4 text-sm">
            <div className="px-4 py-3 rounded-lg bg-gradient-to-br from-blue-500/20 to-blue-600/10 border border-blue-400/20">
              <div className="font-semibold text-blue-300">8-Agent Pipeline</div>
              <div className="text-blue-400/70 text-xs">Agentic orchestration</div>
            </div>
            <div className="px-4 py-3 rounded-lg bg-gradient-to-br from-purple-500/20 to-purple-600/10 border border-purple-400/20">
              <div className="font-semibold text-purple-300">6 Bedrock LLM Agents</div>
              <div className="text-purple-400/70 text-xs">Claude Sonnet 4</div>
            </div>
            <div className="px-4 py-3 rounded-lg bg-gradient-to-br from-amber-500/20 to-amber-600/10 border border-amber-400/20">
              <div className="font-semibold text-amber-300">4 ML Models</div>
              <div className="text-amber-400/70 text-xs">XGBoost + SHAP</div>
            </div>
            <div className="px-4 py-3 rounded-lg bg-gradient-to-br from-green-500/20 to-green-600/10 border border-green-400/20">
              <div className="font-semibold text-green-300">9 Tables</div>
              <div className="text-green-400/70 text-xs">PostgreSQL schema</div>
            </div>
            <div className="px-4 py-3 rounded-lg bg-gradient-to-br from-sky-500/20 to-sky-600/10 border border-sky-400/20">
              <div className="font-semibold text-sky-300">~30–55s</div>
              <div className="text-sky-400/70 text-xs">Bedrock LLM pipeline</div>
            </div>
          </div>
        </div>
      </section>

      {/* Navigation anchors */}
      <nav className="sticky top-14 z-40 bg-white/95 backdrop-blur-sm border-b border-gray-200 rounded-lg shadow-sm -mx-2 px-2">
        <div className="flex overflow-x-auto gap-1 py-2">
          {[
            { id: 'process', label: 'Business Flow', color: 'hover:bg-blue-50' },
            { id: 'tech', label: 'Tech Stack', color: 'hover:bg-purple-50' },
            { id: 'ml-classification', label: 'ML Engines', color: 'hover:bg-sky-50' },
            { id: 'pipeline', label: 'Pipeline', color: 'hover:bg-green-50' },
            { id: 'risk', label: 'Risk Tiers', color: 'hover:bg-yellow-50' },
            { id: 'confidence', label: 'Confidence', color: 'hover:bg-cyan-50' },
            { id: 'database', label: 'Database', color: 'hover:bg-red-50' },
          ].map(({ id, label, color }) => (
            <a
              key={id}
              href={`#${id}`}
              className={`flex-shrink-0 px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 ${color} rounded-lg transition-colors`}
            >
              {label}
            </a>
          ))}
        </div>
      </nav>

      {/* NEW: Business Process Flow Section */}
      <section id="process" className="py-8">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Business Process Flow</h2>
          <p className="text-gray-500">How deals move through the system — from submission to decision</p>
        </div>

        {/* Flow vs Structured Deal Comparison */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Flow Deals */}
          <div className="rounded-2xl border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-white p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-blue-500 text-white flex items-center justify-center">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-bold text-blue-900">Flow Deals</h3>
                <p className="text-sm text-blue-600">&lt; $1M · Standard Pricing</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Business Perspective */}
              <div>
                <h4 className="text-xs font-bold text-blue-800 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <span className="w-6 h-6 rounded bg-blue-100 flex items-center justify-center text-blue-600">B</span>
                  Business View
                </h4>
                <ol className="space-y-2 text-sm">
                  <li className="flex gap-2"><span className="text-blue-500 font-bold">1.</span><span className="text-gray-700">Dealer submits equipment deal</span></li>
                  <li className="flex gap-2"><span className="text-blue-500 font-bold">2.</span><span className="text-gray-700">Customer credit check runs</span></li>
                  <li className="flex gap-2"><span className="text-blue-500 font-bold">3.</span><span className="text-gray-700">Risk band assigned (A/B/C)</span></li>
                  <li className="flex gap-2"><span className="text-blue-500 font-bold">4.</span><span className="text-gray-700">Rate calculated with margins</span></li>
                  <li className="flex gap-2"><span className="text-blue-500 font-bold">5.</span><span className="text-gray-700">Compliance rules checked</span></li>
                  <li className="flex gap-2"><span className="text-green-500 font-bold">✓</span><span className="text-gray-700 font-medium">Auto-approved if ≥85% conf</span></li>
                </ol>
              </div>

              {/* Tech Perspective */}
              <div>
                <h4 className="text-xs font-bold text-blue-800 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <span className="w-6 h-6 rounded bg-blue-100 flex items-center justify-center text-blue-600">T</span>
                  Tech View (8 Agents)
                </h4>
                <ol className="space-y-1.5 text-sm">
                  <li className="flex gap-2 items-center"><span className="w-5 h-5 rounded-full bg-blue-500 text-white text-[10px] font-bold flex items-center justify-center">1</span><span className="text-gray-700 text-xs">Data Intelligence</span><span className="text-[10px] text-blue-400 font-mono">LLM</span></li>
                  <li className="flex gap-2 items-center"><span className="w-5 h-5 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center">2</span><span className="text-gray-700 text-xs">Risk Intelligence</span><span className="text-[10px] text-amber-400 font-mono">4ML</span></li>
                  <li className="flex gap-2 items-center"><span className="w-5 h-5 rounded-full bg-emerald-500 text-white text-[10px] font-bold flex items-center justify-center">3</span><span className="text-gray-700 text-xs">Market Pricing</span><span className="text-[10px] text-emerald-400 font-mono">Math</span></li>
                  <li className="flex gap-2 items-center"><span className="w-5 h-5 rounded-full bg-gray-300 text-gray-500 text-[10px] font-bold flex items-center justify-center">4</span><span className="text-gray-400 text-xs line-through">Scenario Optimizer</span><span className="text-[10px] text-gray-400 font-mono">SKIP</span></li>
                  <li className="flex gap-2 items-center"><span className="w-5 h-5 rounded-full bg-purple-500 text-white text-[10px] font-bold flex items-center justify-center">5</span><span className="text-gray-700 text-xs">Compliance & Policy</span><span className="text-[10px] text-purple-400 font-mono">LLM</span></li>
                  <li className="flex gap-2 items-center"><span className="w-5 h-5 rounded-full bg-pink-500 text-white text-[10px] font-bold flex items-center justify-center">6</span><span className="text-gray-700 text-xs">Insight & Narrative</span><span className="text-[10px] text-pink-400 font-mono">LLM</span></li>
                  <li className="flex gap-2 items-center"><span className="w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">7</span><span className="text-gray-700 text-xs">HITL Escalation</span><span className="text-[10px] text-rose-400 font-mono">if &lt;85%</span></li>
                  <li className="flex gap-2 items-center"><span className="w-5 h-5 rounded-full bg-indigo-500 text-white text-[10px] font-bold flex items-center justify-center">8</span><span className="text-gray-700 text-xs">Validator</span><span className="text-[10px] text-indigo-400 font-mono">LLM</span></li>
                </ol>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-blue-200">
              <div className="flex items-center justify-between text-xs">
                <span className="text-blue-600">Typical latency</span>
                <span className="font-mono font-bold text-blue-800">~15–30s</span>
              </div>
              <p className="text-[10px] text-blue-400 mt-0.5">5 Bedrock LLM calls · Agent 4 skipped</p>
            </div>

            {/* See Example Button */}
            <button
              onClick={() => setShowFlowExample(!showFlowExample)}
              className="mt-4 w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm font-semibold hover:from-blue-600 hover:to-blue-700 transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              {showFlowExample ? 'Hide Example' : 'See Example Deal'}
            </button>

            {/* Flow Deal Example Walkthrough */}
            {showFlowExample && (
              <div className="mt-4 p-4 rounded-xl bg-white border-2 border-blue-200 shadow-inner animate-slide-up">
                <div className="flex items-center gap-2 mb-3">
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                  <span className="text-xs font-bold text-blue-800 uppercase tracking-wider">Live Example: Flow Deal Processing</span>
                </div>
                
                {/* Input Data */}
                <div className="mb-4">
                  <h5 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">📥 Input Data</h5>
                  <div className="bg-gray-50 rounded-lg p-3 space-y-0">
                    <ExampleStep label="Customer" field="deal.customer_id" value="CUS-2847" source="db" />
                    <ExampleStep label="Company" field="customer.name" value="Midwest Trucking LLC" source="db" />
                    <ExampleStep label="Equipment" field="deal.equipment_value" value="$450,000" source="input" />
                    <ExampleStep label="Term" field="deal.term_months" value="36 months" source="input" />
                  </div>
                </div>

                {/* Agent 1: Data Intelligence */}
                <div className="mb-4">
                  <h5 className="text-[10px] font-bold text-blue-600 uppercase tracking-wider mb-2 flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full bg-blue-500 text-white text-[8px] font-bold flex items-center justify-center">1</span>
                    Data Intelligence Agent
                    <span className="text-blue-400 font-mono">LLM</span>
                  </h5>
                  <div className="bg-blue-50 rounded-lg p-3 space-y-0">
                    <ExampleStep label="Dealer Lookup" field="dealer.name" value="Regional Equipment" source="db" />
                    <ExampleStep label="Customer Data" field="customer.profile" value="Midwest Trucking LLC" source="db" />
                    <ExampleStep label="Equipment Info" field="equipment.class" value="Heavy Transport" source="db" />
                    <ExampleStep label="Context Summary" field="ai_context" value="Entity profiles enriched" source="genai" detail="Claude Sonnet 4" hasExplanation />
                  </div>
                </div>

                {/* Agent 2: Risk Intelligence (4 ML Models) */}
                <div className="mb-4">
                  <h5 className="text-[10px] font-bold text-amber-600 uppercase tracking-wider mb-2 flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full bg-amber-500 text-white text-[8px] font-bold flex items-center justify-center">2</span>
                    Risk Intelligence Agent
                    <span className="text-amber-400 font-mono">4 ML</span>
                  </h5>
                  <div className="bg-amber-50 rounded-lg p-3 space-y-0">
                    <ExampleStep label="Behavior Score" field="ml.behavior_score" value="82 (A)" source="ml" detail="Payment Behavior" hasExplanation />
                    <ExampleStep label="Residual Pred" field="ml.residual_value" value="58%" source="ml" detail="Equipment Residual" hasExplanation />
                    <ExampleStep label="Dealer Health" field="ml.dealer_health" value="78 (B+)" source="ml" detail="Dealer Health" hasExplanation />
                    <ExampleStep label="Expected Loss" field="ml.expected_loss" value="2.8%" source="ml" detail="Market-Adjusted" hasExplanation />
                    <ExampleStep label="Risk Band" field="risk_band" value="B" source="agent" detail="Blended" hasExplanation />
                  </div>
                </div>

                {/* Agent 3: Market Pricing */}
                <div className="mb-4">
                  <h5 className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider mb-2 flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full bg-emerald-500 text-white text-[8px] font-bold flex items-center justify-center">3</span>
                    Market Pricing Agent
                    <span className="text-emerald-400 font-mono">Math</span>
                  </h5>
                  <div className="bg-emerald-50 rounded-lg p-3 space-y-0">
                    <ExampleStep label="Base Rate" field="rate_cards.base_rate" value="5.25%" source="db" />
                    <ExampleStep label="Risk Spread" field="band_B_spread" value="+0.50%" source="db" />
                    <ExampleStep label="Market Adj" field="market_adjustment" value="+0.25%" source="math" detail="Rules" hasExplanation />
                    <ExampleStep label="Final Rate" field="final_rate" value="6.00%" source="math" hasExplanation />
                  </div>
                </div>

                {/* Agent 4: Scenario Optimizer - SKIPPED */}
                <div className="mb-4 opacity-50">
                  <h5 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full bg-gray-300 text-gray-500 text-[8px] font-bold flex items-center justify-center">4</span>
                    <span className="line-through">Scenario Optimizer Agent</span>
                    <span className="text-gray-400 font-mono">SKIPPED</span>
                  </h5>
                  <div className="bg-gray-50 rounded-lg p-2 text-xs text-gray-400 italic">
                    Flow deals (&lt;$1M) skip multi-scenario generation
                  </div>
                </div>

                {/* Agent 5: Compliance */}
                <div className="mb-4">
                  <h5 className="text-[10px] font-bold text-purple-600 uppercase tracking-wider mb-2 flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full bg-purple-500 text-white text-[8px] font-bold flex items-center justify-center">5</span>
                    Compliance & Policy Agent
                    <span className="text-purple-400 font-mono">LLM</span>
                  </h5>
                  <div className="bg-purple-50 rounded-lg p-3 space-y-0">
                    <ExampleStep label="Usury Check" field="compliance.usury" value="✓ PASS" source="agent" detail="Rule Engine" hasExplanation />
                    <ExampleStep label="Margin Floor" field="compliance.margin_floor" value="✓ PASS" source="agent" detail="Rule Engine" hasExplanation />
                    <ExampleStep label="Deal Limits" field="compliance.limits" value="✓ PASS" source="agent" detail="Rule Engine" />
                  </div>
                </div>

                {/* Agent 6: Insight & Narrative */}
                <div className="mb-4">
                  <h5 className="text-[10px] font-bold text-pink-600 uppercase tracking-wider mb-2 flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full bg-pink-500 text-white text-[8px] font-bold flex items-center justify-center">6</span>
                    Insight & Narrative Agent
                    <span className="text-pink-400 font-mono">LLM</span>
                  </h5>
                  <div className="bg-pink-50 rounded-lg p-3 space-y-0">
                    <ExampleStep label="AI Narrative" field="insights.summary" value={'"Standard B-tier deal..."'} source="genai" detail="Claude Sonnet 4" />
                    <ExampleStep label="Confidence" field="confidence_score" value="87%" source="math" hasExplanation />
                  </div>
                </div>

                {/* Agent 7: HITL Escalation */}
                <div>
                  <h5 className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider mb-2 flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full bg-emerald-500 text-white text-[8px] font-bold flex items-center justify-center">7</span>
                    HITL Escalation Agent
                    <span className="text-emerald-400 font-mono">≥85%</span>
                  </h5>
                  <div className="bg-emerald-50 rounded-lg p-3 space-y-0">
                    <ExampleStep label="HITL Flag" field="hitl_flag" value="NONE" source="agent" detail="Confidence ≥ 85%" />
                    <ExampleStep label="Decision" field="final_decision" value="✓ AUTO-APPROVED" source="agent" detail="No review needed" hasExplanation />
                  </div>
                </div>

                {/* Agent 8: Validator */}
                <div className="mt-4">
                  <h5 className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider mb-2 flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full bg-indigo-500 text-white text-[8px] font-bold flex items-center justify-center">8</span>
                    Validator Agent
                    <span className="text-indigo-400 font-mono">LLM</span>
                  </h5>
                  <div className="bg-indigo-50 rounded-lg p-3 space-y-0">
                    <ExampleStep label="Harmony Score" field="validation.harmony_score" value="94/100" source="agent" detail="LLM Audit" hasExplanation />
                    <ExampleStep label="Rate Accuracy" field="validation.rate_check" value="✓ PASS" source="agent" detail="Number Match" />
                    <ExampleStep label="Tone Alignment" field="validation.tone_check" value="✓ PASS" source="agent" detail="Band B Aligned" />
                    <ExampleStep label="Auto-corrections" field="validation.corrections" value="0" source="agent" detail="No changes needed" />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Structured Deals */}
          <div className="rounded-2xl border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-white p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-purple-500 text-white flex items-center justify-center">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-bold text-purple-900">Structured Deals</h3>
                <p className="text-sm text-purple-600">≥ $1M · Multi-Scenario</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Business Perspective */}
              <div>
                <h4 className="text-xs font-bold text-purple-800 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <span className="w-6 h-6 rounded bg-purple-100 flex items-center justify-center text-purple-600">B</span>
                  Business View
                </h4>
                <ol className="space-y-2 text-sm">
                  <li className="flex gap-2"><span className="text-purple-500 font-bold">1.</span><span className="text-gray-700">Large deal submitted ($1M+)</span></li>
                  <li className="flex gap-2"><span className="text-purple-500 font-bold">2.</span><span className="text-gray-700">Full credit & risk analysis</span></li>
                  <li className="flex gap-2"><span className="text-purple-500 font-bold">3.</span><span className="text-gray-700">4 scenarios generated in parallel</span></li>
                  <li className="flex gap-2"><span className="text-purple-500 font-bold">4.</span><span className="text-gray-700">Optimal structure recommended</span></li>
                  <li className="flex gap-2"><span className="text-purple-500 font-bold">5.</span><span className="text-gray-700">Compliance + AI narratives</span></li>
                  <li className="flex gap-2"><span className="text-yellow-500 font-bold">⚠</span><span className="text-gray-700 font-medium">May trigger HITL review</span></li>
                </ol>
              </div>

              {/* Tech Perspective */}
              <div>
                <h4 className="text-xs font-bold text-purple-800 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <span className="w-6 h-6 rounded bg-purple-100 flex items-center justify-center text-purple-600">T</span>
                  Tech View (8 Agents)
                </h4>
                <ol className="space-y-1.5 text-sm">
                  <li className="flex gap-2 items-center"><span className="w-5 h-5 rounded-full bg-blue-500 text-white text-[10px] font-bold flex items-center justify-center">1</span><span className="text-gray-700 text-xs">Data Intelligence</span><span className="text-[10px] text-blue-400 font-mono">LLM</span></li>
                  <li className="flex gap-2 items-center"><span className="w-5 h-5 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center">2</span><span className="text-gray-700 text-xs">Risk Intelligence</span><span className="text-[10px] text-amber-400 font-mono">4ML</span></li>
                  <li className="flex gap-2 items-center"><span className="w-5 h-5 rounded-full bg-emerald-500 text-white text-[10px] font-bold flex items-center justify-center">3</span><span className="text-gray-700 text-xs">Market Pricing</span><span className="text-[10px] text-emerald-400 font-mono">Math</span></li>
                  <li className="flex gap-2 items-center"><span className="w-5 h-5 rounded-full bg-orange-500 text-white text-[10px] font-bold flex items-center justify-center">4</span><span className="text-gray-700 text-xs">Scenario Optimizer</span><span className="text-[10px] text-orange-400 font-mono">4x LLM</span></li>
                  <li className="flex gap-2 items-center"><span className="w-5 h-5 rounded-full bg-purple-500 text-white text-[10px] font-bold flex items-center justify-center">5</span><span className="text-gray-700 text-xs">Compliance & Policy</span><span className="text-[10px] text-purple-400 font-mono">LLM</span></li>
                  <li className="flex gap-2 items-center"><span className="w-5 h-5 rounded-full bg-pink-500 text-white text-[10px] font-bold flex items-center justify-center">6</span><span className="text-gray-700 text-xs">Insight & Narrative</span><span className="text-[10px] text-pink-400 font-mono">LLM</span></li>
                  <li className="flex gap-2 items-center"><span className="w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">7</span><span className="text-gray-700 text-xs">HITL Escalation</span><span className="text-[10px] text-rose-400 font-mono">if &lt;85%</span></li>
                  <li className="flex gap-2 items-center"><span className="w-5 h-5 rounded-full bg-indigo-500 text-white text-[10px] font-bold flex items-center justify-center">8</span><span className="text-gray-700 text-xs">Validator</span><span className="text-[10px] text-indigo-400 font-mono">LLM</span></li>
                </ol>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-purple-200">
              <div className="flex items-center justify-between text-xs">
                <span className="text-purple-600">Typical latency</span>
                <span className="font-mono font-bold text-purple-800">~30–55s</span>
              </div>
              <p className="text-[10px] text-purple-400 mt-0.5">9 Bedrock LLM calls · 4 parallel scenarios</p>
            </div>

            {/* See Example Button */}
            <button
              onClick={() => setShowStructuredExample(!showStructuredExample)}
              className="mt-4 w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-purple-500 to-purple-600 text-white text-sm font-semibold hover:from-purple-600 hover:to-purple-700 transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              {showStructuredExample ? 'Hide Example' : 'See Example Deal'}
            </button>

            {/* Structured Deal Example Walkthrough */}
            {showStructuredExample && (
              <div className="mt-4 p-4 rounded-xl bg-white border-2 border-purple-200 shadow-inner animate-slide-up">
                <div className="flex items-center gap-2 mb-3">
                  <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"></span>
                  <span className="text-xs font-bold text-purple-800 uppercase tracking-wider">Live Example: Structured Deal Processing</span>
                </div>
                
                {/* Input Data */}
                <div className="mb-4">
                  <h5 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">📥 Input Data</h5>
                  <div className="bg-gray-50 rounded-lg p-3 space-y-0">
                    <ExampleStep label="Customer" field="deal.customer_id" value="CUS-1024" source="db" />
                    <ExampleStep label="Company" field="customer.name" value="Pacific Logistics Corp" source="db" />
                    <ExampleStep label="Equipment" field="deal.equipment_value" value="$2,500,000" source="input" />
                    <ExampleStep label="Term" field="deal.term_months" value="60 months" source="input" />
                  </div>
                </div>

                {/* Agent 1: Data Intelligence */}
                <div className="mb-4">
                  <h5 className="text-[10px] font-bold text-blue-600 uppercase tracking-wider mb-2 flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full bg-blue-500 text-white text-[8px] font-bold flex items-center justify-center">1</span>
                    Data Intelligence Agent
                    <span className="text-blue-400 font-mono">LLM</span>
                  </h5>
                  <div className="bg-blue-50 rounded-lg p-3 space-y-0">
                    <ExampleStep label="Dealer Data" field="dealer.profile" value="National Fleet Partners" source="db" />
                    <ExampleStep label="Customer Data" field="customer.profile" value="Pacific Logistics Corp" source="db" />
                    <ExampleStep label="Equipment" field="equipment.class" value="Heavy Transport Fleet" source="db" />
                    <ExampleStep label="Context" field="ai_context" value="Entity profiles enriched" source="genai" detail="Claude Sonnet 4" hasExplanation />
                  </div>
                </div>

                {/* Agent 2: Risk Intelligence (4 ML Models) */}
                <div className="mb-4">
                  <h5 className="text-[10px] font-bold text-amber-600 uppercase tracking-wider mb-2 flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full bg-amber-500 text-white text-[8px] font-bold flex items-center justify-center">2</span>
                    Risk Intelligence Agent
                    <span className="text-amber-400 font-mono">4 ML</span>
                  </h5>
                  <div className="bg-amber-50 rounded-lg p-3 space-y-0">
                    <ExampleStep label="Behavior Score" field="ml.behavior_score" value="91 (A+)" source="ml" detail="Payment Behavior" hasExplanation />
                    <ExampleStep label="Residual Pred" field="ml.residual_value" value="72%" source="ml" detail="Equipment Residual" hasExplanation />
                    <ExampleStep label="Dealer Health" field="ml.dealer_health" value="88 (A)" source="ml" detail="Dealer Health" hasExplanation />
                    <ExampleStep label="Expected Loss" field="ml.expected_loss" value="0.9%" source="ml" detail="Market-Adjusted" hasExplanation />
                    <ExampleStep label="Risk Band" field="risk_band" value="A" source="agent" detail="Blended" hasExplanation />
                  </div>
                </div>

                {/* Agent 3: Market Pricing */}
                <div className="mb-4">
                  <h5 className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider mb-2 flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full bg-emerald-500 text-white text-[8px] font-bold flex items-center justify-center">3</span>
                    Market Pricing Agent
                    <span className="text-emerald-400 font-mono">Math</span>
                  </h5>
                  <div className="bg-emerald-50 rounded-lg p-3 space-y-0">
                    <ExampleStep label="Base Rate" field="rate_cards.base_rate" value="4.75%" source="db" />
                    <ExampleStep label="Band A Spread" field="band_spread" value="+0.00%" source="db" />
                    <ExampleStep label="Final Rate" field="final_rate" value="4.75%" source="math" hasExplanation />
                  </div>
                </div>

                {/* Agent 4: Scenario Optimizer */}
                <div className="mb-4">
                  <h5 className="text-[10px] font-bold text-amber-600 uppercase tracking-wider mb-2 flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full bg-amber-500 text-white text-[8px] font-bold flex items-center justify-center">4</span>
                    Scenario Optimizer Agent
                    <span className="text-amber-400 font-mono">4x LLM</span>
                  </h5>
                  <div className="bg-amber-50 rounded-lg p-3">
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2 bg-white rounded border border-amber-200">
                        <div className="font-semibold text-gray-800">Conservative</div>
                        <div className="text-gray-600">5.10% · NPV $234K</div>
                        <div className="flex items-center gap-1 mt-1">
                          <SourceBadge type="genai" detail="Sonnet 4" />
                          <ExplanationBadge />
                        </div>
                      </div>
                      <div className="p-2 bg-emerald-100 rounded border-2 border-emerald-400">
                        <div className="font-semibold text-emerald-800">Balanced</div>
                        <div className="text-emerald-700">4.95% · NPV $289K</div>
                        <div className="flex items-center gap-1 mt-1">
                          <SourceBadge type="genai" detail="Sonnet 4" />
                          <ExplanationBadge />
                        </div>
                      </div>
                      <div className="p-2 bg-white rounded border border-amber-200">
                        <div className="font-semibold text-gray-800">Aggressive</div>
                        <div className="text-gray-600">4.80% · NPV $312K</div>
                        <div className="flex items-center gap-1 mt-1">
                          <SourceBadge type="genai" detail="Sonnet 4" />
                          <ExplanationBadge />
                        </div>
                      </div>
                      <div className="p-2 bg-white rounded border border-amber-200">
                        <div className="font-semibold text-gray-800">Custom</div>
                        <div className="text-gray-600">5.25% · NPV $198K</div>
                        <div className="flex items-center gap-1 mt-1">
                          <SourceBadge type="genai" detail="Sonnet 4" />
                          <ExplanationBadge />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Agent 5: Compliance & Policy */}
                <div className="mb-4">
                  <h5 className="text-[10px] font-bold text-purple-600 uppercase tracking-wider mb-2 flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full bg-purple-500 text-white text-[8px] font-bold flex items-center justify-center">5</span>
                    Compliance & Policy Agent
                    <span className="text-purple-400 font-mono">LLM</span>
                  </h5>
                  <div className="bg-purple-50 rounded-lg p-3 space-y-0">
                    <ExampleStep label="Compliance" field="compliance.all_checks" value="✓ PASS" source="agent" detail="Rule Engine" hasExplanation />
                    <ExampleStep label="Policy Check" field="policy.approval" value="✓ PASS" source="agent" detail="LLM Review" />
                  </div>
                </div>

                {/* Agent 6: Insight & Narrative */}
                <div className="mb-4">
                  <h5 className="text-[10px] font-bold text-pink-600 uppercase tracking-wider mb-2 flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full bg-pink-500 text-white text-[8px] font-bold flex items-center justify-center">6</span>
                    Insight & Narrative Agent
                    <span className="text-pink-400 font-mono">LLM</span>
                  </h5>
                  <div className="bg-pink-50 rounded-lg p-3 space-y-0">
                    <ExampleStep label="AI Narrative" field="insights.summary" value={'"Large fleet deal..."'} source="genai" detail="Claude Sonnet 4" />
                    <ExampleStep label="Confidence" field="confidence_score" value="78%" source="math" hasExplanation />
                  </div>
                </div>

                {/* Agent 7: HITL Escalation */}
                <div>
                  <h5 className="text-[10px] font-bold text-rose-600 uppercase tracking-wider mb-2 flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full bg-rose-500 text-white text-[8px] font-bold flex items-center justify-center">7</span>
                    HITL Escalation Agent
                    <span className="text-rose-400 font-mono">&lt;85%</span>
                  </h5>
                  <div className="bg-rose-50 rounded-lg p-3 space-y-0">
                    <ExampleStep label="HITL Flag" field="hitl_flag" value="SOFT" source="agent" detail="Confidence 78%" hasExplanation />
                    <ExampleStep label="Reason" field="hitl_reason" value={'"Large deal + complexity"'} source="genai" detail="Claude Sonnet 4" />
                    <ExampleStep label="Reviewer" field="assigned_to" value="Senior Analyst" source="agent" detail="Queue Assignment" />
                    <ExampleStep label="Decision" field="final_decision" value="⏳ PENDING REVIEW" source="agent" detail="Human Required" hasExplanation />
                  </div>
                </div>

                {/* Agent 8: Validator */}
                <div className="mt-4">
                  <h5 className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider mb-2 flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full bg-indigo-500 text-white text-[8px] font-bold flex items-center justify-center">8</span>
                    Validator Agent
                    <span className="text-indigo-400 font-mono">LLM</span>
                  </h5>
                  <div className="bg-indigo-50 rounded-lg p-3 space-y-0">
                    <ExampleStep label="Harmony Score" field="validation.harmony_score" value="87/100" source="agent" detail="LLM Audit" hasExplanation />
                    <ExampleStep label="Rate Accuracy" field="validation.rate_check" value="✓ PASS" source="agent" detail="Number Match" />
                    <ExampleStep label="Tone Alignment" field="validation.tone_check" value="✓ ADJUSTED" source="agent" detail="HITL Alignment" />
                    <ExampleStep label="Auto-corrections" field="validation.corrections" value="1 field adjusted" source="agent" detail="Term sheet softened" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* HITL Escalation Flow - Agent 7 Decision Matrix */}
        <div className="mt-6 rounded-2xl border-2 border-rose-200 bg-gradient-to-br from-rose-50 via-white to-amber-50 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-rose-500 to-rose-600 text-white flex items-center justify-center shadow-lg">
              <span className="text-xl font-bold">7</span>
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">Agent 7: HITL Escalation</h3>
              <p className="text-sm text-gray-500">Human-in-the-Loop decision based on confidence score</p>
            </div>
          </div>

          {/* Visual Pipeline Flow */}
          <div className="flex items-center justify-center gap-2 mb-6 text-xs">
            <div className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-gray-100 text-gray-600">
              <span className="w-4 h-4 rounded-full bg-pink-500 text-white text-[8px] font-bold flex items-center justify-center">6</span>
              <span>Insight Agent</span>
            </div>
            <svg className="w-4 h-4 text-gray-300" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
            </svg>
            <div className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-gray-100 text-gray-600">
              <span className="font-mono">confidence_score</span>
            </div>
            <svg className="w-4 h-4 text-gray-300" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
            </svg>
            <div className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-rose-100 text-rose-700 font-semibold">
              <span className="w-4 h-4 rounded-full bg-rose-500 text-white text-[8px] font-bold flex items-center justify-center">7</span>
              <span>HITL Decision</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-50 to-emerald-100 border-2 border-emerald-200 shadow-sm">
              <div className="w-10 h-10 mx-auto mb-3 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="text-2xl font-bold text-emerald-700">≥ 85%</div>
              <div className="text-xs text-emerald-600 font-bold mt-2 uppercase tracking-wider">Auto-Approved</div>
              <div className="text-xs text-emerald-500 mt-2">No human review needed</div>
              <div className="mt-3 text-[10px] text-emerald-400 font-mono">HITL_FLAG = "NONE"</div>
            </div>
            <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-50 to-yellow-100 border-2 border-amber-200 shadow-sm">
              <div className="w-10 h-10 mx-auto mb-3 rounded-full bg-amber-500 text-white flex items-center justify-center">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                </svg>
              </div>
              <div className="text-2xl font-bold text-amber-700">70-84%</div>
              <div className="text-xs text-amber-600 font-bold mt-2 uppercase tracking-wider">Soft Flag</div>
              <div className="text-xs text-amber-500 mt-2">Senior Analyst Review</div>
              <div className="mt-3 text-[10px] text-amber-400 font-mono">HITL_FLAG = "SOFT"</div>
            </div>
            <div className="p-5 rounded-2xl bg-gradient-to-br from-rose-50 to-red-100 border-2 border-rose-200 shadow-sm">
              <div className="w-10 h-10 mx-auto mb-3 rounded-full bg-rose-500 text-white flex items-center justify-center">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                </svg>
              </div>
              <div className="text-2xl font-bold text-rose-700">&lt; 70%</div>
              <div className="text-xs text-rose-600 font-bold mt-2 uppercase tracking-wider">Hard Flag</div>
              <div className="text-xs text-rose-500 mt-2">Risk Committee Required</div>
              <div className="mt-3 text-[10px] text-rose-400 font-mono">HITL_FLAG = "HARD"</div>
            </div>
          </div>
        </div>
      </section>

      {/* Section: Tech Stack */}
      <div id="tech">
        <TechStackGrid />
      </div>

      {/* Section: ML Engines */}
      <div id="ml-classification">
        <MLEnginesSection />
      </div>

      {/* Section: Agentic Pipeline */}
      <div id="pipeline">
        <PipelineDiagram />
      </div>

      {/* Section: Risk Tiers */}
      <div id="risk">
        <RiskTierVisualization />
      </div>

      {/* Section: Confidence Score */}
      <div id="confidence">
        <ConfidenceScoreBreakdown />
      </div>

      {/* Section: Database Schema */}
      <div id="database">
        <DatabaseSchema />
      </div>

      {/* Footer CTA */}
      <section className="mt-12 p-8 rounded-2xl bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-dll-primary/10 via-transparent to-dll-primary-light/10" />
        <div className="relative">
          <h2 className="text-2xl font-semibold mb-3">Ready to see it in action?</h2>
          <p className="text-gray-400 mb-6">Run a deal through the 8-agent pipeline and watch the AI work.</p>
          <a
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-r from-dll-primary to-dll-primary-dark text-white font-semibold hover:from-dll-primary-light hover:to-dll-primary transition-all shadow-lg hover:shadow-xl"
          >
            <span>Go to Pricing Workbench</span>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </a>
        </div>
      </section>
    </div>
  );
}
