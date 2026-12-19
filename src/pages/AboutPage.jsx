import React from 'react';
import { Link } from 'react-router-dom';
import { Award, HeartHandshake, ShieldCheck, Sparkles, Target, Users } from 'lucide-react';
import Button from '../components/common/Button';

export default function AboutPage() {
  return (
    <div className="bg-slate-50">
      <section className="bg-gradient-to-br from-navy-950 via-navy-900 to-teal-900 py-16 text-white sm:py-20">
        <div className="kc-container text-center max-w-3xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-300">About KaamConnect</p>
          <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-5xl">
            Connecting Local Skills with Local Opportunities
          </h1>
          <p className="mt-5 text-base leading-relaxed text-slate-200 sm:text-lg">
            Every day, thousands of skilled daily wage workers wait at local junctions hoping for
            work — while homeowners, shops, and contractors struggle to find dependable hands.
            KaamConnect bridges that gap with dignity, simplicity, and trust.
          </p>
        </div>
      </section>

      <section className="kc-container py-16">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: Target,
              title: 'Our Mission',
              desc: 'Make finding local daily wage work as simple as tapping a button on any smartphone — with zero broker fees and fair wage visibility.',
            },
            {
              icon: Sparkles,
              title: 'Transparent Matching',
              desc: 'Instead of random listings, our weighted skill matching engine connects workers to jobs that genuinely fit their trade, town, experience, and expected pay.',
            },
            {
              icon: ShieldCheck,
              title: 'Community Safety',
              desc: 'Privacy controls for workers, clear listing moderation, and a dedicated admin review queue help keep local hiring safe and respectful.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="kc-card p-7">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
                  <Icon className="h-6 w-6" />
                </div>
                <h2 className="mt-4 font-display text-xl font-bold text-navy-900">{item.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-14 rounded-3xl border border-slate-200 bg-white p-8 shadow-soft sm:p-10">
          <h2 className="font-display text-2xl font-bold text-navy-900">Built for Everyone</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            <div className="flex items-start gap-3">
              <Users className="mt-0.5 h-5 w-5 shrink-0 text-teal-600" />
              <div>
                <h3 className="font-bold text-navy-900">Simple Language</h3>
                <p className="mt-1 text-sm text-slate-600">
                  Clean labels, large mobile buttons, and an i18n architecture ready for Kannada (ಕನ್ನಡ).
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <HeartHandshake className="mt-0.5 h-5 w-5 shrink-0 text-teal-600" />
              <div>
                <h3 className="font-bold text-navy-900">Direct Connections</h3>
                <p className="mt-1 text-sm text-slate-600">
                  No middlemen taking cuts from daily wages. Workers and employers communicate directly.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Award className="mt-0.5 h-5 w-5 shrink-0 text-teal-600" />
              <div>
                <h3 className="font-bold text-navy-900">Skill Growth</h3>
                <p className="mt-1 text-sm text-slate-600">
                  AI-assisted recommendations suggest practical adjacent skills that can increase daily earnings.
                </p>
              </div>
            </div>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/register/worker">
              <Button variant="secondary">Join as a Worker</Button>
            </Link>
            <Link to="/register/employer">
              <Button variant="outline">Hire Local Talent</Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
