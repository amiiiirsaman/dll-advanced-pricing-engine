import React, { useState } from 'react';
import InfoTooltip from '../shared/InfoTooltip';
import AddDealerModal from './AddDealerModal';
import AddCustomerModal from './AddCustomerModal';
import AddEquipmentModal from './AddEquipmentModal';

interface Props {
  dealers:   any[];
  customers: any[];
  equipment: any[];
  onSubmit:  (payload: any) => void;
  loading:   boolean;
  onRefreshDealers?: () => Promise<void>;
  onRefreshCustomers?: () => Promise<void>;
  onRefreshEquipment?: () => Promise<void>;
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

export default function DealEntryForm({ dealers, customers, equipment, onSubmit, loading, onRefreshDealers, onRefreshCustomers, onRefreshEquipment }: Props) {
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

  // Modal states
  const [showDealerModal, setShowDealerModal] = useState(false);
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [showEquipmentModal, setShowEquipmentModal] = useState(false);

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const dealSize = parseFloat(form.deal_size);
  const dealTypeMismatch =
    !isNaN(dealSize) && form.deal_size !== '' && (
      (dealSize >= 1_000_000 && form.deal_type === 'Flow') ||
      (dealSize <  1_000_000 && form.deal_type === 'Structured')
    );
  const dealTypeSuggestion = dealSize >= 1_000_000 ? 'Structured' : 'Flow';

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

  // Modal success handlers
  const handleNewDealer = async (dealer: any) => {
    if (onRefreshDealers) await onRefreshDealers();
    set('dealer_id', dealer.dealer_id);
  };

  const handleNewCustomer = async (customer: any) => {
    if (onRefreshCustomers) await onRefreshCustomers();
    set('customer_id', customer.customer_id);
  };

  const handleNewEquipment = async (equip: any) => {
    if (onRefreshEquipment) await onRefreshEquipment();
    set('equip_id', equip.equip_id);
  };

  const inputCls = "w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dll-primary focus:border-transparent";
  const labelCls = "text-xs font-semibold text-gray-600 uppercase tracking-wide";
  const addBtnCls = "ml-2 px-2 py-0.5 text-xs text-dll-primary hover:text-white hover:bg-dll-primary border border-dll-primary rounded font-medium cursor-pointer transition-colors";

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
            <span className={labelCls}>Dealer</span>
            <InfoTooltip text={TOOLTIPS.dealer} />
            <span data-testid="btn-add-dealer" className={addBtnCls} onClick={() => setShowDealerModal(true)}>+ Add New</span>
          </label>
          <select data-testid="select-dealer" className={inputCls} value={form.dealer_id} onChange={e => set('dealer_id', e.target.value)} required>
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
            <span className={labelCls}>Customer</span>
            <InfoTooltip text={TOOLTIPS.customer} />
            <span data-testid="btn-add-customer" className={addBtnCls} onClick={() => setShowCustomerModal(true)}>+ Add New</span>
          </label>
          <select data-testid="select-customer" className={inputCls} value={form.customer_id} onChange={e => set('customer_id', e.target.value)} required>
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
            <span className={labelCls}>Asset</span>
            <InfoTooltip text={TOOLTIPS.equipment} />
            <span data-testid="btn-add-equipment" className={addBtnCls} onClick={() => setShowEquipmentModal(true)}>+ Add New</span>
          </label>
          <select data-testid="select-equipment" className={inputCls} value={form.equip_id} onChange={e => set('equip_id', e.target.value)} required>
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
            <span className={labelCls}>Net Principal Amount</span>
            <InfoTooltip text={TOOLTIPS.dealSize} />
          </label>
          <input
            data-testid="input-deal-size"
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
            <select data-testid="select-term" className={inputCls} value={form.term_months} onChange={e => set('term_months', e.target.value)}>
              {[24, 36, 48, 60, 72, 84, 120].map(t => <option key={t} value={t}>{t} mo</option>)}
            </select>
          </div>
          <div>
            <label className="flex items-center mb-1">
              <span className={labelCls}>Deal Type</span>
              <InfoTooltip text={TOOLTIPS.dealType} />
            </label>
            <select data-testid="select-deal-type" className={inputCls} value={form.deal_type} onChange={e => set('deal_type', e.target.value)}>
              <option value="Flow">Flow (&lt;$1M)</option>
              <option value="Structured">Structured (&gt;$1M)</option>
            </select>
          </div>
        </div>

        {dealTypeMismatch && (
          <div className="flex items-start gap-2.5 px-3 py-2.5 bg-amber-50 border border-amber-200 rounded-md">
            <svg className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
            </svg>
            <div>
              <p className="text-xs font-semibold text-amber-800">Deal type mismatch</p>
              <p className="text-xs text-amber-700 mt-0.5">
                Based on the deal size, <span className="font-medium">{dealTypeSuggestion}</span> is the expected type.
                You can keep the override for testing.
              </p>
            </div>
          </div>
        )}

        {/* Advance Rate + Residual */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="flex items-center mb-1">
              <span className={labelCls}>Advance Rate</span>
              <InfoTooltip text={TOOLTIPS.advanceRate} />
            </label>
            <input data-testid="input-advance-rate" type="number" step="0.01" min="0.50" max="0.95" className={inputCls}
              value={form.advance_rate} onChange={e => set('advance_rate', e.target.value)} />
            <p className="text-xs text-gray-400 mt-0.5">{(parseFloat(form.advance_rate || '0') * 100).toFixed(0)}%</p>
          </div>
          <div>
            <label className="flex items-center mb-1">
              <span className={labelCls}>Residual Value</span>
              <InfoTooltip text={TOOLTIPS.residualValue} />
            </label>
            <input data-testid="input-residual-value" type="number" step="0.01" min="0.05" max="0.60" className={inputCls}
              value={form.residual_value} onChange={e => set('residual_value', e.target.value)} />
            <p className="text-xs text-gray-400 mt-0.5">{(parseFloat(form.residual_value || '0') * 100).toFixed(0)}%</p>
          </div>
        </div>

        <button
          data-testid="btn-run"
          type="submit"
          disabled={loading}
          className="w-full bg-dll-primary hover:bg-dll-primary-dark disabled:bg-gray-300 text-white font-semibold py-2.5 rounded-md text-sm transition-colors"
        >
          {loading ? 'Running Pipeline...' : 'Run Pricing Engine →'}
        </button>
      </form>

      {/* Add Entity Modals */}
      <AddDealerModal
        isOpen={showDealerModal}
        onClose={() => setShowDealerModal(false)}
        onSuccess={handleNewDealer}
      />
      <AddCustomerModal
        isOpen={showCustomerModal}
        onClose={() => setShowCustomerModal(false)}
        onSuccess={handleNewCustomer}
      />
      <AddEquipmentModal
        isOpen={showEquipmentModal}
        onClose={() => setShowEquipmentModal(false)}
        onSuccess={handleNewEquipment}
      />
    </div>
  );
}
