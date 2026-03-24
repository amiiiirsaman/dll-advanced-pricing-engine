import { useState } from 'react';

interface BedrockLogEntry {
  agent: string;
  model: string;
  input_tokens: number;
  output_tokens: number;
  latency_ms: number;
  status: 'success' | 'error';
  error?: string;
}

interface Props {
  logs: BedrockLogEntry[];
}

export default function BedrockLogsPanel({ logs }: Props) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!logs || logs.length === 0) {
    return null;
  }

  // Calculate totals
  const totalInputTokens = logs.reduce((sum, log) => sum + (log.input_tokens || 0), 0);
  const totalOutputTokens = logs.reduce((sum, log) => sum + (log.output_tokens || 0), 0);
  const totalLatency = logs.reduce((sum, log) => sum + (log.latency_ms || 0), 0);
  const successCount = logs.filter(log => log.status === 'success').length;
  const errorCount = logs.filter(log => log.status === 'error').length;

  // Get unique model name
  const modelName = logs[0]?.model || 'Unknown';

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
      {/* Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-purple-50 to-transparent hover:from-purple-100 transition-colors"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-purple-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
            </svg>
            <h3 className="text-sm font-semibold text-purple-800">Bedrock API Calls</h3>
            <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full font-medium">
              {logs.length} calls
            </span>
            {errorCount > 0 && (
              <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium">
                {errorCount} error{errorCount > 1 ? 's' : ''}
              </span>
            )}
          </div>
          <div className="flex items-center gap-4">
            <div className="text-xs text-gray-500">
              <span className="font-medium text-gray-700">{totalInputTokens.toLocaleString()}</span> in / 
              <span className="font-medium text-gray-700"> {totalOutputTokens.toLocaleString()}</span> out tokens
            </div>
            <svg 
              className={`w-4 h-4 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </button>

      {/* Summary Stats */}
      <div className="px-4 py-2 bg-gray-50 border-b border-gray-100 grid grid-cols-4 gap-4 text-xs">
        <div>
          <span className="text-gray-500">Model</span>
          <p className="font-medium text-gray-800 truncate" title={modelName}>
            {modelName.includes('/') ? modelName.split('/').pop() : modelName}
          </p>
        </div>
        <div>
          <span className="text-gray-500">Total Tokens</span>
          <p className="font-medium text-gray-800">{(totalInputTokens + totalOutputTokens).toLocaleString()}</p>
        </div>
        <div>
          <span className="text-gray-500">Total Latency</span>
          <p className="font-medium text-gray-800">{(totalLatency / 1000).toFixed(2)}s</p>
        </div>
        <div>
          <span className="text-gray-500">Success Rate</span>
          <p className={`font-medium ${errorCount > 0 ? 'text-amber-600' : 'text-green-600'}`}>
            {Math.round((successCount / logs.length) * 100)}%
          </p>
        </div>
      </div>

      {/* Detailed Log Table */}
      {isExpanded && (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-4 py-2 text-left font-semibold text-gray-600">Agent</th>
                <th className="px-4 py-2 text-right font-semibold text-gray-600">Input</th>
                <th className="px-4 py-2 text-right font-semibold text-gray-600">Output</th>
                <th className="px-4 py-2 text-right font-semibold text-gray-600">Latency</th>
                <th className="px-4 py-2 text-center font-semibold text-gray-600">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {logs.map((log, idx) => (
                <tr key={idx} className={log.status === 'error' ? 'bg-red-50' : 'hover:bg-gray-50'}>
                  <td className="px-4 py-2 font-medium text-gray-800">
                    <div className="flex items-center gap-2">
                      {log.agent.includes('Scenario') && (
                        <span className="text-xs bg-blue-100 text-blue-700 px-1 py-0.5 rounded">⚡</span>
                      )}
                      {log.agent}
                    </div>
                  </td>
                  <td className="px-4 py-2 text-right text-gray-600">
                    {log.input_tokens?.toLocaleString() || '—'}
                  </td>
                  <td className="px-4 py-2 text-right text-gray-600">
                    {log.output_tokens?.toLocaleString() || '—'}
                  </td>
                  <td className="px-4 py-2 text-right text-gray-600">
                    {log.latency_ms}ms
                  </td>
                  <td className="px-4 py-2 text-center">
                    {log.status === 'success' ? (
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-green-100">
                        <svg className="w-3 h-3 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </span>
                    ) : (
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-red-100" title={log.error}>
                        <svg className="w-3 h-3 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-gray-50 border-t border-gray-200">
              <tr className="font-semibold text-gray-800">
                <td className="px-4 py-2">Total ({logs.length} calls)</td>
                <td className="px-4 py-2 text-right">{totalInputTokens.toLocaleString()}</td>
                <td className="px-4 py-2 text-right">{totalOutputTokens.toLocaleString()}</td>
                <td className="px-4 py-2 text-right">{totalLatency.toLocaleString()}ms</td>
                <td className="px-4 py-2 text-center text-green-600">{successCount}/{logs.length}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}
