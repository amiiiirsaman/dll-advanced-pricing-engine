import React, { useState, useEffect } from 'react';
import { api, HITLQueueItem } from '../services/api';
import ConfidenceBadge from '../components/shared/ConfidenceBadge';

export default function HITLQueue() {
  const [queue, setQueue]     = useState<HITLQueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<HITLQueueItem | null>(null);
  const [action, setAction]   = useState<'APPROVE' | 'REJECT' | 'MODIFY'>('APPROVE');
  const [reason, setReason]   = useState('');
  const [newRate, setNewRate] = useState('');
  const [submitted, setSubmitted] = useState<string[]>([]);

  useEffect(() => {
    api.getHITLQueue()
      .then(r => setQueue(r.queue))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async () => {
    if (!selected || reason.trim().length < 10) return;
    await api.submitHITLAction({
      deal_id:        selected.deal_id,
      analyst_id:     'analyst@dll.com',
      action,
      override_reason: reason,
      new_rate:       newRate ? parseFloat(newRate) : undefined,
    });
    setSubmitted(s => [...s, selected.deal_id]);
    setSelected(null);
    setReason('');
    setNewRate('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">HITL Review Queue</h1>
        <p className="text-sm text-gray-500 mt-0.5">Deals flagged by the AI confidence engine for human analyst review</p>
      </div>

      {loading && <p className="text-sm text-gray-500">Loading queue...</p>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {queue.map(item => {
          const done = submitted.includes(item.deal_id);
          return (
            <div
              key={item.deal_id}
              onClick={() => !done && setSelected(item)}
              className={`bg-white rounded-lg border p-5 cursor-pointer transition-all ${
                done ? 'opacity-50 cursor-default' : 'hover:border-dll-orange hover:shadow-md'
              } ${selected?.deal_id === item.deal_id ? 'border-dll-orange ring-1 ring-dll-orange' : 'border-gray-200'}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-sm font-bold text-gray-900">{item.deal_id}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{item.deal_type} · ${Number(item.deal_size).toLocaleString()}</p>
                </div>
                <ConfidenceBadge score={item.confidence_score} flag={item.hitl_flag as any} size="sm" />
              </div>
              <p className="text-xs text-gray-600 italic">{item.demo_note}</p>
              <div className="mt-3 flex gap-4 text-xs text-gray-500">
                <span>Rate: <strong>{(item.all_in_rate * 100).toFixed(2)}%</strong></span>
                <span>Margin: <strong>{item.margin_bps} bps</strong></span>
                <span>Status: <strong className={item.hitl_flag === 'HARD' ? 'text-red-600' : 'text-yellow-600'}>{item.deal_status}</strong></span>
              </div>
              {done && <p className="mt-2 text-xs text-green-600 font-semibold">✓ Review submitted</p>}
            </div>
          );
        })}
      </div>

      {/* Action Panel */}
      {selected && (
        <div className="bg-white rounded-lg border border-dll-orange shadow-lg p-6">
          <h3 className="text-sm font-bold text-gray-800 mb-4">Review: {selected.deal_id}</h3>
          <div className="grid grid-cols-3 gap-3 mb-4">
            {(['APPROVE', 'REJECT', 'MODIFY'] as const).map(a => (
              <button
                key={a}
                onClick={() => setAction(a)}
                className={`py-2 rounded-md text-sm font-semibold border transition-colors ${
                  action === a
                    ? a === 'APPROVE' ? 'bg-green-600 text-white border-green-600'
                    : a === 'REJECT'  ? 'bg-red-600 text-white border-red-600'
                    : 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-600 border-gray-300 hover:border-gray-400'
                }`}
              >
                {a}
              </button>
            ))}
          </div>
          {action === 'MODIFY' && (
            <input
              type="number" step="0.001" placeholder="New all-in rate (e.g. 0.0680)"
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm mb-3"
              value={newRate} onChange={e => setNewRate(e.target.value)}
            />
          )}
          <textarea
            rows={3}
            placeholder="Analyst override reason (required, min 10 characters)..."
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm mb-3 resize-none"
            value={reason} onChange={e => setReason(e.target.value)}
          />
          <div className="flex gap-3">
            <button
              onClick={handleSubmit}
              disabled={reason.trim().length < 10}
              className="flex-1 bg-dll-navy hover:bg-blue-900 disabled:bg-gray-300 text-white font-semibold py-2 rounded-md text-sm transition-colors"
            >
              Submit Review
            </button>
            <button onClick={() => setSelected(null)} className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50">
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
