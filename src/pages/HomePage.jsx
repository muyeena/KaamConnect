import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Car,
  CheckCircle2,
  Flame,
  Hammer,
  HardHat,
  Layers,
  MapPin,
  MoreHorizontal,
  Paintbrush,
  Search,
  ShieldCheck,
  Sparkles,
  Sprout,
  Star,
  Trees,
  Utensils,
  Wrench,
  Zap,
} from 'lucide-react';
import Button from '../components/common/Button';
import JobCard from '../components/jobs/JobCard';
import JobDetailModal from '../components/jobs/JobDetailModal';
import WorkerCard from '../components/workers/WorkerCard';
import WorkerProfileModal from '../components/workers/WorkerProfileModal';
import ContactModal from '../components/common/ContactModal';
import ReportModal from '../components/common/ReportModal';
import { SKILL_CATEGORIES } from '../constants/categories';
import { DEMO_JOBS, DEMO_WORKERS, PLATFORM_STATS, TESTIMONIALS } from '../constants/demoData';
import { fetchActiveJobs } from '../services/jobService';
import { fetchPublicWorkers } from '../services/workerService';
import { applyToJob } from '../services/applicationService';
import { saveJob } from '../services/savedJobService';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';

const CATEGORY_ICONS = {
  HardHat,
  Wrench,
  Zap,
  Paintbrush,
  Hammer,
  Trees,
  Sparkles,
  Utensils,
  Car,
  Sprout,
  Layers,
  Flame,
  MoreHorizontal,
};

export default function HomePage() {
  const { t } = useLanguage();
  const { isAuthenticated, isWorker, profile, user, isFirebaseConfigured } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchLocation, setSearchLocation] = useState('');
  const [featuredJobs, setFeaturedJobs] = useState(DEMO_JOBS.slice(0, 6));
  const [jobsSource, setJobsSource] = useState('demo');
  const [featuredWorkers, setFeaturedWorkers] = useState(DEMO_WORKERS.slice(0, 4));
  const [workersSource, setWorkersSource] = useState('demo');

  const [selectedJob, setSelectedJob] = useState(null);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [contactTarget, setContactTarget] = useState(null);
  const [reportJob, setReportJob] = useState(null);

  useEffect(() => {
    let active = true;
    fetchActiveJobs({ maxCount: 6, fallbackToDemo: true })
      .then((res) => {
        if (!active) return;
        setFeaturedJobs(res.jobs.slice(0, 6));
        setJobsSource(res.source);
      })
      .catch(() => {});

    fetchPublicWorkers({ fallbackToDemo: true })
      .then((res) => {
        if (!active) return;
        setFeaturedWorkers(res.workers.slice(0, 4));
        setWorkersSource(res.source);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (searchLocation.trim()) params.set('location', searchLocation.trim());
    navigate(`/jobs${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const handleApply = async (job, note = '') => {
    if (!isFirebaseConfigured) {
      toast.warning('Demo mode: Connect Firebase credentials in .env to submit real applications.');
      return;
    }
    if (!isAuthenticated) {
      toast.info('Please log in as a worker to apply for jobs.');
      navigate('/login/worker');
      return;
    }
    if (!isWorker) {
      toast.warning('Only worker accounts can apply for jobs.');
      return;
    }
    try {
      await applyToJob({ workerProfile: profile, job, note });
      toast.success(`Application submitted for "${job.title}"!`);
      setSelectedJob(null);
    } catch (err) {
      toast.error(err.message || 'Could not apply for job.');
    }
  };

  const handleToggleSave = async (job) => {
    if (!isFirebaseConfigured || !isAuthenticated || !user?.uid) {
      toast.info('Please log in with a live worker account to save jobs.');
      return;
    }
    try {
      await saveJob(user.uid, job);
      toast.success('Job saved to your dashboard!');
    } catch (err) {
      toast.error(err.message || 'Could not save job.');
    }
  };

  return (
    <div className="bg-slate-50">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 text-white">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-teal-500/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-teal-400/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="kc-container relative py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-500/10 px-4 py-1.5 text-xs font-semibold text-teal-200 sm:text-sm">
              <Sparkles className="h-4 w-4 text-teal-300" />
              {t('brand.tagline')}
            </div>

            <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              {t('hero.heading')}
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
              {t('hero.subtitle')}
            </p>

            {/* Search Bar */}
            <form
              onSubmit={handleHeroSearch}
              className="mx-auto mt-8 max-w-3xl rounded-2xl bg-white p-2 shadow-elevated sm:flex sm:items-center sm:gap-2"
            >
              <div className="flex flex-1 items-center gap-2.5 px-3 py-2.5">
                <Search className="h-5 w-5 shrink-0 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('hero.searchPlaceholder')}
                  className="w-full bg-transparent text-sm text-navy-900 placeholder-slate-400 sm:text-base"
                />
              </div>
              <div className="hidden h-8 w-px bg-slate-200 sm:block" />
              <div className="flex items-center gap-2.5 border-t border-slate-100 px-3 py-2.5 sm:w-56 sm:border-t-0">
                <MapPin className="h-5 w-5 shrink-0 text-teal-600" />
                <input
                  type="text"
                  value={searchLocation}
                  onChange={(e) => setSearchLocation(e.target.value)}
                  placeholder={t('hero.locationPlaceholder')}
                  className="w-full bg-transparent text-sm text-navy-900 placeholder-slate-400 sm:text-base"
                />
              </div>
              <Button type="submit" variant="secondary" size="lg" className="mt-2 w-full sm:mt-0 sm:w-auto">
                {t('hero.searchBtn')}
              </Button>
            </form>

            {/* Primary CTAs */}
            <div className="mt-7 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
              <Button size="lg" variant="secondary" onClick={() => navigate('/jobs')} className="w-full sm:w-auto">
                {t('hero.ctaFindJobs')}
                <ArrowRight className="h-5 w-5" />
              </Button>
              <Button
                size="lg"
                variant="outline-light"
                onClick={() => navigate('/workers')}
                className="w-full sm:w-auto"
              >
                {t('hero.ctaHireWorkers')}
              </Button>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-300 sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-teal-400" />
                100% Free for Workers
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-teal-400" />
                Transparent Skill Matching
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-teal-400" />
                Direct Local Hiring
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* PLATFORM STATS */}
      <section className="relative z-10 -mt-8 kc-container">
        <div className="grid grid-cols-2 gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-card lg:grid-cols-4 lg:p-8">
          {PLATFORM_STATS.map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="font-display text-2xl font-extrabold text-navy-900 sm:text-3xl">
                {stat.value}
              </p>
              <p className="mt-1 text-xs font-semibold text-teal-700 sm:text-sm">{stat.label}</p>
              <p className="mt-0.5 text-[11px] text-slate-400">{stat.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* POPULAR JOB CATEGORIES */}
      <section className="kc-container py-16 sm:py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="kc-section-title">{t('sections.popularCategories')}</h2>
            <p className="kc-section-subtitle">{t('sections.popularCategoriesSub')}</p>
          </div>
          <Link
            to="/jobs"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-teal-700 hover:text-teal-800"
          >
            View all jobs <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {SKILL_CATEGORIES.slice(0, 10).map((cat) => {
            const Icon = CATEGORY_ICONS[cat.icon] || MoreHorizontal;
            return (
              <Link
                key={cat.id}
                to={`/jobs?category=${encodeURIComponent(cat.name)}`}
                className="kc-card-hover group flex flex-col items-start p-4 sm:p-5"
              >
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl border ${cat.color} transition-transform group-hover:scale-110`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-3.5 font-display text-sm font-bold text-navy-900 sm:text-base">
                  {cat.name}
                </h3>
                <p className="mt-1 text-xs leading-snug text-slate-500 line-clamp-2">
                  {cat.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="border-y border-slate-200 bg-white py-16 sm:py-20">
        <div className="kc-container">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="kc-section-title">{t('sections.howItWorks')}</h2>
            <p className="kc-section-subtitle mx-auto">{t('sections.howItWorksSub')}</p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                step: '01',
                title: 'Create Your Free Profile',
                desc: 'Workers register in minutes using just a mobile number, skills, town, and expected daily wage. Employers set up their local business account.',
                badge: 'Simple Forms',
              },
              {
                step: '02',
                title: 'Smart Local Matching',
                desc: 'Our transparent matching engine ranks nearby jobs using skills (35%), location (25%), wage (15%), experience (15%), and category (10%).',
                badge: 'Up to 100% Match',
              },
              {
                step: '03',
                title: 'Connect & Start Working',
                desc: 'Apply in one tap, track Pending / Accepted / Rejected status in real time, and speak directly with verified local employers.',
                badge: 'Zero Middlemen',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="relative rounded-3xl border border-slate-200 bg-slate-50 p-7 transition hover:border-teal-200 hover:bg-white hover:shadow-card"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-3xl font-extrabold text-teal-600/30">
                    {item.step}
                  </span>
                  <span className="rounded-full bg-navy-900/5 px-3 py-1 text-xs font-semibold text-navy-800">
                    {item.badge}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-xl font-bold text-navy-900">{item.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED JOBS */}
      <section className="kc-container py-16 sm:py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="kc-section-title">{t('sections.featuredJobs')}</h2>
              {jobsSource !== 'firebase' && (
                <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800">
                  Sample Demo Data
                </span>
              )}
            </div>
            <p className="kc-section-subtitle">{t('sections.featuredJobsSub')}</p>
          </div>
          <Button variant="outline" onClick={() => navigate('/jobs')}>
            Browse All Jobs <ArrowRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {featuredJobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onViewDetails={(j) => setSelectedJob(j)}
              onApply={(j) => setSelectedJob(j)}
              onToggleSave={handleToggleSave}
            />
          ))}
        </div>
      </section>

      {/* FEATURED SKILLED WORKERS */}
      <section className="border-t border-slate-200 bg-white py-16 sm:py-20">
        <div className="kc-container">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="kc-section-title">{t('sections.featuredWorkers')}</h2>
                {workersSource !== 'firebase' && (
                  <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800">
                    Sample Demo Data
                  </span>
                )}
              </div>
              <p className="kc-section-subtitle">{t('sections.featuredWorkersSub')}</p>
            </div>
            <Button variant="outline" onClick={() => navigate('/workers')}>
              Explore Workers <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredWorkers.map((worker) => (
              <WorkerCard
                key={worker.id}
                worker={worker}
                onViewProfile={(w) => setSelectedWorker(w)}
                onContact={(w) =>
                  setContactTarget({
                    title: 'Contact Worker',
                    name: w.fullName,
                    roleLabel: w.preferredCategory,
                    phone: w.sharePhone ? w.phone : '',
                    email: w.shareEmail ? w.email : '',
                    location: w.location,
                    isDemo: w.isDemo,
                  })
                }
              />
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="kc-container py-16 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="kc-section-title">{t('sections.testimonials')}</h2>
          <p className="kc-section-subtitle mx-auto">{t('sections.testimonialsSub')}</p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((item) => (
            <div key={item.name} className="kc-card flex flex-col p-6">
              <div className="flex gap-1 text-amber-400">
                {Array.from({ length: item.rating }).map((_, idx) => (
                  <Star key={idx} className="h-4 w-4 fill-amber-400" />
                ))}
              </div>
              <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-700">“{item.quote}”</p>
              <div className="mt-5 border-t border-slate-100 pt-4">
                <p className="font-display text-sm font-bold text-navy-900">{item.name}</p>
                <p className="text-xs font-medium text-teal-700">{item.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="kc-container pb-20">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-navy-900 via-navy-800 to-teal-800 p-8 text-white shadow-elevated sm:p-12">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-extrabold sm:text-3xl">
                Ready to find work or hire skilled hands today?
              </h2>
              <p className="mt-2.5 text-sm text-slate-200 sm:text-base">
                Join KaamConnect for free. Workers showcase their skills and find fair-wage jobs;
                employers connect directly with trusted local talent.
              </p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Button size="lg" variant="secondary" onClick={() => navigate('/register/worker')}>
                Register as Worker
              </Button>
              <Button size="lg" variant="outline-light" onClick={() => navigate('/register/employer')}>
                Register as Employer
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Modals */}
      <JobDetailModal
        isOpen={Boolean(selectedJob)}
        onClose={() => setSelectedJob(null)}
        job={selectedJob}
        onApply={handleApply}
        onToggleSave={handleToggleSave}
        onContact={(job) =>
          setContactTarget({
            title: 'Contact Employer',
            name: job.contactName || job.employerName,
            roleLabel: job.employerName,
            phone: job.contactPhone,
            email: job.contactEmail,
            location: job.location,
            isDemo: job.isDemo,
          })
        }
        onReport={(job) => {
          setSelectedJob(null);
          setReportJob(job);
        }}
      />

      <WorkerProfileModal
        isOpen={Boolean(selectedWorker)}
        onClose={() => setSelectedWorker(null)}
        worker={selectedWorker}
        onContact={(w) =>
          setContactTarget({
            title: 'Contact Worker',
            name: w.fullName,
            roleLabel: w.preferredCategory,
            phone: w.sharePhone ? w.phone : '',
            email: w.shareEmail ? w.email : '',
            location: w.location,
            isDemo: w.isDemo,
          })
        }
      />

      <ContactModal
        isOpen={Boolean(contactTarget)}
        onClose={() => setContactTarget(null)}
        {...(contactTarget || {})}
      />

      <ReportModal
        isOpen={Boolean(reportJob)}
        onClose={() => setReportJob(null)}
        job={reportJob}
      />
    </div>
  );
}
