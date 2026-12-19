import React, { useState } from 'react';
import { Check, Copy, Mail, Phone, ShieldCheck, User } from 'lucide-react';
import Modal from './Modal';
import Button from './Button';

export default function ContactModal({
  isOpen,
  onClose,
  title = 'Contact Details',
  name,
  roleLabel,
  phone,
  email,
  location,
  isDemo = false,
}) {
  const [copied, setCopied] = useState('');

  const handleCopy = (value, type) => {
    if (!value) return;
    navigator.clipboard?.writeText(value);
    setCopied(type);
    setTimeout(() => setCopied(''), 2000);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <div className="space-y-5">
        <div className="flex items-center gap-3.5 rounded-2xl bg-slate-50 p-4 border border-slate-200/80">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900 text-white">
            <User className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-navy-900">{name}</h3>
            <p className="text-xs font-medium text-slate-600">
              {roleLabel}
              {location ? ` · ${location}` : ''}
            </p>
          </div>
        </div>

        {isDemo && (
          <p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
            This contact information is <span className="font-semibold">sample demo data</span> for
            preview purposes only.
          </p>
        )}

        <div className="space-y-3">
          {phone ? (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  <Phone className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Mobile Number
                  </p>
                  <p className="truncate text-sm font-bold text-navy-900">{phone}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleCopy(phone, 'phone')}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                  title="Copy number"
                >
                  {copied === 'phone' ? (
                    <Check className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
                <a
                  href={`tel:${phone.replace(/\s+/g, '')}`}
                  className="rounded-lg bg-teal-600 px-3 py-2 text-xs font-semibold text-white hover:bg-teal-700"
                >
                  Call
                </a>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
              This user has chosen to keep their phone number private on the public directory.
            </div>
          )}

          {email && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy-800">
                  <Mail className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Email
                  </p>
                  <p className="truncate text-sm font-bold text-navy-900">{email}</p>
                </div>
              </div>
              <a
                href={`mailto:${email}`}
                className="rounded-lg bg-navy-900 px-3 py-2 text-xs font-semibold text-white hover:bg-navy-800"
              >
                Email
              </a>
            </div>
          )}
        </div>

        <div className="flex items-start gap-2.5 rounded-xl bg-teal-50/70 p-3 text-xs text-teal-900">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
          <p>
            Safety tip: Confirm the exact wage, working hours, and site location before starting any
            job. Never pay registration fees to employers.
          </p>
        </div>

        <Button variant="outline" fullWidth onClick={onClose}>
          Close
        </Button>
      </div>
    </Modal>
  );
}
