import React, { useState } from 'react';
import {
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
  Sparkles,
  Users,
} from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import MatchBadge from '../common/MatchBadge';
import StatusBadge from '../common/StatusBadge';
import { formatDate, formatWageRange } from '../../utils/formatters';

export default function JobDetailModal({
  isOpen,
  onClose,
  job,
  match = null,
  isApplied = false,
  isSaved = false,
  onApply,
  onToggleSave,
  onContact,
  onReport,
}) {
  const [note, setNote] = useState('');
  const [applying, setApplying] = useState(false);

  if (!job) return null;

  const handleApply = async () => {
    setApplying(true);
    try {
      await onApply?.(job, note);
      setNote('');
    } finally {
      setApplying(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={job.title}
      subtitle={`${job.employerName} · ${job.employerType || 'Local Employer'}`}
      size="lg"
    >
      <div className="space-y-6">
        {/* Badges */}
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={job.status || 'active'} />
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

        {/* Smart Match Breakdown */}
        {match && (
          <div className="rounded-2xl border border-teal-200 bg-teal-50/50 p-4 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-teal-900">
              <Sparkles className="h-4 w-4 text-teal-600" />
              Smart Match Breakdown ({match.percentage}%)
            </div>
            <p className="text-xs leading-relaxed text-teal-900">{match.explanation}</p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5 text-xs">
              {[
                { label: 'Skills', val: match.breakdown.skills.score, max: match.breakdown.skills.max },
                { label: 'Location', val: match.breakdown.location.score, max: match.breakdown.location.max },
                { label: 'Wage', val: match.breakdown.wage.score, max: match.breakdown.wage.max },
                { label: 'Experience', val: match.breakdown.experience.score, max: match.breakdown.experience.max },
                { label: 'Category', val: match.breakdown.category.score, max: match.breakdown.category.max },
              ].map((item) => (
                <div key={item.label} className="rounded-xl bg-white p-2.5 border border-teal-100">
                  <p className="text-[11px] font-medium text-slate-500">{item.label}</p>
                  <p className="mt-0.5 font-display font-bold text-navy-900">
                    {item.val}/{item.max}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Key Job Specs */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <IndianRupee className="h-5 w-5 text-emerald-600 shrink-0" />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Daily Wage
              </p>
              <p className="text-sm font-bold text-navy-900">
                {formatWageRange(job.wageMin, job.wageMax)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <MapPin className="h-5 w-5 text-teal-600 shrink-0" />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Work Location
              </p>
              <p className="text-sm font-bold text-navy-900">
                {job.area ? `${job.area}, ` : ''}
                {job.location}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <Clock className="h-5 w-5 text-navy-700 shrink-0" />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Duration & Hours
              </p>
              <p className="text-sm font-bold text-navy-900">
                {job.duration} · {job.workingHours || 'Day shift'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <Users className="h-5 w-5 text-navy-700 shrink-0" />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Workers Needed
              </p>
              <p className="text-sm font-bold text-navy-900">
                {job.workersNeeded || 1} worker{(job.workersNeeded || 1) > 1 ? 's' : ''}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <Award className="h-5 w-5 text-amber-600 shrink-0" />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Required Experience
              </p>
              <p className="text-sm font-bold text-navy-900">
                {Number(job.requiredExperience) > 0
                  ? `${job.requiredExperience}+ years`
                  : 'Freshers welcome'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <Calendar className="h-5 w-5 text-slate-500 shrink-0" />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Posted Date
              </p>
              <p className="text-sm font-bold text-navy-900">
                {formatDate(job.createdAtMs || job.postedDate)}
              </p>
            </div>
          </div>
        </div>

        {/* Description */}
        <div>
          <h4 className="font-display text-sm font-bold text-navy-900">Job Description</h4>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
            {job.description}
          </p>
        </div>

        {/* Skills */}
        {Array.isArray(job.requiredSkills) && job.requiredSkills.length > 0 && (
          <div>
            <h4 className="font-display text-sm font-bold text-navy-900">Required Skills</h4>
            <div className="mt-2 flex flex-wrap gap-2">
              {job.requiredSkills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-navy-800"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Employer Info */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900 text-white">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-navy-900">{job.employerName}</p>
              <p className="text-xs text-slate-600">
                Contact: {job.contactName || job.employerName}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {onContact && (
              <Button variant="outline" size="sm" onClick={() => onContact(job)}>
                <Phone className="h-4 w-4" />
                Contact Employer
              </Button>
            )}
            {onReport && (
              <Button variant="ghost" size="sm" onClick={() => onReport(job)} className="text-rose-600 hover:bg-rose-50 hover:text-rose-700">
                <Flag className="h-4 w-4" />
                Report
              </Button>
            )}
          </div>
        </div>

        {/* Apply Box */}
        {!isApplied && job.status === 'active' && onApply && (
          <div className="space-y-3 border-t border-slate-100 pt-5">
            <label className="kc-label">Short message to employer (optional)</label>
            <textarea
              className="kc-input min-h-[80px] resize-none"
              placeholder="e.g., I have 3 years experience in pipe fitting and can start tomorrow morning."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={300}
            />
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          {onToggleSave ? (
            <Button variant="outline" onClick={() => onToggleSave(job)}>
              {isSaved ? (
                <>
                  <BookmarkCheck className="h-4 w-4 text-teal-600" />
                  Saved
                </>
              ) : (
                <>
                  <Bookmark className="h-4 w-4" />
                  Save for Later
                </>
              )}
            </Button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2.5">
            <Button variant="ghost" onClick={onClose}>
              Close
            </Button>
            {isApplied ? (
              <Button variant="ghost" disabled className="border border-emerald-200 bg-emerald-50 text-emerald-700 opacity-100">
                <CheckCircle2 className="h-4 w-4" />
                Already Applied
              </Button>
            ) : (
              onApply &&
              job.status === 'active' && (
                <Button variant="secondary" loading={applying} onClick={handleApply}>
                  Apply Now
                </Button>
              )
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
