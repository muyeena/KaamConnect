import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, Camera, Eye, EyeOff, HardHat } from 'lucide-react';
import Button from '../components/common/Button';
import { CATEGORY_NAMES, COMMON_LOCATIONS } from '../constants/categories';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  isValidEmail,
  isValidIndianPhone,
  parseSkillsInput,
  validatePassword,
} from '../utils/validation';

export default function WorkerRegisterPage() {
  const { registerWorker, isFirebaseConfigured } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    password: '',
    location: '',
    village: '',
    skillsText: '',
    experienceYears: '1',
    expectedWage: '700',
    preferredCategory: CATEGORY_NAMES[1], // Plumbing default or selectable
    bio: '',
    isPublic: true,
    sharePhone: true,
    shareEmail: false,
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      toast.error('Please pick a photo smaller than 3 MB.');
      return;
    }
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!isValidIndianPhone(form.phone)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (form.email.trim() && !isValidEmail(form.email)) {
      setError('Please enter a valid email address or leave email blank.');
      return;
    }
    const pwdErr = validatePassword(form.password);
    if (pwdErr) {
      setError(pwdErr);
      return;
    }
    if (!form.location.trim()) {
      setError('Please enter your town or city.');
      return;
    }
    const skills = parseSkillsInput(form.skillsText);
    if (skills.length === 0) {
      setError('Please add at least one skill (e.g., Plumbing, Pipe fitting).');
      return;
    }
    if (Number(form.expectedWage) < 100) {
      setError('Please enter a valid expected daily wage (minimum ₹100).');
      return;
    }

    setSubmitting(true);
    try {
      await registerWorker({ ...form, skills }, photoFile);
      toast.success('Worker account created! Welcome to KaamConnect.');
      navigate('/worker/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 py-10 sm:py-14">
      <div className="kc-container max-w-2xl">
        <div className="kc-card p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 border border-teal-200">
              <HardHat className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-extrabold text-navy-900">
                Worker Registration
              </h1>
              <p className="text-sm text-slate-600">
                Free profile to find local jobs matching your skills and daily wage.
              </p>
            </div>
          </div>

          {!isFirebaseConfigured && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <p>
                Firebase credentials are not configured yet. Add <code className="font-semibold">VITE_FIREBASE_*</code> keys in <code className="font-semibold">.env</code> to save new worker accounts to Firebase.
              </p>
            </div>
          )}

          {error && (
            <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Profile Photo */}
            <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              {photoPreview ? (
                <img
                  src={photoPreview}
                  alt="Preview"
                  className="h-16 w-16 rounded-2xl object-cover border border-slate-300"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white border border-dashed border-slate-300 text-slate-400">
                  <Camera className="h-6 w-6" />
                </div>
              )}
              <div>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-white border border-slate-300 px-3.5 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-100">
                  Upload Profile Photo (optional)
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handlePhotoChange}
                  />
                </label>
                <p className="mt-1 text-[11px] text-slate-500">JPG, PNG or WebP (max 3 MB)</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="kc-label">Full Name *</label>
                <input
                  type="text"
                  className="kc-input"
                  placeholder="e.g., Raju Naik"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="kc-label">Mobile Number (10 digits) *</label>
                <input
                  type="tel"
                  className="kc-input"
                  placeholder="e.g., 9876543210"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="kc-label">Email Address (optional)</label>
                <input
                  type="email"
                  className="kc-input"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>

              <div>
                <label className="kc-label">Password (min 6 chars) *</label>
                <div className="relative">
                  <input
                    type={showPwd ? 'text' : 'password'}
                    className="kc-input pr-11"
                    placeholder="Create a password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((v) => !v)}
                    className="absolute right-3 top-3 text-slate-400 hover:text-navy-900"
                    aria-label="Toggle password"
                  >
                    {showPwd ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="kc-label">Town / City Location *</label>
                <input
                  type="text"
                  list="kc-wreg-locs"
                  className="kc-input"
                  placeholder="e.g., Mangalore"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  required
                />
                <datalist id="kc-wreg-locs">
                  {COMMON_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="kc-label">Village / Locality / Area</label>
                <input
                  type="text"
                  className="kc-input"
                  placeholder="e.g., Kankanady"
                  value={form.village}
                  onChange={(e) => setForm({ ...form, village: e.target.value })}
                />
              </div>

              <div>
                <label className="kc-label">Preferred Job Category *</label>
                <select
                  className="kc-input"
                  value={form.preferredCategory}
                  onChange={(e) => setForm({ ...form, preferredCategory: e.target.value })}
                >
                  {CATEGORY_NAMES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="kc-label">Skills (comma separated) *</label>
                <input
                  type="text"
                  className="kc-input"
                  placeholder="e.g., Plumbing, Pipe fitting, Leak repair"
                  value={form.skillsText}
                  onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="kc-label">Work Experience (Years) *</label>
                <input
                  type="number"
                  min="0"
                  max="50"
                  className="kc-input"
                  value={form.experienceYears}
                  onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="kc-label">Expected Daily Wage (₹) *</label>
                <input
                  type="number"
                  min="100"
                  className="kc-input"
                  placeholder="e.g., 700"
                  value={form.expectedWage}
                  onChange={(e) => setForm({ ...form, expectedWage: e.target.value })}
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="kc-label">Short Description About You</label>
                <textarea
                  className="kc-input min-h-[90px]"
                  placeholder="Briefly share your work experience, tools you carry, or languages spoken..."
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  maxLength={400}
                />
              </div>
            </div>

            {/* Privacy Preferences */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-navy-800">
                Public Directory Privacy
              </p>
              <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isPublic}
                  onChange={(e) => setForm({ ...form, isPublic: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                />
                Show my profile in the Find Skilled Workers directory
              </label>
              <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.sharePhone}
                  onChange={(e) => setForm({ ...form, sharePhone: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                />
                Allow employers to see my mobile number
              </label>
              <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.shareEmail}
                  disabled={!form.email.trim()}
                  onChange={(e) => setForm({ ...form, shareEmail: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                />
                Allow employers to see my email address
              </label>
            </div>

            <Button type="submit" variant="secondary" size="lg" fullWidth loading={submitting}>
              Create Free Worker Account
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already have a worker account?{' '}
            <Link to="/login/worker" className="font-bold text-teal-700 hover:underline">
              Log in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
