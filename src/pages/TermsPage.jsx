import React from 'react';

export default function TermsPage() {
  return (
    <div className="bg-slate-50 py-14 sm:py-16">
      <div className="kc-container max-w-3xl">
        <div className="kc-card p-7 sm:p-10 space-y-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-teal-700">Legal</p>
            <h1 className="mt-1 font-display text-3xl font-extrabold text-navy-900">
              Terms & Conditions
            </h1>
            <p className="mt-1 text-xs text-slate-500">Last updated: December 2026</p>
          </div>

          <section className="space-y-2 text-sm leading-relaxed text-slate-700">
            <h2 className="font-display text-lg font-bold text-navy-900">1. Marketplace Role</h2>
            <p>
              KaamConnect is a community job-discovery and skill-matching portal. We connect local
              workers and employers directly but are not an employment agency or payroll provider.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-slate-700">
            <h2 className="font-display text-lg font-bold text-navy-900">2. Honest Listings & Conduct</h2>
            <p>
              Employers must post genuine jobs with accurate location, working hours, and fair daily
              wage terms. Fraudulent, abusive, or misleading listings will be removed and offending
              accounts may be blocked by administrators.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-slate-700">
            <h2 className="font-display text-lg font-bold text-navy-900">3. No Registration Fees</h2>
            <p>
              Workers must never be charged fees to apply for jobs posted on KaamConnect. If an
              employer requests upfront payment, please use the Report Listing button immediately.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-slate-700">
            <h2 className="font-display text-lg font-bold text-navy-900">4. Wages & Workplace Safety</h2>
            <p>
              Both parties should confirm wage amounts, payment timing (daily/weekly, cash/UPI),
              working hours, and safety gear before beginning work.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
