import React, { useEffect, useMemo, useState } from 'react';
import { MapPin, RotateCcw, Search, Users } from 'lucide-react';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import { CardSkeleton } from '../components/common/LoadingSpinner';
import WorkerCard from '../components/workers/WorkerCard';
import WorkerProfileModal from '../components/workers/WorkerProfileModal';
import ContactModal from '../components/common/ContactModal';
import { CATEGORY_NAMES, COMMON_LOCATIONS, EXPERIENCE_LEVELS } from '../constants/categories';
import { fetchPublicWorkers } from '../services/workerService';

export default function FindWorkersPage() {
  const [workers, setWorkers] = useState([]);
  const [source, setSource] = useState('loading');
  const [loading, setLoading] = useState(true);

  const [skillFilter, setSkillFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [expFilter, setExpFilter] = useState('0');
  const [maxWage, setMaxWage] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState('');

  const [selectedWorker, setSelectedWorker] = useState(null);
  const [contactTarget, setContactTarget] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchPublicWorkers({ fallbackToDemo: true })
      .then((res) => {
        if (!active) return;
        setWorkers(res.workers);
        setSource(res.source);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredWorkers = useMemo(() => {
    const sq = skillFilter.trim().toLowerCase();
    const lq = locationFilter.trim().toLowerCase();
    const expObj = EXPERIENCE_LEVELS.find((e) => e.value === expFilter) || EXPERIENCE_LEVELS[0];
    const wageLimit = Number(maxWage) || 0;

    return workers.filter((w) => {
      if (sq) {
        const hay = `${w.fullName} ${(w.skills || []).join(' ')} ${w.preferredCategory} ${w.bio || ''}`.toLowerCase();
        if (!hay.includes(sq)) return false;
      }
      if (lq) {
        const locHay = `${w.location || ''} ${w.village || ''}`.toLowerCase();
        if (!locHay.includes(lq)) return false;
      }
      if (categoryFilter && w.preferredCategory !== categoryFilter) {
        return false;
      }
      if (expFilter === '0-1') {
        if (Number(w.experienceYears) > 1) return false;
      } else if (expObj.minYears > 0 && Number(w.experienceYears) < expObj.minYears) {
        return false;
      }
      if (wageLimit > 0 && Number(w.expectedWage) > wageLimit) {
        return false;
      }
      if (availabilityFilter && w.availability !== availabilityFilter) {
        return false;
      }
      return true;
    });
  }, [workers, skillFilter, locationFilter, categoryFilter, expFilter, maxWage, availabilityFilter]);

  const clearFilters = () => {
    setSkillFilter('');
    setLocationFilter('');
    setCategoryFilter('');
    setExpFilter('0');
    setMaxWage('');
    setAvailabilityFilter('');
  };

  const openContact = (worker) => {
    setContactTarget({
      title: 'Contact Worker',
      name: worker.fullName,
      roleLabel: worker.preferredCategory,
      phone: worker.sharePhone ? worker.phone : '',
      email: worker.shareEmail ? worker.email : '',
      location: worker.location,
      isDemo: worker.isDemo,
    });
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Banner */}
      <div className="bg-gradient-to-r from-navy-950 via-navy-900 to-teal-900 py-10 text-white sm:py-12">
        <div className="kc-container">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-extrabold sm:text-4xl">
                Find Skilled Workers
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-200 sm:text-base">
                Discover reliable local tradespeople by skill, location, experience, and expected
                daily wage. Only publicly shared details are visible.
              </p>
            </div>
            {source !== 'firebase' && !loading && (
              <span className="rounded-full border border-amber-300/40 bg-amber-400/15 px-3.5 py-1.5 text-xs font-bold text-amber-200">
                Showing Sample Demo Profiles
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="kc-container py-8">
        <div className="mb-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-soft sm:grid-cols-2 lg:grid-cols-6">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Skill or Name</label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Plumbing, Mason..."
                value={skillFilter}
                onChange={(e) => setSkillFilter(e.target.value)}
                className="kc-input py-2 pl-9"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Location</label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-teal-600" />
              <input
                type="text"
                list="kc-worker-locs"
                placeholder="Mangalore..."
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="kc-input py-2 pl-9"
              />
              <datalist id="kc-worker-locs">
                {COMMON_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc} />
                ))}
              </datalist>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Category</label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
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
            <label className="mb-1 block text-xs font-semibold text-slate-600">Experience</label>
            <select
              value={expFilter}
              onChange={(e) => setExpFilter(e.target.value)}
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
            <label className="mb-1 block text-xs font-semibold text-slate-600">Max Wage (₹/day)</label>
            <input
              type="number"
              min="100"
              placeholder="e.g., 850"
              value={maxWage}
              onChange={(e) => setMaxWage(e.target.value)}
              className="kc-input py-2"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Availability</label>
            <select
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
              className="kc-input py-2"
            >
              <option value="">Any status</option>
              <option value="available">Available Now</option>
              <option value="weekends">Weekends Only</option>
              <option value="busy">Currently Engaged</option>
            </select>
          </div>
        </div>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-medium text-slate-600">
            Found <span className="font-bold text-navy-900">{filteredWorkers.length}</span> skilled
            worker{filteredWorkers.length === 1 ? '' : 's'}
          </p>
          {(skillFilter || locationFilter || categoryFilter || expFilter !== '0' || maxWage || availabilityFilter) && (
            <button
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear filters
            </button>
          )}
        </div>

        {loading ? (
          <CardSkeleton count={4} />
        ) : filteredWorkers.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No skilled workers match these filters"
            description="Try expanding your wage budget, location, or experience criteria."
            action={
              <Button variant="secondary" onClick={clearFilters}>
                Reset Filters
              </Button>
            }
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {filteredWorkers.map((worker) => (
              <WorkerCard
                key={worker.id}
                worker={worker}
                onViewProfile={(w) => setSelectedWorker(w)}
                onContact={openContact}
              />
            ))}
          </div>
        )}
      </div>

      <WorkerProfileModal
        isOpen={Boolean(selectedWorker)}
        onClose={() => setSelectedWorker(null)}
        worker={selectedWorker}
        onContact={openContact}
      />

      <ContactModal
        isOpen={Boolean(contactTarget)}
        onClose={() => setContactTarget(null)}
        {...(contactTarget || {})}
      />
    </div>
  );
}
