import React, { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { CATEGORY_NAMES, COMMON_LOCATIONS, JOB_DURATIONS } from '../../constants/categories';
import { parseSkillsInput, validateWageRange } from '../../utils/validation';

const INITIAL_FORM = {
  title: '',
  description: '',
  requiredSkillsText: '',
  category: CATEGORY_NAMES[0],
  location: '',
  area: '',
  wageMin: '',
  wageMax: '',
  workersNeeded: 1,
  duration: JOB_DURATIONS[1],
  workingHours: '8:30 AM – 5:30 PM',
  requiredExperience: 0,
  contactName: '',
  contactPhone: '',
  contactEmail: '',
  expiresAt: '',
};

export default function JobFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialJob = null,
  employerProfile = null,
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialJob) {
      setForm({
        title: initialJob.title || '',
        description: initialJob.description || '',
        requiredSkillsText: Array.isArray(initialJob.requiredSkills)
          ? initialJob.requiredSkills.join(', ')
          : '',
        category: initialJob.category || CATEGORY_NAMES[0],
        location: initialJob.location || '',
        area: initialJob.area || '',
        wageMin: initialJob.wageMin || '',
        wageMax: initialJob.wageMax || '',
        workersNeeded: initialJob.workersNeeded || 1,
        duration: initialJob.duration || JOB_DURATIONS[1],
        workingHours: initialJob.workingHours || '8:30 AM – 5:30 PM',
        requiredExperience: initialJob.requiredExperience || 0,
        contactName: initialJob.contactName || '',
        contactPhone: initialJob.contactPhone || '',
        contactEmail: initialJob.contactEmail || '',
        expiresAt: initialJob.expiresAt || '',
      });
    } else {
      setForm({
        ...INITIAL_FORM,
        location: employerProfile?.location || '',
        contactName: employerProfile?.contactPerson || employerProfile?.companyName || '',
        contactPhone: employerProfile?.phone || '',
        contactEmail: employerProfile?.email || '',
      });
    }
  }, [isOpen, initialJob, employerProfile]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.title.trim().length < 3) {
      setError('Please enter a clear job title (at least 3 characters).');
      return;
    }
    if (form.description.trim().length < 15) {
      setError('Please provide a helpful job description (at least 15 characters).');
      return;
    }
    const wageErr = validateWageRange(form.wageMin, form.wageMax);
    if (wageErr) {
      setError(wageErr);
      return;
    }
    const skills = parseSkillsInput(form.requiredSkillsText);
    if (skills.length === 0) {
      setError('Please enter at least one required skill.');
      return;
    }
    if (!form.location.trim()) {
      setError('Please specify the work location.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        title: form.title.trim(),
        description: form.description.trim(),
        requiredSkills: skills,
        category: form.category,
        location: form.location.trim(),
        area: form.area.trim(),
        wageMin: Number(form.wageMin),
        wageMax: form.wageMax ? Number(form.wageMax) : Number(form.wageMin),
        workersNeeded: Math.max(1, Number(form.workersNeeded) || 1),
        duration: form.duration,
        workingHours: form.workingHours.trim(),
        requiredExperience: Math.max(0, Number(form.requiredExperience) || 0),
        contactName: form.contactName.trim(),
        contactPhone: form.contactPhone.trim(),
        contactEmail: form.contactEmail.trim(),
        expiresAt: form.expiresAt,
      });
      onClose?.();
    } catch (err) {
      setError(err.message || 'Failed to save job listing.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialJob ? 'Edit Job Posting' : 'Post a New Job'}
      subtitle="Fill in clear details so the right local workers can find and apply quickly."
      size="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
            {error}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="kc-label">Job Title *</label>
            <input
              type="text"
              className="kc-input"
              placeholder="e.g., Experienced Plumber for Bathroom Repair"
              value={form.title}
              onChange={(e) => handleChange('title', e.target.value)}
              required
            />
          </div>

          <div>
            <label className="kc-label">Job Category *</label>
            <select
              className="kc-input"
              value={form.category}
              onChange={(e) => handleChange('category', e.target.value)}
            >
              {CATEGORY_NAMES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="kc-label">Required Skills (comma separated) *</label>
            <input
              type="text"
              className="kc-input"
              placeholder="e.g., Plumbing, Pipe fitting, Leak repair"
              value={form.requiredSkillsText}
              onChange={(e) => handleChange('requiredSkillsText', e.target.value)}
              required
            />
          </div>

          <div className="sm:col-span-2">
            <label className="kc-label">Job Description *</label>
            <textarea
              className="kc-input min-h-[110px]"
              placeholder="Describe the daily tasks, whether tools/materials are provided, and any safety instructions..."
              value={form.description}
              onChange={(e) => handleChange('description', e.target.value)}
              required
            />
          </div>

          <div>
            <label className="kc-label">Town / City Location *</label>
            <input
              type="text"
              list="kc-job-locations"
              className="kc-input"
              placeholder="e.g., Mangalore"
              value={form.location}
              onChange={(e) => handleChange('location', e.target.value)}
              required
            />
            <datalist id="kc-job-locations">
              {COMMON_LOCATIONS.map((loc) => (
                <option key={loc} value={loc} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="kc-label">Specific Area / Landmark</label>
            <input
              type="text"
              className="kc-input"
              placeholder="e.g., Kankanady, Near Market"
              value={form.area}
              onChange={(e) => handleChange('area', e.target.value)}
            />
          </div>

          <div>
            <label className="kc-label">Minimum Daily Wage (₹) *</label>
            <input
              type="number"
              min="100"
              className="kc-input"
              placeholder="e.g., 700"
              value={form.wageMin}
              onChange={(e) => handleChange('wageMin', e.target.value)}
              required
            />
          </div>

          <div>
            <label className="kc-label">Maximum Daily Wage (₹)</label>
            <input
              type="number"
              min="100"
              className="kc-input"
              placeholder="e.g., 850"
              value={form.wageMax}
              onChange={(e) => handleChange('wageMax', e.target.value)}
            />
          </div>

          <div>
            <label className="kc-label">Number of Workers Required *</label>
            <input
              type="number"
              min="1"
              max="200"
              className="kc-input"
              value={form.workersNeeded}
              onChange={(e) => handleChange('workersNeeded', e.target.value)}
              required
            />
          </div>

          <div>
            <label className="kc-label">Job Duration *</label>
            <select
              className="kc-input"
              value={form.duration}
              onChange={(e) => handleChange('duration', e.target.value)}
            >
              {JOB_DURATIONS.map((dur) => (
                <option key={dur} value={dur}>
                  {dur}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="kc-label">Working Hours *</label>
            <input
              type="text"
              className="kc-input"
              placeholder="e.g., 8:30 AM – 5:30 PM"
              value={form.workingHours}
              onChange={(e) => handleChange('workingHours', e.target.value)}
              required
            />
          </div>

          <div>
            <label className="kc-label">Required Experience (Years)</label>
            <input
              type="number"
              min="0"
              max="40"
              className="kc-input"
              value={form.requiredExperience}
              onChange={(e) => handleChange('requiredExperience', e.target.value)}
            />
          </div>

          <div>
            <label className="kc-label">Contact Person *</label>
            <input
              type="text"
              className="kc-input"
              value={form.contactName}
              onChange={(e) => handleChange('contactName', e.target.value)}
              required
            />
          </div>

          <div>
            <label className="kc-label">Contact Mobile Number *</label>
            <input
              type="tel"
              className="kc-input"
              placeholder="+91 98XXXXXXXX"
              value={form.contactPhone}
              onChange={(e) => handleChange('contactPhone', e.target.value)}
              required
            />
          </div>

          <div>
            <label className="kc-label">Contact Email (optional)</label>
            <input
              type="email"
              className="kc-input"
              value={form.contactEmail}
              onChange={(e) => handleChange('contactEmail', e.target.value)}
            />
          </div>

          <div>
            <label className="kc-label">Listing Expiry Date (optional)</label>
            <input
              type="date"
              className="kc-input"
              value={form.expiresAt}
              onChange={(e) => handleChange('expiresAt', e.target.value)}
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="secondary" loading={submitting}>
            {initialJob ? 'Save Changes' : 'Post Job'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
