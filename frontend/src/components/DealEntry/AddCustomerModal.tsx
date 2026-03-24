import React, { useState } from 'react';
import Modal from '../shared/Modal';
import { api, CustomerCreate } from '../../services/api';

const CREDIT_RATINGS = ['AAA', 'AA', 'A', 'BBB', 'BB', 'B'];

const INDUSTRIES = [
  'Agriculture',
  'Construction',
  'Healthcare',
  'Technology',
  'Transportation',
  'Clean Energy',
  'Office Equipment',
  'Manufacturing',
  'Retail',
  'Financial Services',
];

interface MLPrediction {
  predicted_credit_rating: string;
  confidence: number;
  explanation: string;
  top_factors: Array<{
    feature: string;
    value: number;
    shap_value?: number;
    impact: string;
  }>;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (customer: any) => void;
}

export default function AddCustomerModal({ isOpen, onClose, onSuccess }: Props) {
  const [form, setForm] = useState<CustomerCreate>({
    name: '',
    credit_rating: '',  // Optional - ML will predict if empty
    industry: '',
    annual_revenue_m: 0,
    yrs_in_business: 1,
    existing_dll_exposure_m: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mlResult, setMlResult] = useState<MLPrediction | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [createdCustomer, setCreatedCustomer] = useState<any>(null);
  const [useMLPrediction, setUseMLPrediction] = useState(true);

  const set = (k: keyof CustomerCreate, v: string | number) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      // If using ML prediction, don't send credit_rating - omit it entirely
      const { credit_rating, ...baseData } = form;
      const submitData = useMLPrediction ? baseData : form;
      
      const newCustomer = await api.createCustomer(submitData);
      setCreatedCustomer(newCustomer);
      setMlResult(newCustomer.ml_prediction);
      setShowResult(true);
    } catch (err: any) {
      setError(err.message || 'Failed to create customer');
    } finally {
      setLoading(false);
    }
  };

  const handleDone = () => {
    if (createdCustomer) {
      onSuccess(createdCustomer);
    }
    onClose();
    // Reset form
    setForm({ name: '', credit_rating: '', industry: '', annual_revenue_m: 0, yrs_in_business: 1, existing_dll_exposure_m: 0 });
    setMlResult(null);
    setShowResult(false);
    setCreatedCustomer(null);
    setUseMLPrediction(true);
  };

  const inputCls = "w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dll-orange focus:border-transparent";
  const labelCls = "text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1 block";

  const ratingColors: Record<string, string> = {
    'AAA': 'bg-emerald-100 text-emerald-800 border-emerald-300',
    'AA': 'bg-emerald-100 text-emerald-700 border-emerald-200',
    'A': 'bg-blue-100 text-blue-800 border-blue-300',
    'BBB': 'bg-amber-100 text-amber-800 border-amber-300',
    'BB': 'bg-orange-100 text-orange-800 border-orange-300',
    'B': 'bg-rose-100 text-rose-800 border-rose-300',
  };

  // Show ML result screen
  if (showResult && mlResult) {
    return (
      <Modal isOpen={isOpen} onClose={handleDone} title="✓ Customer Created">
        <div className="space-y-4">
          {/* Success Message */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-3">
            <div className="flex items-center gap-2 text-emerald-700">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="font-medium">{createdCustomer?.name}</span>
              <span className="text-sm">({createdCustomer?.customer_id})</span>
            </div>
          </div>

          {/* ML Prediction Card */}
          <div className="bg-gradient-to-br from-purple-50 to-indigo-50 border border-purple-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs font-bold text-purple-600 uppercase tracking-wider">
                XGBoost ML Credit Classification
              </span>
            </div>

            {/* Credit Rating Badge */}
            <div className="flex items-center justify-between mb-3">
              <span className={`px-3 py-1 rounded-full text-sm font-bold border ${ratingColors[mlResult.predicted_credit_rating] || 'bg-gray-100'}`}>
                {mlResult.predicted_credit_rating}
              </span>
              <span className="text-sm text-gray-600">
                Confidence: <span className="font-bold text-purple-700">{(mlResult.confidence * 100).toFixed(1)}%</span>
              </span>
            </div>

            {/* SHAP Explanation */}
            <div className="bg-white/60 rounded-md p-3 mb-3">
              <div className="text-xs font-semibold text-gray-500 uppercase mb-1">SHAP Explanation</div>
              <p className="text-sm text-gray-700">{mlResult.explanation}</p>
            </div>

            {/* Top Contributing Factors */}
            <div className="bg-white/60 rounded-md p-3">
              <div className="text-xs font-semibold text-gray-500 uppercase mb-2">Top Contributing Factors</div>
              <div className="space-y-1">
                {mlResult.top_factors?.slice(0, 4).map((factor, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs">
                    <span className="text-gray-600">{factor.feature.replace(/_/g, ' ')}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono">{typeof factor.value === 'number' ? factor.value.toFixed(2) : factor.value}</span>
                      <span className={`w-2 h-2 rounded-full ${factor.impact === 'positive' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Done Button */}
          <div className="flex justify-end pt-2">
            <button
              onClick={handleDone}
              className="px-6 py-2 text-sm bg-dll-red text-white rounded-md hover:bg-red-700 transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Customer"
      footer={
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
          >
            Cancel
          </button>
          <button
            data-testid="modal-customer-save"
            type="submit"
            form="customer-form"
            disabled={loading}
            className="px-4 py-2 text-sm bg-dll-red text-white rounded-md hover:bg-red-700 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Creating...' : 'Create Customer'}
          </button>
        </div>
      }
    >
      <form id="customer-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2 rounded">
            {error}
          </div>
        )}

        {/* Name - Required */}
        <div>
          <label className={labelCls}>
            Customer Name <span className="text-red-500">*</span>
          </label>
          <input
            data-testid="modal-customer-name"
            type="text"
            className={inputCls}
            placeholder="e.g. Acme Corporation"
            value={form.name}
            onChange={e => set('name', e.target.value)}
            required
          />
        </div>

        {/* Industry - Required */}
        <div>
          <label className={labelCls}>
            Industry <span className="text-red-500">*</span>
          </label>
          <select
            data-testid="modal-customer-industry"
            className={inputCls}
            value={form.industry}
            onChange={e => set('industry', e.target.value)}
            required
          >
            <option value="">Select industry...</option>
            {INDUSTRIES.map(i => (
              <option key={i} value={i}>{i}</option>
            ))}
          </select>
        </div>

        {/* ML Prediction Toggle */}
        <div className="bg-purple-50 border border-purple-200 rounded-md p-3">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              data-testid="modal-customer-ml-toggle"
              type="checkbox"
              checked={useMLPrediction}
              onChange={e => setUseMLPrediction(e.target.checked)}
              className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
            />
            <span className="text-sm text-purple-700">
              <strong>Use XGBoost ML</strong> to auto-predict credit rating
            </span>
          </label>
        </div>

        {/* Credit Rating - Optional when ML is enabled */}
        {!useMLPrediction && (
          <div>
            <label className={labelCls}>
              Credit Rating <span className="text-red-500">*</span>
            </label>
            <select
              data-testid="modal-customer-rating"
              className={inputCls}
              value={form.credit_rating}
              onChange={e => set('credit_rating', e.target.value)}
              required={!useMLPrediction}
            >
              <option value="">Select rating...</option>
              {CREDIT_RATINGS.map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
        )}

        {/* Financial Fields - Important for ML */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>
              Annual Revenue ($M) {useMLPrediction && <span className="text-purple-600">★</span>}
            </label>
            <input
              type="number"
              className={inputCls}
              min="0"
              step="0.1"
              value={form.annual_revenue_m}
              onChange={e => set('annual_revenue_m', parseFloat(e.target.value) || 0)}
            />
          </div>
          <div>
            <label className={labelCls}>
              Years in Business {useMLPrediction && <span className="text-purple-600">★</span>}
            </label>
            <input
              type="number"
              className={inputCls}
              min="0"
              value={form.yrs_in_business}
              onChange={e => set('yrs_in_business', parseInt(e.target.value) || 0)}
            />
          </div>
        </div>

        <div>
          <label className={labelCls}>
            Existing DLL Exposure ($M) {useMLPrediction && <span className="text-purple-600">★</span>}
          </label>
          <input
            type="number"
            className={inputCls}
            min="0"
            step="0.1"
            value={form.existing_dll_exposure_m}
            onChange={e => set('existing_dll_exposure_m', parseFloat(e.target.value) || 0)}
          />
        </div>

        {useMLPrediction && (
          <div className="text-xs text-purple-600 flex items-center gap-1">
            <span className="text-purple-600">★</span> Fields used by ML model for credit prediction
          </div>
        )}

      </form>
    </Modal>
  );
}
