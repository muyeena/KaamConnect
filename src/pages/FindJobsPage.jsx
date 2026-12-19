import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Briefcase,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import { CardSkeleton } from '../components/common/LoadingSpinner';
import JobCard from '../components/jobs/JobCard';
import JobDetailModal from '../components/jobs/JobDetailModal';
import ContactModal from '../components/common/ContactModal';
import ReportModal from '../components/common/ReportModal';
import {
  CATEGORY_NAMES,
  COMMON_LOCATIONS,
  EXPERIENCE_LEVELS,
  WAGE_FILTERS,
} from '../constants/categories';
import { fetchActiveJobs } from '../services/jobService';
import { applyToJob, fetchWorkerApplications } from '../services/applicationService';
import { fetchSavedJobs, saveJob, unsaveJob } from '../services/savedJobService';
import { calculateJobMatch } from '../utils/matchingEngine';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const PAGE_SIZE = 6;

export default function FindJobsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, profile, isAuthenticated, isWorker, isFirebaseConfigured } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [source, setSource] = useState('loading');
  const [loading, setLoading] = useState(true);
  const [appliedJobIds, setAppliedJobIds] = useState(new Set());
  const [savedJobIds, setSavedJobIds] = useState(new Set());

  // Filters
  const [searchText, setSearchText] = useState(searchParams.get('q') || '');
  const [skillFilter, setSkillFilter] = useState(searchParams.get('skill') || '');
  const [locationFilter, setLocationFilter] = useState(searchParams.get('location') || '');
  const [categoryFilter, setCategoryFilter] = useState(searchParams.get('category') || '');
  const [wageIdx, setWageIdx] = useState(0);
  const [expFilter, setExpFilter] = useState('0');
  const [sortBy, setSortBy] = useState('latest');
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Modals
  const [selectedJob, setSelectedJob] = useState(null);
  const [contactTarget, setContactTarget] = useState(null);
  const [reportJob, setReportJob] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchActiveJobs({ maxCount: 100, fallbackToDemo: true })
      .then((res) => {
        if (!active) return;
        setJobs(res.jobs);
        setSource(res.source);
      })
      .catch((err) => {
        if (!active) return;
        toast.error(err.message || 'Could not fetch job listings.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Load worker's applied & saved job IDs
  useEffect(() => {
    if (!isFirebaseConfigured || !isAuthenticated || !isWorker || !user?.uid) return;
    fetchWorkerApplications(user.uid)
      .then((apps) => setAppliedJobIds(new Set(apps.map((a) => a.jobId))))
      .catch(() => {});
    fetchSavedJobs(user.uid)
      .then((saved) => setSavedJobIds(new Set(saved.map((s) => s.jobId))))
      .catch(() => {});
  }, [isFirebaseConfigured, isAuthenticated, isWorker, user?.uid]);

  const enrichedJobs = useMemo(() => {
    return jobs.map((job) => ({
      job,
      match: isWorker && profile ? calculateJobMatch(profile, job) : null,
    }));
  }, [jobs, isWorker, profile]);

  const filteredJobs = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const skillQ = skillFilter.trim().toLowerCase();
    const locQ = locationFilter.trim().toLowerCase();
    const wageRange = WAGE_FILTERS[wageIdx] || WAGE_FILTERS[0];
    const expObj = EXPERIENCE_LEVELS.find((e) => e.value === expFilter) || EXPERIENCE_LEVELS[0];

    const list = enrichedJobs.filter(({ job }) => {
      if (q) {
        const hay = `${job.title} ${job.description} ${job.employerName} ${job.category} ${(job.requiredSkills || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (skillQ) {
        const skillsStr = (job.requiredSkills || []).join(' ').toLowerCase();
        if (!skillsStr.includes(skillQ) && !String(job.category || '').toLowerCase().includes(skillQ)) {
          return false;
        }
      }
      if (locQ) {
        const locStr = `${job.location || ''} ${job.area || ''}`.toLowerCase();
        if (!locStr.includes(locQ)) return false;
      }
      if (categoryFilter && job.category !== categoryFilter) {
        return false;
      }
      if (wageIdx > 0) {
        const max = Number(job.wageMax) || Number(job.wageMin) || 0;
        const min = Number(job.wageMin) || max;
        if (max < wageRange.min || min > wageRange.max) return false;
      }
      if (expFilter === '0-1') {
        if (Number(job.requiredExperience) > 1) return false;
      } else if (expObj.minYears > 0) {
        if (Number(job.requiredExperience) < expObj.minYears) return false;
      }
      return true;
    });

    if (sortBy === 'match' && isWorker) {
      list.sort((a, b) => (b.match?.percentage || 0) - (a.match?.percentage || 0));
    } else if (sortBy === 'wageHigh') {
      list.sort((a, b) => (Number(b.job.wageMax) || 0) - (Number(a.job.wageMax) || 0));
    } else {
      list.sort((a, b) => (b.job.createdAtMs || 0) - (a.job.createdAtMs || 0));
    }

    return list;
  }, [enrichedJobs, searchText, skillFilter, locationFilter, categoryFilter, wageIdx, expFilter, sortBy, isWorker]);

  const displayedJobs = filteredJobs.slice(0, visibleCount);
  const hasMore = visibleCount < filteredJobs.length;

  const clearFilters = () => {
    setSearchText('');
    setSkillFilter('');
    setLocationFilter('');
    setCategoryFilter('');
    setWageIdx(0);
    setExpFilter('0');
    setSortBy('latest');
    setVisibleCount(PAGE_SIZE);
    setSearchParams({});
  };

  const handleApply = async (job, note = '') => {
    if (!isFirebaseConfigured) {
      toast.warning('Firebase is not configured. Add VITE_FIREBASE_* keys to submit real applications.');
      return;
    }
    if (!isAuthenticated) {
      toast.info('Please log in as a worker to apply.');
      navigate('/login/worker', { state: { from: '/jobs' } });
      return;
    }
    if (!isWorker) {
      toast.warning('Only registered worker accounts can apply for jobs.');
      return;
    }
    const matchObj = profile ? calculateJobMatch(profile, job) : null;
    try {
      await applyToJob({
        workerProfile: profile,
        job,
        matchPercentage: matchObj?.percentage ?? null,
        note,
      });
      setAppliedJobIds((prev) => new Set([...prev, job.id]));
      toast.success(`Applied to "${job.title}" successfully!`);
      setSelectedJob(null);
    } catch (err) {
      toast.error(err.message || 'Could not submit application.');
    }
  };

  const handleToggleSave = async (job) => {
    if (!isFirebaseConfigured) {
      toast.warning('Connect Firebase to save jobs to your account.');
      return;
    }
    if (!isAuthenticated || !user?.uid) {
      toast.info('Please log in to save jobs for later.');
      navigate('/login/worker');
      return;
    }
    const isSaved = savedJobIds.has(job.id);
    try {
      if (isSaved) {
        await unsaveJob(user.uid, job.id);
        setSavedJobIds((prev) => {
          const next = new Set(prev);
          next.delete(job.id);
          return next;
        });
        toast.info('Removed from saved jobs.');
      } else {
        await saveJob(user.uid, job);
        setSavedJobIds((prev) => new Set([...prev, job.id]));
        toast.success('Job saved for later!');
      }
    } catch (err) {
      toast.error(err.message || 'Could not update saved job.');
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Header Banner */}
      <div className="bg-navy-900 py-10 text-white sm:py-12">
        <div className="kc-container">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-extrabold sm:text-4xl">Find Local Jobs</h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-300 sm:text-base">
                Browse daily wage opportunities near your town. Filter by trade, daily pay,
                experience, and apply directly to local employers.
              </p>
            </div>
            {source !== 'firebase' && !loading && (
              <span className="rounded-full border border-amber-300/40 bg-amber-400/15 px-3.5 py-1.5 text-xs font-bold text-amber-200">
                Showing Sample Demo Listings
              </span>
            )}
          </div>

          {/* Quick Search Bar */}
          <div className="mt-6 grid gap-3 rounded-2xl bg-white p-3 shadow-elevated md:grid-cols-[1fr_1fr_auto]">
            <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 px-3.5 py-2.5 border border-slate-200">
              <Search className="h-5 w-5 shrink-0 text-slate-400" />
              <input
                type="text"
                placeholder="Search job title, employer, keyword..."
                value={searchText}
                onChange={(e) => {
                  setSearchText(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                className="w-full bg-transparent text-sm text-navy-900 placeholder-slate-400"
              />
            </div>
            <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 px-3.5 py-2.5 border border-slate-200">
              <MapPin className="h-5 w-5 shrink-0 text-teal-600" />
              <input
                type="text"
                list="kc-filter-locations"
                placeholder="Filter by town / location..."
                value={locationFilter}
                onChange={(e) => {
                  setLocationFilter(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                className="w-full bg-transparent text-sm text-navy-900 placeholder-slate-400"
              />
              <datalist id="kc-filter-locations">
                {COMMON_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc} />
                ))}
              </datalist>
            </div>
            <button
              onClick={() => setShowFiltersMobile((v) => !v)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white md:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" />
              {showFiltersMobile ? 'Hide Filters' : 'More Filters'}
            </button>
            <Button variant="secondary" onClick={clearFilters} className="hidden md:inline-flex">
              <RotateCcw className="h-4 w-4" />
              Reset
            </Button>
          </div>
        </div>
      </div>

      {/* Filters + Listings */}
      <div className="kc-container py-8">
        <div
          className={`mb-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-soft sm:grid-cols-2 lg:grid-cols-5 ${
            showFiltersMobile ? 'grid' : 'hidden md:grid'
          }`}
        >
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Skill</label>
            <input
              type="text"
              placeholder="e.g., Pipe fitting"
              value={skillFilter}
              onChange={(e) => {
                setSkillFilter(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              className="kc-input py-2"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Category</label>
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              className="kc-input py-2"
            >
              <option value="">All Categories</option>
              {CATEGORY_NAMES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Daily Wage</label>
            <select
              value={wageIdx}
              onChange={(e) => {
                setWageIdx(Number(e.target.value));
                setVisibleCount(PAGE_SIZE);
              }}
              className="kc-input py-2"
            >
              {WAGE_FILTERS.map((wf, idx) => (
                <option key={wf.label} value={idx}>
                  {wf.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Experience</label>
            <select
              value={expFilter}
              onChange={(e) => {
                setExpFilter(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              className="kc-input py-2"
            >
              {EXPERIENCE_LEVELS.map((lvl) => (
                <option key={lvl.value} value={lvl.value}>
                  {lvl.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Sort By</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="kc-input py-2"
            >
              <option value="latest">Latest Jobs</option>
              <option value="wageHigh">Highest Daily Wage</option>
              {isWorker && <option value="match">Best Skill Match</option>}
            </select>
          </div>
        </div>

        {/* Result count */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-medium text-slate-600">
            Showing <span className="font-bold text-navy-900">{displayedJobs.length}</span> of{' '}
            <span className="font-bold text-navy-900">{filteredJobs.length}</span> job
            {filteredJobs.length === 1 ? '' : 's'}
          </p>
          {(searchText || skillFilter || locationFilter || categoryFilter || wageIdx > 0 || expFilter !== '0') && (
            <button
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear all filters
            </button>
          )}
        </div>

        {loading ? (
          <CardSkeleton count={6} />
        ) : displayedJobs.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="No matching jobs found"
            description="Try removing a filter, broadening your town search, or checking back later for newly posted local opportunities."
            action={
              <Button variant="secondary" onClick={clearFilters}>
                Clear Filters
              </Button>
            }
          />
        ) : (
          <>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {displayedJobs.map(({ job, match }) => (
                <JobCard
                  key={job.id}
                  job={job}
                  matchPercentage={match?.percentage ?? null}
                  isApplied={appliedJobIds.has(job.id)}
                  isSaved={savedJobIds.has(job.id)}
                  onViewDetails={(j) => setSelectedJob({ job: j, match })}
                  onApply={(j) => setSelectedJob({ job: j, match })}
                  onToggleSave={handleToggleSave}
                />
              ))}
            </div>

            {hasMore && (
              <div className="mt-10 text-center">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                >
                  Load More Jobs ({filteredJobs.length - visibleCount} remaining)
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modals */}
      <JobDetailModal
        isOpen={Boolean(selectedJob)}
        onClose={() => setSelectedJob(null)}
        job={selectedJob?.job}
        match={selectedJob?.match || null}
        isApplied={selectedJob ? appliedJobIds.has(selectedJob.job.id) : false}
        isSaved={selectedJob ? savedJobIds.has(selectedJob.job.id) : false}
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
