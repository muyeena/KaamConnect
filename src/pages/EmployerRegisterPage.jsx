import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, Building2, Eye, EyeOff } from 'lucide-react';
import Button from '../components/common/Button';
import { COMMON_LOCATIONS, EMPLOYER_TYPES } from '../constants/categories';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { isValidEmail, isValidIndianPhone, validatePassword } from '../utils/validation';

export default function EmployerRegisterPage() {
  const { registerEmployer, isFirebaseConfigured } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    companyName: '',
    contactPerson: '',
    phone: '',
    email: '',
    password: '',
    location: '',
    employerType: EMPLOYER_TYPES[0],
  });
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.companyName.trim().length < 2) {
      setError('Please enter your employer or company name.');
      return;
    }
    if (form.contactPerson.trim().length < 2) {
      setError('Please enter the contact person’s name.');
      return;
    }
    if (!isValidIndianPhone(form.phone)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!isValidEmail(form.email)) {
      setError('Please enter a valid email address.');
      return;
    }
    const pwdErr = validatePassword(form.password);
    if (pwdErr) {
      setError(pwdErr);
      return;
    }
    if (!form.location.trim()) {
      setError('Please enter your business location.');
      return;
    }

    setSubmitting(true);
    try {
      await registerEmployer(form);
      toast.success('Employer account created! Start posting jobs or finding workers.');
      navigate('/employer/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 py-10 sm:py-14">
      <div className="kc-container max-w-xl">
        <div className="kc-card p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-50 text-navy-800 border border-navy-200">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-extrabold text-navy-900">
                Employer Registration
              </h1>
              <p className="text-sm text-slate-600">
                Post local job listings and discover skilled daily wage workers.
              </p>
            </div>
          </div>

          {!isFirebaseConfigured && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <p>
                Firebase credentials are not configured yet. Add <code className="font-semibold">VITE_FIREBASE_*</code> keys in <code className="font-semibold">.env</code> to save employer accounts.
              </p>
            </div>
          )}

          {error && (
            <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="kc-label">Employer or Company Name *</label>
                <input
                  type="text"
                  className="kc-input"
                  placeholder="e.g., Coastal Home Builders"
                  value={form.companyName}
                  onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="kc-label">Contact Person’s Name *</label>
                <input
                  type="text"
                  className="kc-input"
                  placeholder="e.g., Ramesh Shetty"
                  value={form.contactPerson}
                  onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="kc-label">Employer Type *</label>
                <select
                  className="kc-input"
                  value={form.employerType}
                  onChange={(e) => setForm({ ...form, employerType: e.target.value })}
                >
                  {EMPLOYER_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="kc-label">Mobile Number (10 digits) *</label>
                <input
                  type="tel"
                  className="kc-input"
                  placeholder="98XXXXXXXX"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="kc-label">Email Address *</label>
                <input
                  type="email"
                  className="kc-input"
                  placeholder="business@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="kc-label">Business Location *</label>
                <input
                  type="text"
                  list="kc-ereg-locs"
                  className="kc-input"
                  placeholder="e.g., Mangalore"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  required
                />
                <datalist id="kc-ereg-locs">
                  {COMMON_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc} />
                  ))}
                </datalist>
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
            </div>

            <Button type="submit" variant="primary" size="lg" fullWidth loading={submitting}>
              Create Employer Account
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already registered?{' '}
            <Link to="/login/employer" className="font-bold text-teal-700 hover:underline">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
