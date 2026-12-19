import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Building2, HardHat, Shield } from 'lucide-react';

export default function LoginChoicePage() {
  const portals = [
    {
      to: '/login/worker',
      icon: HardHat,
      title: 'Worker Login',
      desc: 'Access recommended daily wage jobs, track applications, and update your skills.',
      accent: 'bg-teal-50 text-teal-700 border-teal-200',
    },
    {
      to: '/login/employer',
      icon: Building2,
      title: 'Employer Login',
      desc: 'Post jobs, review applicants, accept/reject workers, and manage your listings.',
      accent: 'bg-navy-50 text-navy-800 border-navy-200',
    },
    {
      to: '/login/admin',
      icon: Shield,
      title: 'Admin Login',
      desc: 'Protected administrator portal for moderation, reports, and platform monitoring.',
      accent: 'bg-slate-100 text-slate-700 border-slate-300',
    },
  ];

  return (
    <div className="bg-slate-50 py-14 sm:py-20 min-h-[75vh]">
      <div className="kc-container max-w-4xl">
        <div className="text-center">
          <h1 className="kc-section-title">Welcome Back to KaamConnect</h1>
          <p className="kc-section-subtitle mx-auto">
            Choose your account portal to sign in securely.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {portals.map((p) => {
            const Icon = p.icon;
            return (
              <Link
                key={p.to}
                to={p.to}
                className="kc-card-hover group flex flex-col p-6"
              >
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${p.accent}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h2 className="mt-5 font-display text-xl font-bold text-navy-900">{p.title}</h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{p.desc}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-teal-700 group-hover:translate-x-1 transition-transform">
                  Continue <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            );
          })}
        </div>

        <p className="mt-8 text-center text-sm text-slate-600">
          Don’t have an account yet?{' '}
          <Link to="/register" className="font-bold text-teal-700 hover:underline">
            Register for free
          </Link>
        </p>
      </div>
    </div>
  );
}
