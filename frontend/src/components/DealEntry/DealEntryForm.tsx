import React, { useState } from 'react';
import InfoTooltip from '../shared/InfoTooltip';

interface Props {
  dealers:   any[];
  customers: any[];
  equipment: any[];
  onSubmit:  (payload: any) => void;
  loading:   boolean;
}

const TOOLTIPS = {
  dealer: "The equipment dealer or vendor partner submitting this financing request. Tier 1 dealers have stronger relationships and better terms.",
  customer: "The end-user business that will use the equipment. Credit rating (AA/A/BBB/BB) impacts risk assessment and pricing.",
  equipment: "The specific asset being financed. Asset class affects residual value assumptions and collateral quality scoring.",
  dealSize: "Total financing amount in USD. Deals over $1M are typically 'Structured' with custom scenarios.",
  term: "Financing period in months. Longer terms may increase risk but reduce monthly payments.",
  dealType: "Flow deals (<$1M) use standard pricing. Structured deals (>$1M) generate multiple scenario options.",
  advanceRate: "Percentage of equipment value funded upfront (50-95%). Higher rates increase DLL exposure but improve customer cash flow.",
  residualValue: "Expected asset value at end of term (5-60%). Higher residuals reduce payments but increase DLL's end-of-term risk.",
};

export default function DealEntryForm({ dealers, customers, equipment, onSubmit, loading }: Props) {
  const [form, setForm] = useState({
    dealer_id:      '',
    customer_id:    '',
    equip_id:       '',
    deal_size:      '',
    term_months:    '60',
    deal_type:      'Flow',
    advance_rate:   '0.78',
    residual_value: '0.25',
  });

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...form,
      deal_size:      parseFloat(form.deal_size),
      term_months:    parseInt(form.term_months),
      advance_rate:   parseFloat(form.advance_rate),
      residual_value: parseFloat(form.residual_value),
    });
  };

  const inputCls = "w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dll-orange focus:border-transparent";
  const labelCls = "text-xs font-semibold text-gray-600 uppercase tracking-wide";

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="px-5 py-4 border-b border-gray-100">
        <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Deal Entry</h2>
        <p className="text-xs text-gray-400 mt-0.5">Configure deal parameters to run the pricing engine</p>
      </div>
      <form onSubmit={handleSubmit} className="px-5 py-4 space-y-4">

        {/* Dealer */}
        <div>
          <label className="flex items-center mb-1">
            <span className={labelCls}>Dealer / Partner</span>
            <InfoTooltip text={TOOLTIPS.dealer} />
          </label>
          <select className={inputCls} value={form.dealer_id} onChange={e => set('dealer_id', e.target.value)} required>
            <option value="">Select dealer...</option>
            {dealers.map(d => (
              <option key={d.dealer_id} value={d.dealer_id}>
                {d.name} · {d.tier} · {d.segment}
              </option>
            ))}
          </select>
        </div>

        {/* Customer */}
        <div>
          <label className="flex items-center mb-1">
            <span className={labelCls}>Customer / End-User</span>
            <InfoTooltip text={TOOLTIPS.customer} />
          </label>
          <select className={inputCls} value={form.customer_id} onChange={e => set('customer_id', e.target.value)} required>
            <option value="">Select customer...</option>
            {customers.map(c => (
              <option key={c.customer_id} value={c.customer_id}>
                {c.name} · {c.credit_rating} · {c.industry}
              </option>
            ))}
          </select>
        </div>

        {/* Equipment */}
        <div>
          <label className="flex items-center mb-1">
            <span className={labelCls}>Equipment / Asset</span>
            <InfoTooltip text={TOOLTIPS.equipment} />
          </label>
          <select className={inputCls} value={form.equip_id} onChange={e => set('equip_id', e.target.value)} required>
            <option value="">Select equipment...</option>
            {equipment.map(e => (
              <option key={e.equip_id} value={e.equip_id}>
                {e.name} · {e.asset_class}
              </option>
            ))}
          </select>
        </div>

        {/* Deal Size */}
        <div>
          <label className="flex items-center mb-1">
            <span className={labelCls}>Deal Size (USD)</span>
            <InfoTooltip text={TOOLTIPS.dealSize} />
          </label>
          <input
            type="number" className={inputCls} placeholder="e.g. 285000"
            value={form.deal_size} onChange={e => set('deal_size', e.target.value)} required min="10000"
          />
        </div>

        {/* Term + Type */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="flex items-center mb-1">
              <span className={labelCls}>Term (Months)</span>
              <InfoTooltip text={TOOLTIPS.term} />
            </label>
            <select className={inputCls} value={form.term_months} onChange={e => set('term_months', e.target.value)}>
              {[24, 36, 48, 60, 72, 84, 120].map(t => <option key={t} value={t}>{t} mo</option>)}
            </select>
          </div>
          <div>
            <label className="flex items-center mb-1">
              <span className={labelCls}>Deal Type</span>
              <InfoTooltip text={TOOLTIPS.dealType} />
            </label>
            <select className={inputCls} value={form.deal_type} onChange={e => set('deal_type', e.target.value)}>
              <option value="Flow">Flow (&lt;$1M)</option>
              <option value="Structured">Structured (&gt;$1M)</option>
            </select>
          </div>
        </div>

        {/* Advance Rate + Residual */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="flex items-center mb-1">
              <span className={labelCls}>Advance Rate</span>
              <InfoTooltip text={TOOLTIPS.advanceRate} />
            </label>
            <input type="number" step="0.01" min="0.50" max="0.95" className={inputCls}
              value={form.advance_rate} onChange={e => set('advance_rate', e.target.value)} />
            <p className="text-xs text-gray-400 mt-0.5">{(parseFloat(form.advance_rate || '0') * 100).toFixed(0)}%</p>
          </div>
          <div>
            <label className="flex items-center mb-1">
              <span className={labelCls}>Residual Value</span>
              <InfoTooltip text={TOOLTIPS.residualValue} />
            </label>
            <input type="number" step="0.01" min="0.05" max="0.60" className={inputCls}
              value={form.residual_value} onChange={e => set('residual_value', e.target.value)} />
            <p className="text-xs text-gray-400 mt-0.5">{(parseFloat(form.residual_value || '0') * 100).toFixed(0)}%</p>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-dll-orange hover:bg-orange-600 disabled:bg-gray-300 text-white font-semibold py-2.5 rounded-md text-sm transition-colors"
        >
          {loading ? 'Running Pipeline...' : 'Run Pricing Engine →'}
        </button>
      </form>
    </div>
  );
}
