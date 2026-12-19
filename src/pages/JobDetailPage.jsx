import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  Bookmark,
  BookmarkCheck,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Flag,
  IndianRupee,
  MapPin,
  Phone,
  Users,
} from 'lucide-react';
import Button from '../components/common/Button';
import LoadingSpinner from '../components/common/LoadingSpinner';
import MatchBadge from '../components/common/MatchBadge';
import StatusBadge from '../components/common/StatusBadge';
import ContactModal from '../components/common/ContactModal';
import ReportModal from '../components/common/ReportModal';
import { fetchJobById } from '../services/jobService';
import { applyToJob } from '../services/applicationService';
import { saveJob } from '../services/savedJobService';
import { calculateJobMatch } from '../utils/matchingEngine';
import { formatDate, formatWageRange } from '../utils/formatters';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function JobDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, profile, isAuthenticated, isWorker, isFirebaseConfigured } = useAuth();
  const toast = useToast();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState('');
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showContact, setShowContact] = useState(false);
  const [showReport, setShowReport] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetchJobById(id)
      .then((data) => setJob(data))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner fullScreen label="Loading job details..." />;

  if (!job) {
    return (
      <div className="kc-container py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-navy-900">Job not found</h1>
        <p className="mt-2 text-sm text-slate-600">
          This listing may have been removed or closed by the employer.
        </p>
        <div className="mt-6">
          <Button onClick={() => navigate('/jobs')}>Browse Active Jobs</Button>
        </div>
      </div>
    );
  }

  const match = isWorker && profile ? calculateJobMatch(profile, job) : null;

  const handleApply = async () => {
    if (!isFirebaseConfigured) {
      toast.warning('Connect Firebase credentials in .env to submit live applications.');
      return;
    }
    if (!isAuthenticated) {
      navigate('/login/worker', { state: { from: `/jobs/${job.id}` } });
      return;
    }
    if (!isWorker) {
      toast.warning('Only worker accounts can apply for jobs.');
      return;
    }
    setApplying(true);
    try {
      await applyToJob({
        workerProfile: profile,
        job,
        matchPercentage: match?.percentage ?? null,
        note,
      });
      setApplied(true);
      toast.success('Application submitted!');
    } catch (err) {
      toast.error(err.message || 'Could not submit application.');
    } finally {
      setApplying(false);
    }
  };

  const handleSave = async () => {
    if (!isFirebaseConfigured || !isAuthenticated || !user?.uid) {
      toast.info('Please log in with a live worker account to save jobs.');
      return;
    }
    try {
      await saveJob(user.uid, job);
      setSaved(true);
      toast.success('Job saved for later.');
    } catch (err) {
      toast.error(err.message || 'Could not save job.');
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-10">
      <div className="kc-container max-w-4xl">
        <Link
          to="/jobs"
          className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-navy-800 hover:text-teal-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Find Jobs
        </Link>

        <div className="kc-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={job.status} />
            <span className="rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-800">
              {job.category}
            </span>
            {job.isDemo && (
              <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
                Sample Demo Listing
              </span>
            )}
            {match && <MatchBadge percentage={match.percentage} size="md" />}
          </div>

          <div>
            <h1 className="font-display text-2xl font-extrabold text-navy-900 sm:text-3xl">
              {job.title}
            </h1>
            <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-teal-700">
              <Building2 className="h-4 w-4" />
              {job.employerName} · {job.employerType || 'Local Employer'}
            </p>
          </div>

          {match && (
            <div className="rounded-2xl border border-teal-200 bg-teal-50/60 p-4 text-sm text-teal-900">
              {match.explanation}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { icon: IndianRupee, label: 'Daily Wage', val: formatWageRange(job.wageMin, job.wageMax) },
              { icon: MapPin, label: 'Location', val: `${job.area ? `${job.area}, ` : ''}${job.location}` },
              { icon: Clock, label: 'Duration', val: `${job.duration} (${job.workingHours || 'Day shift'})` },
              { icon: Users, label: 'Workers Needed', val: `${job.workersNeeded || 1}` },
              { icon: Award, label: 'Experience', val: Number(job.requiredExperience) > 0 ? `${job.requiredExperience}+ yrs` : 'Freshers welcome' },
              { icon: Calendar, label: 'Posted Date', val: formatDate(job.createdAtMs || job.postedDate) },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    <Icon className="h-3.5 w-3.5 text-teal-600" />
                    {item.label}
                  </p>
                  <p className="mt-1 text-sm font-bold text-navy-900">{item.val}</p>
                </div>
              );
            })}
          </div>

          <div>
            <h2 className="font-display text-lg font-bold text-navy-900">Job Description</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {job.description}
            </p>
          </div>

          <div>
            <h2 className="font-display text-lg font-bold text-navy-900">Required Skills</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {(job.requiredSkills || []).map((skill) => (
                <span
                  key={skill}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-navy-800"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {!applied && job.status === 'active' && (
            <div>
              <label className="kc-label">Message to employer (optional)</label>
              <textarea
                className="kc-input min-h-[90px]"
                placeholder="Share your experience or availability..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={handleSave}>
                {saved ? <BookmarkCheck className="h-4 w-4 text-teal-600" /> : <Bookmark className="h-4 w-4" />}
                {saved ? 'Saved' : 'Save Job'}
              </Button>
              <Button variant="outline" size="sm" onClick={() => setShowContact(true)}>
                <Phone className="h-4 w-4" />
                Contact Employer
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setShowReport(true)} className="text-rose-600 hover:bg-rose-50">
                <Flag className="h-4 w-4" />
                Report
              </Button>
            </div>

            {applied ? (
              <Button variant="ghost" disabled className="border border-emerald-200 bg-emerald-50 text-emerald-700 opacity-100">
                <CheckCircle2 className="h-4 w-4" />
                Applied
              </Button>
            ) : (
              job.status === 'active' && (
                <Button variant="secondary" size="lg" loading={applying} onClick={handleApply}>
                  Apply Now
                </Button>
              )
            )}
          </div>
        </div>
      </div>

      <ContactModal
        isOpen={showContact}
        onClose={() => setShowContact(false)}
        title="Contact Employer"
        name={job.contactName || job.employerName}
        roleLabel={job.employerName}
        phone={job.contactPhone}
        email={job.contactEmail}
        location={job.location}
        isDemo={job.isDemo}
      />
      <ReportModal isOpen={showReport} onClose={() => setShowReport(false)} job={job} />
    </div>
  );
}
