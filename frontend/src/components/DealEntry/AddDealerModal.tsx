import React, { useState } from 'react';
import Modal from '../shared/Modal';
import { api, DealerCreate } from '../../services/api';

const SEGMENTS = [
  'Agriculture',
  'Construction',
  'Healthcare',
  'Technology',
  'Transportation',
  'Clean Energy',
  'Office Equipment',
  'Manufacturing',
];

const REGIONS = [
  'Northeast',
  'Southeast',
  'Midwest',
  'Central',
  'Southwest',
  'West',
];

interface MLPrediction {
  predicted_tier: string;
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
  onSuccess: (dealer: any) => void;
}

export default function AddDealerModal({ isOpen, onClose, onSuccess }: Props) {
  const [form, setForm] = useState<DealerCreate>({
    name: '',
    segment: '',
    region: '',
    yrs_relationship: 1,
    portfolio_volume_m: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mlResult, setMlResult] = useState<MLPrediction | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [createdDealer, setCreatedDealer] = useState<any>(null);

  const set = (k: keyof DealerCreate, v: string | number) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      const newDealer = await api.createDealer(form);
      setCreatedDealer(newDealer);
      setMlResult(newDealer.ml_prediction);
      setShowResult(true);
    } catch (err: any) {
      setError(err.message || 'Failed to create dealer');
    } finally {
      setLoading(false);
    }
  };

  const handleDone = () => {
    if (createdDealer) {
      onSuccess(createdDealer);
    }
    onClose();
    // Reset form
    setForm({ name: '', segment: '', region: '', yrs_relationship: 1, portfolio_volume_m: 0 });
    setMlResult(null);
    setShowResult(false);
    setCreatedDealer(null);
  };

  const inputCls = "w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dll-orange focus:border-transparent";
  const labelCls = "text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1 block";

  const tierColors: Record<string, string> = {
    'Tier 1': 'bg-emerald-100 text-emerald-800 border-emerald-300',
    'Tier 2': 'bg-amber-100 text-amber-800 border-amber-300',
    'Tier 3': 'bg-rose-100 text-rose-800 border-rose-300',
  };

  // Show ML result screen
  if (showResult && mlResult) {
    return (
      <Modal isOpen={isOpen} onClose={handleDone} title="✓ Dealer Created">
        <div className="space-y-4">
          {/* Success Message */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-3">
            <div className="flex items-center gap-2 text-emerald-700">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="font-medium">{createdDealer?.name}</span>
              <span className="text-sm">({createdDealer?.dealer_id})</span>
            </div>
          </div>

          {/* ML Prediction Card */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
                XGBoost ML Classification
              </span>
            </div>

            {/* Tier Badge */}
            <div className="flex items-center justify-between mb-3">
              <span className={`px-3 py-1 rounded-full text-sm font-bold border ${tierColors[mlResult.predicted_tier] || 'bg-gray-100'}`}>
                {mlResult.predicted_tier}
              </span>
              <span className="text-sm text-gray-600">
                Confidence: <span className="font-bold text-blue-700">{(mlResult.confidence * 100).toFixed(1)}%</span>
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
      title="Add New Dealer"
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
            data-testid="modal-dealer-save"
            type="submit"
            form="dealer-form"
            disabled={loading}
            className="px-4 py-2 text-sm bg-dll-red text-white rounded-md hover:bg-red-700 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Creating...' : 'Create Dealer'}
          </button>
        </div>
      }
    >
      <form id="dealer-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2 rounded">
            {error}
          </div>
        )}

        {/* Name - Required */}
        <div>
          <label className={labelCls}>
            Dealer Name <span className="text-red-500">*</span>
          </label>
          <input
            data-testid="modal-dealer-name"
            type="text"
            className={inputCls}
            placeholder="e.g. Premium Equipment Co"
            value={form.name}
            onChange={e => set('name', e.target.value)}
            required
          />
        </div>

        {/* Segment - Required */}
        <div>
          <label className={labelCls}>
            Segment <span className="text-red-500">*</span>
          </label>
          <select
            data-testid="modal-dealer-segment"
            className={inputCls}
            value={form.segment}
            onChange={e => set('segment', e.target.value)}
            required
          >
            <option value="">Select segment...</option>
            {SEGMENTS.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {/* Region - Required */}
        <div>
          <label className={labelCls}>
            Region <span className="text-red-500">*</span>
          </label>
          <select
            data-testid="modal-dealer-region"
            className={inputCls}
            value={form.region}
            onChange={e => set('region', e.target.value)}
            required
          >
            <option value="">Select region...</option>
            {REGIONS.map(r => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>

        {/* Optional Fields */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Years Relationship</label>
            <input
              type="number"
              className={inputCls}
              min="0"
              value={form.yrs_relationship}
              onChange={e => set('yrs_relationship', parseInt(e.target.value) || 0)}
            />
          </div>
          <div>
            <label className={labelCls}>Portfolio Volume ($M)</label>
            <input
              type="number"
              className={inputCls}
              min="0"
              step="0.1"
              value={form.portfolio_volume_m}
              onChange={e => set('portfolio_volume_m', parseFloat(e.target.value) || 0)}
            />
          </div>
        </div>

        {/* ML Classification Note */}
        <div className="bg-blue-50 border border-blue-200 rounded-md px-3 py-2">
          <div className="flex items-center gap-2 text-blue-700 text-xs">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>
              <strong>XGBoost ML:</strong> Tier will be auto-classified with SHAP explainability
            </span>
          </div>
        </div>

      </form>
    </Modal>
  );
}
