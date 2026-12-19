import React from 'react';

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-slate-50 py-14 sm:py-16">
      <div className="kc-container max-w-3xl">
        <div className="kc-card p-7 sm:p-10 space-y-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-teal-700">Legal</p>
            <h1 className="mt-1 font-display text-3xl font-extrabold text-navy-900">
              Privacy Policy
            </h1>
            <p className="mt-1 text-xs text-slate-500">Last updated: December 2026</p>
          </div>

          <section className="space-y-2 text-sm leading-relaxed text-slate-700">
            <h2 className="font-display text-lg font-bold text-navy-900">1. Information We Collect</h2>
            <p>
              KaamConnect collects only the information needed to connect daily wage workers with
              local employers: name, mobile number, optional email address, town/village location,
              skills, experience, expected daily wage, and job listing details.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-slate-700">
            <h2 className="font-display text-lg font-bold text-navy-900">2. Worker Privacy Controls</h2>
            <p>
              Workers decide whether their profile appears in the public Find Workers directory and
              whether their phone number or email address is displayed publicly. Account passwords
              are handled securely by Firebase Authentication and are never stored in plain text.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-slate-700">
            <h2 className="font-display text-lg font-bold text-navy-900">3. How Data Is Protected</h2>
            <p>
              Cloud Firestore security rules enforce strict role-based access control: sensitive
              account metadata is readable only by the account owner and authorized administrators.
              Workers can edit only their own profiles, and employers can manage only their own
              job postings and applications.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-slate-700">
            <h2 className="font-display text-lg font-bold text-navy-900">4. AI Recommendations</h2>
            <p>
              When optional server-side AI recommendations are enabled, only non-identifying job
              preference data (skills, category, town, wage expectation, and years of experience)
              is sent. Personal phone numbers and emails are never shared with external AI APIs.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
