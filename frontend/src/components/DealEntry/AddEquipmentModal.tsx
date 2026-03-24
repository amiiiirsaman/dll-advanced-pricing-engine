import React, { useState } from 'react';
import Modal from '../shared/Modal';
import { api, EquipmentCreate } from '../../services/api';

const ASSET_CLASSES = [
  'Agricultural Machinery',
  'Heavy Construction',
  'Medical Imaging',
  'IT Infrastructure',
  'Commercial Transport',
  'Renewable Energy',
  'Production Print',
  'Manufacturing Equipment',
  'Material Handling',
  'HVAC Systems',
];

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (equipment: any) => void;
}

export default function AddEquipmentModal({ isOpen, onClose, onSuccess }: Props) {
  const [form, setForm] = useState<EquipmentCreate>({
    name: '',
    manufacturer: '',
    asset_class: '',
    useful_life_yrs: 10,
    residual_benchmark: 0.25,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (k: keyof EquipmentCreate, v: string | number) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      const newEquipment = await api.createEquipment(form);
      onSuccess(newEquipment);
      onClose();
      // Reset form
      setForm({ name: '', manufacturer: '', asset_class: '', useful_life_yrs: 10, residual_benchmark: 0.25 });
    } catch (err: any) {
      setError(err.message || 'Failed to create equipment');
    } finally {
      setLoading(false);
    }
  };

  const inputCls = "w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dll-orange focus:border-transparent";
  const labelCls = "text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1 block";

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Equipment"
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
            data-testid="modal-equip-save"
            type="submit"
            form="equipment-form"
            disabled={loading}
            className="px-4 py-2 text-sm bg-dll-red text-white rounded-md hover:bg-red-700 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Creating...' : 'Create Equipment'}
          </button>
        </div>
      }
    >
      <form id="equipment-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2 rounded">
            {error}
          </div>
        )}

        {/* Name - Required */}
        <div>
          <label className={labelCls}>
            Equipment Name <span className="text-red-500">*</span>
          </label>
          <input
            data-testid="modal-equip-name"
            type="text"
            className={inputCls}
            placeholder="e.g. Caterpillar D9 Bulldozer"
            value={form.name}
            onChange={e => set('name', e.target.value)}
            required
          />
        </div>

        {/* Manufacturer - Required */}
        <div>
          <label className={labelCls}>
            Manufacturer <span className="text-red-500">*</span>
          </label>
          <input
            data-testid="modal-equip-manufacturer"
            type="text"
            className={inputCls}
            placeholder="e.g. Caterpillar"
            value={form.manufacturer}
            onChange={e => set('manufacturer', e.target.value)}
            required
          />
        </div>

        {/* Asset Class - Required */}
        <div>
          <label className={labelCls}>
            Asset Class <span className="text-red-500">*</span>
          </label>
          <select
            data-testid="modal-equip-asset-class"
            className={inputCls}
            value={form.asset_class}
            onChange={e => set('asset_class', e.target.value)}
            required
          >
            <option value="">Select asset class...</option>
            {ASSET_CLASSES.map(a => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </div>

        {/* Optional Fields */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Useful Life (Years)</label>
            <input
              type="number"
              className={inputCls}
              min="1"
              max="50"
              value={form.useful_life_yrs}
              onChange={e => set('useful_life_yrs', parseInt(e.target.value) || 10)}
            />
          </div>
          <div>
            <label className={labelCls}>Residual Benchmark (%)</label>
            <input
              type="number"
              className={inputCls}
              min="0"
              max="100"
              step="1"
              value={Math.round((form.residual_benchmark || 0.25) * 100)}
              onChange={e => set('residual_benchmark', (parseFloat(e.target.value) || 25) / 100)}
            />
          </div>
        </div>

      </form>
    </Modal>
  );
}
