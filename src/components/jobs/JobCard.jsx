import React from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  IndianRupee,
  MapPin,
} from 'lucide-react';
import Button from '../common/Button';
import MatchBadge from '../common/MatchBadge';
import { formatRelativeDate, formatWageRange } from '../../utils/formatters';

export default function JobCard({
  job,
  matchPercentage = null,
  isSaved = false,
  isApplied = false,
  onViewDetails,
  onApply,
  onToggleSave,
}) {
  return (
    <article className="kc-card-hover flex h-full flex-col p-5 sm:p-6">
      {/* Header Row */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="inline-flex items-center rounded-full bg-navy-50 px-2.5 py-0.5 text-[11px] font-semibold text-navy-800">
              {job.category}
            </span>
            {job.isDemo && (
              <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-800">
                Sample Demo
              </span>
            )}
            {matchPercentage !== null && <MatchBadge percentage={matchPercentage} />}
          </div>
          <h3 className="font-display text-lg font-bold leading-snug text-navy-900 line-clamp-2">
            {job.title}
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-slate-600">
            <Building2 className="h-4 w-4 shrink-0 text-teal-600" />
            <span className="truncate">{job.employerName}</span>
          </p>
        </div>

        {onToggleSave && (
          <button
            onClick={() => onToggleSave(job)}
            aria-label={isSaved ? 'Remove from saved jobs' : 'Save job for later'}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition ${
              isSaved
                ? 'border-teal-200 bg-teal-50 text-teal-700'
                : 'border-slate-200 bg-white text-slate-400 hover:border-teal-300 hover:text-teal-600'
            }`}
          >
            {isSaved ? <BookmarkCheck className="h-5 w-5" /> : <Bookmark className="h-5 w-5" />}
          </button>
        )}
      </div>

      {/* Meta Grid */}
      <div className="mt-4 grid grid-cols-2 gap-y-2.5 gap-x-3 text-xs text-slate-600 sm:text-sm">
        <div className="flex items-center gap-1.5 min-w-0">
          <MapPin className="h-4 w-4 shrink-0 text-teal-600" />
          <span className="truncate">
            {job.area ? `${job.area}, ` : ''}
            {job.location}
          </span>
        </div>
        <div className="flex items-center gap-1.5 font-semibold text-navy-900 min-w-0">
          <IndianRupee className="h-4 w-4 shrink-0 text-emerald-600" />
          <span className="truncate">{formatWageRange(job.wageMin, job.wageMax)}</span>
        </div>
        <div className="flex items-center gap-1.5 min-w-0">
          <Clock className="h-4 w-4 shrink-0 text-slate-400" />
          <span className="truncate">{job.duration || 'Flexible'}</span>
        </div>
        <div className="flex items-center gap-1.5 min-w-0">
          <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
          <span className="truncate">
            {formatRelativeDate(job.createdAtMs || job.postedDate)}
          </span>
        </div>
      </div>

      {/* Skills */}
      {Array.isArray(job.requiredSkills) && job.requiredSkills.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {job.requiredSkills.slice(0, 4).map((skill) => (
            <span
              key={skill}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
            >
              {skill}
            </span>
          ))}
          {job.requiredSkills.length > 4 && (
            <span className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-500">
              +{job.requiredSkills.length - 4}
            </span>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="mt-auto flex items-center gap-2.5 pt-5">
        <Button
          variant="outline"
          size="sm"
          className="flex-1"
          onClick={() => onViewDetails?.(job)}
        >
          View Details
        </Button>
        {isApplied ? (
          <Button variant="ghost" size="sm" disabled className="flex-1 border border-emerald-200 bg-emerald-50 text-emerald-700 opacity-100">
            <CheckCircle2 className="h-4 w-4" />
            Applied
          </Button>
        ) : (
          <Button
            variant="secondary"
            size="sm"
            className="flex-1"
            onClick={() => onApply?.(job)}
          >
            Apply Now
          </Button>
        )}
      </div>
    </article>
  );
}
