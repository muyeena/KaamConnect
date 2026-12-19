import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Building2, CheckCircle2, HardHat } from 'lucide-react';

export default function RegisterChoicePage() {
  return (
    <div className="bg-slate-50 py-14 sm:py-20 min-h-[75vh]">
      <div className="kc-container max-w-4xl">
        <div className="text-center">
          <h1 className="kc-section-title">Create Your KaamConnect Account</h1>
          <p className="kc-section-subtitle mx-auto">
            Select how you want to use KaamConnect. It takes less than 2 minutes.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <Link
            to="/register/worker"
            className="kc-card-hover group flex flex-col border-2 border-transparent hover:border-teal-400 p-7"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 border border-teal-200">
              <HardHat className="h-7 w-7" />
            </div>
            <h2 className="mt-5 font-display text-2xl font-bold text-navy-900">
              I’m a Worker Looking for Jobs
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Free forever. Showcase your trade skills and get matched with fair-wage local work.
            </p>
            <ul className="mt-5 space-y-2 text-sm text-slate-700">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-teal-600" />
                Register with mobile number (email optional)
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-teal-600" />
                Smart job match percentages
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-teal-600" />
                One-tap apply & privacy controls
              </li>
            </ul>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-teal-700 group-hover:translate-x-1 transition-transform">
              Register as Worker <ArrowRight className="h-4 w-4" />
            </span>
          </Link>

          <Link
            to="/register/employer"
            className="kc-card-hover group flex flex-col border-2 border-transparent hover:border-navy-400 p-7"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-50 text-navy-800 border border-navy-200">
              <Building2 className="h-7 w-7" />
            </div>
            <h2 className="mt-5 font-display text-2xl font-bold text-navy-900">
              I’m an Employer Hiring Workers
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Post daily wage openings and connect directly with skilled local workers.
            </p>
            <ul className="mt-5 space-y-2 text-sm text-slate-700">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-navy-700" />
                Post, edit, close & manage jobs
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-navy-700" />
                Browse skilled workers directory
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-navy-700" />
                Accept or reject applicants with alerts
              </li>
            </ul>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-navy-900 group-hover:translate-x-1 transition-transform">
              Register as Employer <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        </div>

        <p className="mt-8 text-center text-sm text-slate-600">
          Already registered?{' '}
          <Link to="/login" className="font-bold text-teal-700 hover:underline">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}
