
import TechStackGrid from '../components/HowItWorks/TechStackGrid';
import PipelineDiagram from '../components/HowItWorks/PipelineDiagram';
import RiskTierVisualization from '../components/HowItWorks/RiskTierVisualization';
import ConfidenceScoreBreakdown from '../components/HowItWorks/ConfidenceScoreBreakdown';
import DatabaseSchema from '../components/HowItWorks/DatabaseSchema';

export default function HowItWorks() {
  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white">
        {/* Animated gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-dll-orange/10 via-transparent to-blue-500/10" />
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
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-dll-orange/20 border border-dll-orange/30 text-sm font-medium mb-6">
            <span className="w-2 h-2 rounded-full bg-dll-orange animate-pulse" />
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

          {/* Quick stats - Updated for 6 agents */}
          <div className="flex flex-wrap justify-center gap-4 text-sm">
            <div className="px-4 py-3 rounded-lg bg-gradient-to-br from-blue-500/20 to-blue-600/10 border border-blue-400/20">
              <div className="font-semibold text-blue-300">6-Agent Pipeline</div>
              <div className="text-blue-400/70 text-xs">Agentic orchestration</div>
            </div>
            <div className="px-4 py-3 rounded-lg bg-gradient-to-br from-purple-500/20 to-purple-600/10 border border-purple-400/20">
              <div className="font-semibold text-purple-300">4 Bedrock LLM Agents</div>
              <div className="text-purple-400/70 text-xs">Claude Sonnet 4</div>
            </div>
            <div className="px-4 py-3 rounded-lg bg-gradient-to-br from-green-500/20 to-green-600/10 border border-green-400/20">
              <div className="font-semibold text-green-300">9 Tables</div>
              <div className="text-green-400/70 text-xs">PostgreSQL schema</div>
            </div>
            <div className="px-4 py-3 rounded-lg bg-gradient-to-br from-dll-orange/20 to-orange-600/10 border border-dll-orange/30">
              <div className="font-semibold text-orange-300">&lt;3s Latency</div>
              <div className="text-orange-400/70 text-xs">End-to-end evaluation</div>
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
            { id: 'pipeline', label: 'Pipeline', color: 'hover:bg-green-50' },
            { id: 'risk', label: 'Risk Tiers', color: 'hover:bg-yellow-50' },
            { id: 'confidence', label: 'Confidence', color: 'hover:bg-orange-50' },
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
                  Tech View
                </h4>
                <ol className="space-y-2 text-sm">
                  <li className="flex gap-2"><span className="text-blue-500 font-bold">1.</span><span className="text-gray-600 font-mono text-xs">POST /api/v1/pricing/evaluate</span></li>
                  <li className="flex gap-2"><span className="text-blue-500 font-bold">2.</span><span className="text-gray-600 font-mono text-xs">Agent 1: Risk Classification</span></li>
                  <li className="flex gap-2"><span className="text-blue-500 font-bold">3.</span><span className="text-gray-600 font-mono text-xs">Agent 2: Market Pricing</span></li>
                  <li className="flex gap-2"><span className="text-gray-400 font-bold">—</span><span className="text-gray-400 font-mono text-xs">Agent 3: SKIPPED (Flow)</span></li>
                  <li className="flex gap-2"><span className="text-blue-500 font-bold">4.</span><span className="text-gray-600 font-mono text-xs">Agent 4: Compliance Check</span></li>
                  <li className="flex gap-2"><span className="text-blue-500 font-bold">5.</span><span className="text-gray-600 font-mono text-xs">Agent 5-6: Insights/HITL</span></li>
                </ol>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-blue-200">
              <div className="flex items-center justify-between text-xs">
                <span className="text-blue-600">Typical latency</span>
                <span className="font-mono font-bold text-blue-800">~1.5s</span>
              </div>
            </div>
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
                  Tech View
                </h4>
                <ol className="space-y-2 text-sm">
                  <li className="flex gap-2"><span className="text-purple-500 font-bold">1.</span><span className="text-gray-600 font-mono text-xs">POST /api/v1/pricing/evaluate</span></li>
                  <li className="flex gap-2"><span className="text-purple-500 font-bold">2.</span><span className="text-gray-600 font-mono text-xs">Agent 1-2: Risk + Pricing</span></li>
                  <li className="flex gap-2"><span className="text-purple-500 font-bold">3.</span><span className="text-gray-600 font-mono text-xs">Agent 3: asyncio.gather(4x)</span></li>
                  <li className="flex gap-2"><span className="text-purple-500 font-bold">4.</span><span className="text-gray-600 font-mono text-xs">Bedrock Sonnet 4 scenarios</span></li>
                  <li className="flex gap-2"><span className="text-purple-500 font-bold">5.</span><span className="text-gray-600 font-mono text-xs">Agent 4-5: Compliance+AI</span></li>
                  <li className="flex gap-2"><span className="text-purple-500 font-bold">6.</span><span className="text-gray-600 font-mono text-xs">Agent 6: HITL (if &lt;85%)</span></li>
                </ol>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-purple-200">
              <div className="flex items-center justify-between text-xs">
                <span className="text-purple-600">Typical latency</span>
                <span className="font-mono font-bold text-purple-800">~2.5s</span>
              </div>
            </div>
          </div>
        </div>

        {/* HITL Escalation Flow */}
        <div className="mt-6 rounded-2xl border-2 border-orange-200 bg-gradient-to-br from-orange-50 to-yellow-50 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 text-white flex items-center justify-center">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-bold text-orange-900">Human-in-the-Loop (HITL) Escalation</h3>
              <p className="text-sm text-orange-600">When confidence drops below 85%</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-4 rounded-xl bg-green-100 border border-green-300">
              <div className="text-2xl font-bold text-green-700">≥ 85%</div>
              <div className="text-xs text-green-600 font-medium mt-1">AUTO-APPROVED</div>
              <div className="text-xs text-green-500 mt-2">No human review needed</div>
            </div>
            <div className="p-4 rounded-xl bg-yellow-100 border border-yellow-300">
              <div className="text-2xl font-bold text-yellow-700">70-84%</div>
              <div className="text-xs text-yellow-600 font-medium mt-1">SOFT FLAG</div>
              <div className="text-xs text-yellow-500 mt-2">Senior Analyst Review</div>
            </div>
            <div className="p-4 rounded-xl bg-red-100 border border-red-300">
              <div className="text-2xl font-bold text-red-700">&lt; 70%</div>
              <div className="text-xs text-red-600 font-medium mt-1">HARD FLAG</div>
              <div className="text-xs text-red-500 mt-2">Risk Committee Required</div>
            </div>
          </div>
        </div>
      </section>

      {/* Section: Tech Stack */}
      <div id="tech">
        <TechStackGrid />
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
        <div className="absolute inset-0 bg-gradient-to-r from-dll-orange/10 via-transparent to-blue-500/10" />
        <div className="relative">
          <h2 className="text-2xl font-semibold mb-3">Ready to see it in action?</h2>
          <p className="text-gray-400 mb-6">Run a deal through the 6-agent pipeline and watch the AI work.</p>
          <a
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-r from-dll-orange to-orange-600 text-white font-semibold hover:from-dll-orange hover:to-orange-500 transition-all shadow-lg hover:shadow-xl"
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
