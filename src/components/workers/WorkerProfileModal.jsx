import React from 'react';
import { Award, CheckCircle2, IndianRupee, MapPin, Phone, Star } from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import StatusBadge from '../common/StatusBadge';
import { formatCurrency, getInitials } from '../../utils/formatters';

export default function WorkerProfileModal({ isOpen, onClose, worker, onContact }) {
  if (!worker) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Worker Profile" size="md">
      <div className="space-y-6">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          {worker.photoURL ? (
            <img
              src={worker.photoURL}
              alt={worker.fullName}
              className="h-20 w-20 rounded-2xl object-cover border border-slate-200"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-navy-900 to-teal-700 font-display text-2xl font-bold text-white">
              {getInitials(worker.fullName)}
            </div>
          )}

          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-xl font-bold text-navy-900">{worker.fullName}</h3>
              {worker.isDemo && (
                <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-amber-800">
                  Sample Demo
                </span>
              )}
            </div>
            <p className="text-sm font-semibold text-teal-700">{worker.preferredCategory}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <StatusBadge status={worker.availability || 'available'} />
              {worker.rating && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700 border border-amber-200">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {worker.rating} ({worker.completedJobs || 0} jobs)
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-teal-600" />
              Location
            </p>
            <p className="mt-1 text-sm font-bold text-navy-900">
              {worker.village ? `${worker.village}, ` : ''}
              {worker.location}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <Award className="h-3.5 w-3.5 text-amber-600" />
              Experience
            </p>
            <p className="mt-1 text-sm font-bold text-navy-900">
              {worker.experienceYears} year{worker.experienceYears === 1 ? '' : 's'}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <IndianRupee className="h-3.5 w-3.5 text-emerald-600" />
              Expected Wage
            </p>
            <p className="mt-1 text-sm font-bold text-navy-900">
              {formatCurrency(worker.expectedWage)} / day
            </p>
          </div>
        </div>

        {worker.bio && (
          <div>
            <h4 className="font-display text-sm font-bold text-navy-900">About</h4>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{worker.bio}</p>
          </div>
        )}

        <div>
          <h4 className="font-display text-sm font-bold text-navy-900">Skills</h4>
          <div className="mt-2 flex flex-wrap gap-2">
            {(worker.skills || []).map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1 rounded-xl border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {skill}
              </span>
            ))}
          </div>
        </div>

        <p className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-500 border border-slate-200">
          Privacy note: Only information this worker has chosen to share publicly is displayed here.
        </p>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          {onContact && (
            <Button variant="secondary" onClick={() => onContact(worker)}>
              <Phone className="h-4 w-4" />
              Contact Worker
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}
