import React from 'react';
import { Award, IndianRupee, MapPin, Phone, Star } from 'lucide-react';
import Button from '../common/Button';
import StatusBadge from '../common/StatusBadge';
import { formatCurrency, getInitials } from '../../utils/formatters';

export default function WorkerCard({ worker, onViewProfile, onContact }) {
  return (
    <article className="kc-card-hover flex h-full flex-col p-5 sm:p-6">
      <div className="flex items-start gap-3.5">
        {worker.photoURL ? (
          <img
            src={worker.photoURL}
            alt={worker.fullName}
            className="h-14 w-14 shrink-0 rounded-2xl object-cover border border-slate-200"
          />
        ) : (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-navy-900 to-teal-700 font-display text-lg font-bold text-white shadow-sm">
            {getInitials(worker.fullName)}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="truncate font-display text-lg font-bold text-navy-900">
              {worker.fullName}
            </h3>
            {worker.rating && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700 border border-amber-200">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                {worker.rating}
              </span>
            )}
          </div>
          <p className="text-xs font-semibold text-teal-700">{worker.preferredCategory}</p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <StatusBadge status={worker.availability || 'available'} />
            {worker.isDemo && (
              <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-800">
                Demo
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Info Row */}
      <div className="mt-4 space-y-2 text-xs text-slate-600 sm:text-sm">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 shrink-0 text-teal-600" />
          <span className="truncate">
            {worker.village ? `${worker.village}, ` : ''}
            {worker.location}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5">
            <Award className="h-4 w-4 shrink-0 text-amber-600" />
            {worker.experienceYears} yr{worker.experienceYears === 1 ? '' : 's'} exp
          </span>
          <span className="flex items-center gap-0.5 font-bold text-navy-900">
            <IndianRupee className="h-4 w-4 text-emerald-600" />
            {formatCurrency(worker.expectedWage).replace('₹', '')}/day
          </span>
        </div>
      </div>

      {/* Skills */}
      {Array.isArray(worker.skills) && worker.skills.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {worker.skills.slice(0, 4).map((skill) => (
            <span
              key={skill}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
            >
              {skill}
            </span>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="mt-auto flex items-center gap-2.5 pt-5">
        <Button
          variant="outline"
          size="sm"
          className="flex-1"
          onClick={() => onViewProfile?.(worker)}
        >
          View Profile
        </Button>
        <Button
          variant="secondary"
          size="sm"
          className="flex-1"
          onClick={() => onContact?.(worker)}
        >
          <Phone className="h-3.5 w-3.5" />
          Contact
        </Button>
      </div>
    </article>
  );
}
