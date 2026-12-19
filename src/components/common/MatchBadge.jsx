import React from 'react';
import { Sparkles } from 'lucide-react';

export default function MatchBadge({ percentage, size = 'sm' }) {
  if (percentage === null || percentage === undefined) return null;
  const pct = Math.max(0, Math.min(100, Math.round(Number(percentage))));

  let tone = 'bg-slate-100 text-slate-700 border-slate-200';
  if (pct >= 85) tone = 'bg-emerald-50 text-emerald-700 border-emerald-200';
  else if (pct >= 70) tone = 'bg-teal-50 text-teal-700 border-teal-200';
  else if (pct >= 50) tone = 'bg-amber-50 text-amber-700 border-amber-200';

  const pad = size === 'md' ? 'px-3.5 py-1.5 text-sm' : 'px-2.5 py-1 text-xs';

  return (
    <span className={`inline-flex items-center gap-1 rounded-full border font-bold ${tone} ${pad}`}>
      <Sparkles className={size === 'md' ? 'h-3.5 w-3.5' : 'h-3 w-3'} />
      {pct}% Match
    </span>
  );
}
