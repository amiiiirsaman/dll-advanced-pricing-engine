import { useState } from 'react';

const TABLES = [
  {
    name: 'dim_dealer',
    description: 'Dealer dimension with D&B enrichment (CET: Dim_Dealer)',
    columns: ['dealer_number', 'dealer_name', 'tier', 'segment', 'region_name', 'product_code', 'yrs_relationship', 'portfolio_volume_m', 'duns_number', 'annual_sales_m'],
    relations: ['fact_agreement'],
    tier: 'core',
  },
  {
    name: 'dim_party',
    description: 'Customer/Party dimension with credit profile (CET: DIM_PARTY)',
    columns: ['party_number', 'party_source_code', 'party_name', 'party_type_code', 'credit_rating', 'industry', 'annual_revenue_m', 'yrs_in_business', 'duns_number', 'paydex_score'],
    relations: ['fact_agreement'],
    tier: 'core',
  },
  {
    name: 'dim_asset',
    description: 'Asset catalog with serial tracking (CET: DIM_ASSET)',
    columns: ['asset_number', 'asset_source_code', 'serial_number', 'model_number', 'manufacturer', 'asset_class', 'useful_life_yrs', 'residual_benchmark'],
    relations: ['fact_agreement_line'],
    tier: 'core',
  },
  {
    name: 'dim_vendor',
    description: 'Global vendor dimension with D&B data (CET: Dim_Vendor)',
    columns: ['local_vendor_id', 'local_vendor_name', 'vendor_name', 'global_vendor_name', 'duns_number', 'paydex_score'],
    relations: ['fact_agreement'],
    tier: 'core',
  },
  {
    name: 'fact_agreement',
    description: 'Central deal/agreement records (CET: FACT_AGREEMENT)',
    columns: ['agreement_number', 'agreement_source_code', 'reporting_period', 'dim_party_key', 'dealer_number', 'local_vendor_id', 'net_principal_amount', 'term_months', 'deal_type', 'advance_rate', 'residual_value_amount', 'total_exposure_amount', 'lgd_percentage', 'deal_status'],
    relations: ['risk_profiles', 'pricing_outputs', 'scenarios', 'ai_insights', 'hitl_reviews'],
    tier: 'central',
  },
  {
    name: 'risk_profiles',
    description: 'XGBoost risk model outputs per agreement',
    columns: ['risk_id', 'agreement_number', 'risk_band', 'expected_loss_rate', 'delinquency_prob', 'cost_of_funds_percentage', 'sector_risk_score', 'collateral_quality', 'vendor_rel_score'],
    relations: [],
    tier: 'output',
  },
  {
    name: 'pricing_outputs',
    description: 'Calculated pricing and projected returns',
    columns: ['pricing_id', 'agreement_number', 'buy_rate', 'margin_bps', 'all_in_rate', 'projected_roa', 'projected_nim', 'confidence_score', 'hitl_flag'],
    relations: ['ai_insights'],
    tier: 'output',
  },
  {
    name: 'scenarios',
    description: 'Alternative deal structures (Structured deals >$1M)',
    columns: ['scenario_id', 'agreement_number', 'label', 'advance_rate', 'residual_value_amount', 'projected_roa', 'monthly_payment', 'is_recommended'],
    relations: [],
    tier: 'output',
  },
  {
    name: 'ai_insights',
    description: 'Bedrock-generated narratives (populated LIVE)',
    columns: ['insight_id', 'agreement_number', 'pricing_id', 'pricing_rationale', 'risk_summary', 'negotiation_pts', 'term_sheet_language', 'bedrock_model_id'],
    relations: [],
    tier: 'ai',
    live: true,
  },
  {
    name: 'hitl_reviews',
    description: 'Human-in-the-loop review decisions and overrides',
    columns: ['review_id', 'agreement_number', 'analyst_id', 'action', 'override_reason', 'new_rate', 'reviewed_at'],
    relations: [],
    tier: 'ai',
    live: true,
  },
];

const TIER_LABELS: Record<string, { label: string; gradientFrom: string; gradientTo: string; bgLight: string; borderColor: string; textColor: string }> = {
  core: { label: 'Core', gradientFrom: 'from-blue-500', gradientTo: 'to-blue-600', bgLight: 'bg-blue-50', borderColor: 'border-blue-200', textColor: 'text-blue-600' },
  central: { label: 'Central', gradientFrom: 'from-purple-500', gradientTo: 'to-violet-600', bgLight: 'bg-purple-50', borderColor: 'border-purple-200', textColor: 'text-purple-600' },
  output: { label: 'Output', gradientFrom: 'from-emerald-500', gradientTo: 'to-green-600', bgLight: 'bg-emerald-50', borderColor: 'border-emerald-200', textColor: 'text-emerald-600' },
  ai: { label: 'AI-Generated', gradientFrom: 'from-orange-500', gradientTo: 'to-amber-500', bgLight: 'bg-orange-50', borderColor: 'border-orange-200', textColor: 'text-orange-600' },
};

export default function DatabaseSchema() {
  const [selectedTable, setSelectedTable] = useState<string | null>(null);

  return (
    <section className="py-12">
      <div className="text-center mb-10">
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">CET Gold Layer Data Model</h2>
        <p className="text-gray-500">Ten dimension and fact tables aligned with DLL's enterprise data architecture</p>
      </div>

      {/* Visual ERD */}
      <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl border border-slate-200 p-8 mb-8 overflow-x-auto">
        <div className="min-w-[800px]">
          {/* Top row: Core entities */}
          <div className="flex justify-center gap-8 mb-4">
            {TABLES.filter(t => t.tier === 'core').map(table => (
              <TableNode
                key={table.name}
                table={table}
                isSelected={selectedTable === table.name}
                onClick={() => setSelectedTable(selectedTable === table.name ? null : table.name)}
              />
            ))}
          </div>

          {/* Connector lines */}
          <div className="flex justify-center">
            <svg width="600" height="60" className="text-purple-300">
              <line x1="100" y1="0" x2="300" y2="55" stroke="currentColor" strokeWidth="2" strokeDasharray="4" />
              <line x1="300" y1="0" x2="300" y2="55" stroke="currentColor" strokeWidth="2" strokeDasharray="4" />
              <line x1="500" y1="0" x2="300" y2="55" stroke="currentColor" strokeWidth="2" strokeDasharray="4" />
            </svg>
          </div>

          {/* Central: Deals */}
          <div className="flex justify-center mb-4">
            {TABLES.filter(t => t.tier === 'central').map(table => (
              <TableNode
                key={table.name}
                table={table}
                isSelected={selectedTable === table.name}
                onClick={() => setSelectedTable(selectedTable === table.name ? null : table.name)}
                size="large"
              />
            ))}
          </div>

          {/* Connector lines */}
          <div className="flex justify-center">
            <svg width="800" height="60" className="text-emerald-300">
              <line x1="400" y1="0" x2="100" y2="55" stroke="currentColor" strokeWidth="2" strokeDasharray="4" />
              <line x1="400" y1="0" x2="260" y2="55" stroke="currentColor" strokeWidth="2" strokeDasharray="4" />
              <line x1="400" y1="0" x2="400" y2="55" stroke="currentColor" strokeWidth="2" strokeDasharray="4" />
              <line x1="400" y1="0" x2="540" y2="55" stroke="currentColor" strokeWidth="2" strokeDasharray="4" />
              <line x1="400" y1="0" x2="700" y2="55" stroke="currentColor" strokeWidth="2" strokeDasharray="4" />
            </svg>
          </div>

          {/* Bottom row: Output + AI tables */}
          <div className="flex justify-center gap-6">
            {TABLES.filter(t => t.tier === 'output' || t.tier === 'ai').map(table => (
              <TableNode
                key={table.name}
                table={table}
                isSelected={selectedTable === table.name}
                onClick={() => setSelectedTable(selectedTable === table.name ? null : table.name)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Detail panel */}
      {selectedTable && (
        <TableDetail
          table={TABLES.find(t => t.name === selectedTable)!}
          onClose={() => setSelectedTable(null)}
        />
      )}

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-4 mt-6">
        {Object.entries(TIER_LABELS).map(([key, { label, gradientFrom, gradientTo }]) => (
          <div key={key} className="flex items-center gap-2 text-sm">
            <span className={`px-2 py-0.5 rounded text-xs font-medium bg-gradient-to-r ${gradientFrom} ${gradientTo} text-white shadow-sm`}>{label}</span>
          </div>
        ))}
        <div className="flex items-center gap-2 text-sm">
          <span className="px-2 py-0.5 rounded text-xs font-semibold bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-sm animate-pulse">LIVE</span>
          <span className="text-gray-500">Populated by Bedrock at runtime</span>
        </div>
      </div>
    </section>
  );
}

function TableNode({
  table,
  isSelected,
  onClick,
  size = 'normal',
}: {
  table: typeof TABLES[0];
  isSelected: boolean;
  onClick: () => void;
  size?: 'normal' | 'large';
}) {
  const tierInfo = TIER_LABELS[table.tier];
  
  return (
    <div
      onClick={onClick}
      className={`
        cursor-pointer transition-all duration-200
        ${size === 'large' ? 'w-44' : 'w-32'}
        ${isSelected ? 'scale-105 z-10' : 'hover:scale-105'}
      `}
    >
      <div
        className={`
          relative rounded-xl border-2 p-3 transition-all duration-200
          ${isSelected 
            ? `${tierInfo.borderColor} ${tierInfo.bgLight} shadow-lg` 
            : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'}
        `}
      >
        {/* Live badge */}
        {table.live && (
          <div className="absolute -top-2 -right-2 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow animate-pulse">
            LIVE
          </div>
        )}

        {/* Icon */}
        <div className={`w-10 h-10 mx-auto mb-2 rounded-lg flex items-center justify-center bg-gradient-to-br ${tierInfo.gradientFrom} ${tierInfo.gradientTo} text-white shadow-md`}>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75m16.5 0c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125" />
          </svg>
        </div>

        {/* Name */}
        <h4 className={`text-xs font-mono font-semibold text-center truncate ${isSelected ? tierInfo.textColor : 'text-gray-900'}`}>{table.name}</h4>

        {/* Tier badge */}
        <div className="mt-1 text-center">
          <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-medium bg-gradient-to-r ${tierInfo.gradientFrom} ${tierInfo.gradientTo} text-white shadow-sm`}>
            {tierInfo.label}
          </span>
        </div>
      </div>
    </div>
  );
}

function TableDetail({
  table,
  onClose,
}: {
  table: typeof TABLES[0];
  onClose: () => void;
}) {
  const tierInfo = TIER_LABELS[table.tier];

  return (
    <div className={`bg-white rounded-xl border-2 ${tierInfo.borderColor} p-6 shadow-lg animate-slide-up`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-4">
          <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${tierInfo.gradientFrom} ${tierInfo.gradientTo} text-white flex items-center justify-center shadow-lg`}>
            <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75m16.5 0c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-mono font-semibold text-gray-900">{table.name}</h3>
              <span className={`px-2 py-0.5 rounded text-xs font-semibold bg-gradient-to-r ${tierInfo.gradientFrom} ${tierInfo.gradientTo} text-white shadow-sm`}>
                {tierInfo.label}
              </span>
              {table.live && (
                <span className="px-2 py-0.5 rounded text-xs font-semibold bg-gradient-to-r from-rose-500 to-red-600 text-white animate-pulse shadow-sm">
                  LIVE
                </span>
              )}
            </div>
            <p className="text-sm text-gray-600">{table.description}</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className={`p-2 rounded-lg ${tierInfo.bgLight} text-gray-500 hover:${tierInfo.textColor} transition-colors`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Columns */}
        <div>
          <h4 className={`text-xs font-semibold ${tierInfo.textColor} uppercase tracking-wider mb-3`}>Columns</h4>
          <div className="flex flex-wrap gap-2">
            {table.columns.map((col, idx) => (
              <span
                key={col}
                className={`
                  px-2 py-1 rounded text-xs font-mono
                  ${idx === 0 ? `bg-gradient-to-r ${tierInfo.gradientFrom} ${tierInfo.gradientTo} text-white font-semibold shadow-sm` : `${tierInfo.bgLight} ${tierInfo.textColor}`}
                `}
              >
                {col}
                {idx === 0 && ' (PK)'}
              </span>
            ))}
          </div>
        </div>

        {/* Relations */}
        {table.relations.length > 0 && (
          <div>
            <h4 className={`text-xs font-semibold ${tierInfo.textColor} uppercase tracking-wider mb-3`}>Related Tables</h4>
            <div className="flex flex-wrap gap-2">
              {table.relations.map(rel => (
                <span
                  key={rel}
                  className={`px-2 py-1 rounded text-xs font-mono ${tierInfo.bgLight} ${tierInfo.textColor}`}
                >
                  → {rel}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
