import React from 'react';

interface Props {
  score: number;
  flag:  'NONE' | 'SOFT' | 'HARD';
  size?: 'sm' | 'md' | 'lg';
}

export default function ConfidenceBadge({ score, flag, size = 'md' }: Props) {
  const color = flag === 'NONE' ? 'green' : flag === 'SOFT' ? 'yellow' : 'red';
  const label = flag === 'NONE' ? 'Auto-Approved' : flag === 'SOFT' ? 'Soft Review' : 'Hard Block';

  const colorMap = {
    green:  { bg: 'bg-green-50',  border: 'border-green-300',  text: 'text-green-800',  dot: 'bg-green-500'  },
    yellow: { bg: 'bg-yellow-50', border: 'border-yellow-300', text: 'text-yellow-800', dot: 'bg-yellow-500' },
    red:    { bg: 'bg-red-50',    border: 'border-red-300',    text: 'text-red-800',    dot: 'bg-red-500'    },
  };
  const c = colorMap[color];

  const sizeMap = {
    sm: { outer: 'px-2 py-1', score: 'text-lg font-bold', label: 'text-xs' },
    md: { outer: 'px-3 py-2', score: 'text-2xl font-bold', label: 'text-xs' },
    lg: { outer: 'px-4 py-3', score: 'text-3xl font-bold', label: 'text-sm' },
  };
  const s = sizeMap[size];

  return (
    <div className={`flex items-center gap-3 rounded-lg border ${c.bg} ${c.border} ${s.outer}`}>
      <div className={`w-3 h-3 rounded-full ${c.dot} flex-shrink-0`} />
      <div>
        <div className={`${s.score} ${c.text} leading-none`}>{score}%</div>
        <div className={`${s.label} ${c.text} font-medium mt-0.5`}>{label}</div>
      </div>
    </div>
  );
}
