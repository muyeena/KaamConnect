import React, { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { isFirebaseConfigured } from '../../firebase/config';

export default function ConfigBanner() {
  const [dismissed, setDismissed] = useState(false);

  if (isFirebaseConfigured || dismissed) return null;

  return (
    <div className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-950 sm:text-sm">
      <div className="kc-container flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
          <p className="leading-snug">
            <span className="font-semibold">Demo Showcase Mode:</span> Firebase credentials are not
            configured yet. Public listings and worker profiles shown below are clearly marked{' '}
            <span className="font-semibold">sample demo data</span>. Add{' '}
            <code className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold">
              VITE_FIREBASE_*
            </code>{' '}
            keys in <code className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px]">.env</code> to
            enable live login and database saving.
          </p>
        </div>
        <button
          onClick={() => setDismissed(true)}
          aria-label="Dismiss notice"
          className="rounded-lg p-1 text-amber-700 transition hover:bg-amber-200/60"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
