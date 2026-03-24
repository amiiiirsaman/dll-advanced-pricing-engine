import { useState } from 'react';

// Icons
const XGBoostIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 0 0 6 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0 1 18 16.5h-2.25m-7.5 0h7.5m-7.5 0-1 3m8.5-3 1 3m0 0 .5 1.5m-.5-1.5h-9.5m0 0-.5 1.5M9 11.25v1.5M12 9v3.75m3-6v6" />
  </svg>
);

const SHAPIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09Z" />
  </svg>
);

// Enhanced Risk Model SHAP factors
const PAYMENT_BEHAVIOR_SHAP = [
  { feature: 'On-time Payment %', impact: +2.1, direction: 'positive' as const },
  { feature: 'Avg Days Late', impact: -1.4, direction: 'negative' as const },
  { feature: 'Consecutive On-time', impact: +0.9, direction: 'positive' as const },
  { feature: 'Recovery Rate', impact: +0.6, direction: 'positive' as const },
];

const RESIDUAL_VALUE_SHAP = [
  { feature: 'Equipment Age', impact: -1.8, direction: 'negative' as const },
  { feature: 'OEM Brand Value', impact: +1.5, direction: 'positive' as const },
  { feature: 'Market Demand', impact: +1.2, direction: 'positive' as const },
  { feature: 'Maintenance Score', impact: +0.7, direction: 'positive' as const },
];

const DEALER_HEALTH_SHAP = [
  { feature: '90-day Win Rate', impact: +1.9, direction: 'positive' as const },
  { feature: 'Portfolio Default %', impact: -1.6, direction: 'negative' as const },
  { feature: 'Deal Volume Trend', impact: +1.1, direction: 'positive' as const },
  { feature: 'HITL Resolution Time', impact: -0.4, direction: 'negative' as const },
];

const MARKET_RISK_SHAP = [
  { feature: 'Sector Risk Factor', impact: -1.3, direction: 'negative' as const },
  { feature: 'Fed Rate Delta', impact: -0.9, direction: 'negative' as const },
  { feature: 'Credit Spread', impact: -0.6, direction: 'negative' as const },
  { feature: 'Portfolio Diversification', impact: +0.8, direction: 'positive' as const },
];

// Additional icons for enhanced models
const PaymentIcon = () => (
  <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 0 1 3 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 0 0-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 0 1-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 0 0 3 15h-.75M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm3 0h.008v.008H18V10.5Zm-12 0h.008v.008H6V10.5Z" />
  </svg>
);

const EquipmentIcon = () => (
  <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 0 0-3.213-9.193 2.056 2.056 0 0 0-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 0 0-10.026 0 1.106 1.106 0 0 0-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
  </svg>
);

const HealthIcon = () => (
  <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
  </svg>
);

const MarketIcon = () => (
  <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18 9 11.25l4.306 4.306a11.95 11.95 0 0 1 5.814-5.518l2.74-1.22m0 0-5.94-2.281m5.94 2.28-2.28 5.941" />
  </svg>
);

interface SHAPBarProps {
  feature: string;
  impact: number;
  direction: 'positive' | 'negative';
  maxImpact: number;
}

const SHAPBar = ({ feature, impact, direction, maxImpact }: SHAPBarProps) => {
  const widthPercent = Math.min((Math.abs(impact) / maxImpact) * 100, 100);
  const isPositive = direction === 'positive';
  
  return (
    <div className="flex items-center gap-2 py-1.5">
      <div className="w-28 text-right text-xs text-gray-600 font-medium truncate">
        {feature}
      </div>
      <div className="flex-1 flex items-center h-5">
        <div className="w-full h-4 bg-gray-100 rounded-full overflow-hidden flex">
          <div className="w-1/2 flex justify-end">
            {!isPositive && (
              <div 
                className="h-full bg-gradient-to-l from-rose-400 to-rose-500 rounded-l-full"
                style={{ width: `${widthPercent}%` }}
              />
            )}
          </div>
          <div className="w-px bg-gray-300" />
          <div className="w-1/2">
            {isPositive && (
              <div 
                className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-r-full"
                style={{ width: `${widthPercent}%` }}
              />
            )}
          </div>
        </div>
      </div>
      <div className={`w-12 text-xs font-semibold ${isPositive ? 'text-emerald-600' : 'text-rose-600'}`}>
        {isPositive ? '+' : ''}{impact.toFixed(1)}
      </div>
    </div>
  );
};

interface EngineCardProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  output: string;
  outputLabel: string;
  confidence: number;
  shapFactors: typeof PAYMENT_BEHAVIOR_SHAP;
  gradient: string;
  borderColor: string;
  iconBg: string;
}

const EngineCard = ({ 
  title, subtitle, icon, output, outputLabel, confidence, shapFactors, gradient, borderColor, iconBg 
}: EngineCardProps) => {
  const maxImpact = Math.max(...shapFactors.map(f => Math.abs(f.impact)));
  
  return (
    <div className={`rounded-2xl border-2 ${borderColor} ${gradient} p-6 h-full`}>
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <div className={`w-14 h-14 rounded-xl ${iconBg} text-white flex items-center justify-center shadow-lg`}>
          {icon}
        </div>
        <div>
          <h3 className="text-lg font-bold text-gray-900">{title}</h3>
          <p className="text-sm text-gray-500">{subtitle}</p>
        </div>
      </div>

      {/* Process Flow */}
      <div className="flex items-center justify-between mb-6 px-4">
        <div className="text-center">
          <div className="w-10 h-10 mx-auto rounded-lg bg-gray-100 flex items-center justify-center mb-1">
            <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6Z" />
            </svg>
          </div>
          <span className="text-[10px] text-gray-500 font-medium">Input</span>
        </div>
        <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
        </svg>
        <div className="text-center">
          <div className="w-10 h-10 mx-auto rounded-lg bg-sky-100 flex items-center justify-center mb-1">
            <XGBoostIcon />
          </div>
          <span className="text-[10px] text-sky-600 font-medium">XGBoost</span>
        </div>
        <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
        </svg>
        <div className="text-center">
          <div className="w-10 h-10 mx-auto rounded-lg bg-violet-100 flex items-center justify-center mb-1">
            <SHAPIcon />
          </div>
          <span className="text-[10px] text-violet-600 font-medium">SHAP</span>
        </div>
        <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
        </svg>
        <div className="text-center">
          <div className="w-10 h-10 mx-auto rounded-lg bg-emerald-100 flex items-center justify-center mb-1">
            <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
          </div>
          <span className="text-[10px] text-emerald-600 font-medium">Output</span>
        </div>
      </div>

      {/* Output Preview */}
      <div className="bg-white/80 rounded-xl p-4 mb-6 border border-white">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs text-gray-500 font-medium">{outputLabel}</span>
            <div className="text-2xl font-bold text-gray-900">{output}</div>
          </div>
          <div className="text-right">
            <span className="text-xs text-gray-500 font-medium">Confidence</span>
            <div className="text-2xl font-bold text-emerald-600">{confidence}%</div>
          </div>
        </div>
      </div>

      {/* SHAP Explanation */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <SHAPIcon />
          <span className="text-xs font-semibold text-gray-700 uppercase tracking-wide">Top Factors</span>
        </div>
        <div className="space-y-1">
          {shapFactors.map((factor) => (
            <SHAPBar
              key={factor.feature}
              feature={factor.feature}
              impact={factor.impact}
              direction={factor.direction}
              maxImpact={maxImpact}
            />
          ))}
        </div>
        <div className="flex justify-center gap-4 mt-3 text-[10px] text-gray-400">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-rose-400" /> Lowers prediction
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400" /> Raises prediction
          </span>
        </div>
      </div>
    </div>
  );
};

export default function MLEnginesSection() {
  const [showMLParams, setShowMLParams] = useState(false);

  return (
    <section className="py-12">
      {/* Section Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-100 to-orange-100 text-amber-700 text-sm font-semibold mb-4">
          <XGBoostIcon />
          <span>ML Risk Pipeline</span>
          <span className="w-1 h-1 rounded-full bg-amber-400" />
          <span className="text-orange-600">4 Enhanced Models</span>
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-3">Enhanced Risk Intelligence</h2>
        <p className="text-gray-500 max-w-2xl mx-auto text-lg">
          Real-time multi-dimensional risk assessment combining payment behavior, equipment residual, 
          dealer health, and market factors with SHAP explainability.
        </p>
      </div>

      {/* Tech Badges */}
      <div className="flex flex-wrap justify-center gap-3 mb-10">
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-amber-50 border border-amber-200">
          <XGBoostIcon />
          <span className="text-sm font-semibold text-amber-700">XGBoost 2.0</span>
          <span className="text-xs text-amber-500">· 4 models</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-violet-50 border border-violet-200">
          <SHAPIcon />
          <span className="text-sm font-semibold text-violet-700">SHAP 0.45</span>
          <span className="text-xs text-violet-500">· TreeExplainer</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-sky-50 border border-sky-200">
          <svg className="w-5 h-5 text-sky-600" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 14.25v2.25m3-4.5v4.5m3-6.75v6.75m3-9v9M6 20.25h12A2.25 2.25 0 0 0 20.25 18V6A2.25 2.25 0 0 0 18 3.75H6A2.25 2.25 0 0 0 3.75 6v12A2.25 2.25 0 0 0 6 20.25Z" />
          </svg>
          <span className="text-sm font-semibold text-sky-700">PD/LGD/EL</span>
          <span className="text-xs text-sky-500">risk metrics</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-200">
          <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
          </svg>
          <span className="text-sm font-semibold text-emerald-700">&lt;50ms</span>
          <span className="text-xs text-emerald-500">total inference</span>
        </div>
      </div>

      {/* Four Enhanced Risk Model Cards */}
      <div className="mb-8">
        <div className="grid md:grid-cols-2 gap-6">
          <EngineCard
            title="Payment Behavior Model"
            subtitle="Customer payment reliability prediction"
            icon={<PaymentIcon />}
            output="A"
            outputLabel="Behavior Grade"
            confidence={88}
            shapFactors={PAYMENT_BEHAVIOR_SHAP}
            gradient="bg-gradient-to-br from-emerald-50 to-white"
            borderColor="border-emerald-200"
            iconBg="bg-gradient-to-br from-emerald-500 to-emerald-600"
          />
          <EngineCard
            title="Equipment Residual Model"
            subtitle="Depreciation & residual value prediction"
            icon={<EquipmentIcon />}
            output="62%"
            outputLabel="Residual Value"
            confidence={85}
            shapFactors={RESIDUAL_VALUE_SHAP}
            gradient="bg-gradient-to-br from-orange-50 to-white"
            borderColor="border-orange-200"
            iconBg="bg-gradient-to-br from-orange-500 to-orange-600"
          />
          <EngineCard
            title="Dealer Health Model"
            subtitle="Dynamic dealer risk assessment"
            icon={<HealthIcon />}
            output="82"
            outputLabel="Health Score"
            confidence={90}
            shapFactors={DEALER_HEALTH_SHAP}
            gradient="bg-gradient-to-br from-rose-50 to-white"
            borderColor="border-rose-200"
            iconBg="bg-gradient-to-br from-rose-500 to-rose-600"
          />
          <EngineCard
            title="Market-Adjusted Risk"
            subtitle="Combined PD/LGD with market factors"
            icon={<MarketIcon />}
            output="3.2%"
            outputLabel="Expected Loss"
            confidence={87}
            shapFactors={MARKET_RISK_SHAP}
            gradient="bg-gradient-to-br from-indigo-50 to-white"
            borderColor="border-indigo-200"
            iconBg="bg-gradient-to-br from-indigo-500 to-indigo-600"
          />
        </div>
      </div>

      {/* ML Configuration Toggle */}
      <div className="mt-6 text-center">
        <button
          onClick={() => setShowMLParams(!showMLParams)}
          className="inline-flex items-center gap-2 px-5 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-sm font-medium text-gray-700 shadow-sm transition-colors"
        >
          <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 010 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 010-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          {showMLParams ? 'Hide ML Configuration' : 'View ML Configuration'}
          <svg className={`w-4 h-4 text-gray-400 transition-transform ${showMLParams ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {showMLParams && (
        <div className="mt-4 rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
          <div className="px-5 py-3 bg-gray-50 border-b border-gray-200">
            <h4 className="text-sm font-semibold text-gray-800">ML Model Configuration</h4>
            <p className="text-xs text-gray-500 mt-0.5">XGBoost hyperparameters and training metrics for all 4 risk models</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-4 py-2.5 text-left font-semibold text-gray-600 w-40">Parameter</th>
                  <th className="px-4 py-2.5 text-center font-semibold text-emerald-700">Payment Behavior</th>
                  <th className="px-4 py-2.5 text-center font-semibold text-orange-700">Equipment Residual</th>
                  <th className="px-4 py-2.5 text-center font-semibold text-rose-700">Dealer Health</th>
                  <th className="px-4 py-2.5 text-center font-semibold text-indigo-700">Market Risk</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                <tr className="bg-gray-50/50">
                  <td colSpan={5} className="px-4 py-1.5 text-[10px] font-bold text-gray-500 uppercase tracking-wider">Hyperparameters</td>
                </tr>
                {[
                  ['n_estimators', '300', '250', '200', '350'],
                  ['max_depth', '6', '5', '4', '6'],
                  ['learning_rate', '0.05', '0.03', '0.05', '0.04'],
                  ['subsample', '0.8', '0.85', '0.8', '0.75'],
                  ['colsample_bytree', '0.8', '0.9', '0.75', '0.8'],
                  ['min_child_weight', '3', '5', '3', '4'],
                  ['gamma', '0.1', '0.2', '0.1', '0.15'],
                ].map(([param, ...vals]) => (
                  <tr key={param} className="hover:bg-gray-50">
                    <td className="px-4 py-2 font-mono text-gray-700">{param}</td>
                    {vals.map((v, i) => (
                      <td key={i} className="px-4 py-2 text-center font-mono text-gray-600">{v}</td>
                    ))}
                  </tr>
                ))}
                <tr className="bg-gray-50/50">
                  <td colSpan={5} className="px-4 py-1.5 text-[10px] font-bold text-gray-500 uppercase tracking-wider">Training Metrics</td>
                </tr>
                {[
                  ['Training samples', '8,400', '6,200', '3,800', '12,000'],
                  ['Feature count', '18', '24', '15', '22'],
                  ['Train accuracy', '94.2%', '91.8%', '96.1%', '89.4%'],
                  ['Val accuracy', '89.7%', '87.3%', '92.5%', '85.1%'],
                  ['Avg inference', '~8ms', '~12ms', '~6ms', '~10ms'],
                  ['Explainability', 'SHAP TreeExplainer', 'SHAP TreeExplainer', 'SHAP TreeExplainer', 'SHAP TreeExplainer'],
                ].map(([param, ...vals]) => (
                  <tr key={param} className="hover:bg-gray-50">
                    <td className="px-4 py-2 font-mono text-gray-700">{param}</td>
                    {vals.map((v, i) => (
                      <td key={i} className="px-4 py-2 text-center text-gray-600">{v}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-5 py-2.5 bg-gray-50 border-t border-gray-200 text-xs text-gray-400">
            All models trained on synthetic DLL portfolio data · TreeExplainer provides local feature attribution per prediction
          </div>
        </div>
      )}

      {/* How It Integrates */}
      <div className="mt-10 bg-gradient-to-r from-gray-50 to-slate-50 rounded-2xl border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4 text-center">Pipeline Integration</h3>
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-gray-200 shadow-sm">
            <span className="w-6 h-6 rounded-full bg-sky-500 text-white text-xs font-bold flex items-center justify-center">1</span>
            <span className="text-sm font-medium text-gray-700">Data Intelligence</span>
          </div>
          <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
          </svg>
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm">
            <span className="w-6 h-6 rounded-full bg-white/20 text-xs font-bold flex items-center justify-center">2</span>
            <span className="text-sm font-bold">Risk Intelligence (4 ML)</span>
          </div>
          <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
          </svg>
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-gray-200 shadow-sm">
            <span className="w-6 h-6 rounded-full bg-emerald-500 text-white text-xs font-bold flex items-center justify-center">3</span>
            <span className="text-sm font-medium text-gray-700">Pricing Agent</span>
          </div>
          <svg className="w-5 h-5 text-gray-300 hidden md:block" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
          </svg>
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-gray-200 shadow-sm hidden md:flex">
            <span className="w-6 h-6 rounded-full bg-violet-500 text-white text-xs font-bold flex items-center justify-center">...</span>
            <span className="text-sm font-medium text-gray-700">+ 4 more agents</span>
          </div>
        </div>
        <p className="text-center text-sm text-gray-500 mt-4">
          Agent 2 runs 4 ML models in parallel: Behavior, Residual, Health, Market → feeds combined risk to pricing
        </p>
      </div>
    </section>
  );
}
