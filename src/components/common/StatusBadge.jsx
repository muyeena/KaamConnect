import React from 'react';

const STATUS_STYLES = {
  pending: { bg: 'bg-amber-50 text-amber-700 border-amber-200', label: 'Pending', dot: 'bg-amber-500' },
  accepted: { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', label: 'Accepted', dot: 'bg-emerald-500' },
  rejected: { bg: 'bg-rose-50 text-rose-700 border-rose-200', label: 'Rejected', dot: 'bg-rose-500' },
  active: { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', label: 'Active', dot: 'bg-emerald-500' },
  closed: { bg: 'bg-slate-100 text-slate-700 border-slate-300', label: 'Closed', dot: 'bg-slate-500' },
  expired: { bg: 'bg-orange-50 text-orange-700 border-orange-200', label: 'Expired', dot: 'bg-orange-500' },
  available: { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', label: 'Available Now', dot: 'bg-emerald-500' },
  busy: { bg: 'bg-amber-50 text-amber-700 border-amber-200', label: 'Currently Engaged', dot: 'bg-amber-500' },
  weekends: { bg: 'bg-sky-50 text-sky-700 border-sky-200', label: 'Weekends Only', dot: 'bg-sky-500' },
  open: { bg: 'bg-rose-50 text-rose-700 border-rose-200', label: 'Open', dot: 'bg-rose-500' },
  resolved: { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', label: 'Resolved', dot: 'bg-emerald-500' },
  dismissed: { bg: 'bg-slate-100 text-slate-600 border-slate-200', label: 'Dismissed', dot: 'bg-slate-400' },
  blocked: { bg: 'bg-rose-50 text-rose-700 border-rose-200', label: 'Blocked', dot: 'bg-rose-600' },
};

export default function StatusBadge({ status, customLabel }) {
  const key = String(status || 'pending').toLowerCase();
  const s = STATUS_STYLES[key] || STATUS_STYLES.pending;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${s.bg}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {customLabel || s.label}
    </span>
  );
}
