
import TechStackGrid from '../components/HowItWorks/TechStackGrid';
import PipelineDiagram from '../components/HowItWorks/PipelineDiagram';
import RiskTierVisualization from '../components/HowItWorks/RiskTierVisualization';
import ConfidenceScoreBreakdown from '../components/HowItWorks/ConfidenceScoreBreakdown';
import DatabaseSchema from '../components/HowItWorks/DatabaseSchema';

export default function HowItWorks() {
  return (
    <div className="space-y-4">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-2xl bg-gray-900 text-white">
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
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-sm font-medium mb-6">
            <span className="w-2 h-2 rounded-full bg-white" />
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

          {/* Quick stats */}
          <div className="flex flex-wrap justify-center gap-4 text-sm">
            <div className="px-4 py-3 rounded-lg bg-white/5 border border-white/10">
              <div className="font-semibold text-white">5-Step Pipeline</div>
              <div className="text-gray-500 text-xs">Agentic orchestration</div>
            </div>
            <div className="px-4 py-3 rounded-lg bg-white/5 border border-white/10">
              <div className="font-semibold text-white">2 Bedrock Agents</div>
              <div className="text-gray-500 text-xs">Insight + HITL</div>
            </div>
            <div className="px-4 py-3 rounded-lg bg-white/5 border border-white/10">
              <div className="font-semibold text-white">9 Tables</div>
              <div className="text-gray-500 text-xs">PostgreSQL schema</div>
            </div>
            <div className="px-4 py-3 rounded-lg bg-white/5 border border-white/10">
              <div className="font-semibold text-white">&lt;3s Latency</div>
              <div className="text-gray-500 text-xs">End-to-end evaluation</div>
            </div>
          </div>
        </div>
      </section>

      {/* Navigation anchors */}
      <nav className="sticky top-14 z-40 bg-white/95 backdrop-blur-sm border-b border-gray-200 rounded-lg shadow-sm -mx-2 px-2">
        <div className="flex overflow-x-auto gap-1 py-2">
          {[
            { id: 'tech', label: 'Tech Stack' },
            { id: 'pipeline', label: 'Pipeline' },
            { id: 'risk', label: 'Risk Tiers' },
            { id: 'confidence', label: 'Confidence' },
            { id: 'database', label: 'Database' },
          ].map(({ id, label }) => (
            <a
              key={id}
              href={`#${id}`}
              className="flex-shrink-0 px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            >
              {label}
            </a>
          ))}
        </div>
      </nav>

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
      <section className="mt-12 p-8 rounded-2xl bg-gray-900 text-white text-center">
        <h2 className="text-2xl font-semibold mb-3">Ready to see it in action?</h2>
        <p className="text-gray-400 mb-6">Run a deal through the pipeline and watch the agents work.</p>
        <a
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-white text-gray-900 font-semibold hover:bg-gray-100 transition-colors"
        >
          <span>Go to Pricing Workbench</span>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </a>
      </section>
    </div>
  );
}
