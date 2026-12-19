import React from 'react';
import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ label = 'Loading...', fullScreen = false }) {
  const inner = (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
      <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
      <p className="text-sm font-medium text-slate-600">{label}</p>
    </div>
  );

  if (fullScreen) {
    return <div className="flex min-h-[60vh] items-center justify-center">{inner}</div>;
  }
  return inner;
}

export function CardSkeleton({ count = 3 }) {
  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="kc-card animate-pulse p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="h-5 w-2/3 rounded-lg bg-slate-200" />
            <div className="h-6 w-16 rounded-full bg-slate-200" />
          </div>
          <div className="mt-3 h-4 w-1/2 rounded-lg bg-slate-100" />
          <div className="mt-5 space-y-2">
            <div className="h-3.5 w-full rounded bg-slate-100" />
            <div className="h-3.5 w-4/5 rounded bg-slate-100" />
          </div>
          <div className="mt-5 flex gap-2">
            <div className="h-6 w-16 rounded-full bg-slate-100" />
            <div className="h-6 w-20 rounded-full bg-slate-100" />
          </div>
          <div className="mt-6 flex gap-3">
            <div className="h-10 flex-1 rounded-xl bg-slate-200" />
            <div className="h-10 flex-1 rounded-xl bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}
