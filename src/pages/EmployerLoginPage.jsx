import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertTriangle, Building2, Eye, EyeOff } from 'lucide-react';
import Button from '../components/common/Button';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function EmployerLoginPage() {
  const { loginWithRole, resetPassword, isFirebaseConfigured } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await loginWithRole(email, password, 'employer');
      toast.success('Welcome back! Loading your employer dashboard.');
      const dest = location.state?.from || '/employer/dashboard';
      navigate(dest, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async () => {
    if (!email.includes('@')) {
      toast.info('Enter your registered email address first.');
      return;
    }
    try {
      await resetPassword(email);
      toast.success('Password reset link sent to your email.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="bg-slate-50 py-12 sm:py-16 min-h-[75vh]">
      <div className="kc-container max-w-md">
        <div className="kc-card p-7 sm:p-8">
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-50 text-navy-800 border border-navy-200">
              <Building2 className="h-7 w-7" />
            </div>
            <h1 className="mt-4 font-display text-2xl font-extrabold text-navy-900">
              Employer Login
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Post jobs and hire skilled workers near you
            </p>
          </div>

          {!isFirebaseConfigured && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <p>
                Firebase credentials are not configured yet. Add <code className="font-semibold">VITE_FIREBASE_*</code> keys to <code className="font-semibold">.env</code> to enable live login.
              </p>
            </div>
          )}

          {error && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="kc-label">Email Address</label>
              <input
                type="email"
                className="kc-input"
                placeholder="business@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium text-navy-800">Password</label>
                <button
                  type="button"
                  onClick={handleForgot}
                  className="text-xs font-semibold text-teal-700 hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  className="kc-input pr-11"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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

            <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
              Sign In as Employer
            </Button>
          </form>

          <div className="mt-6 space-y-2 border-t border-slate-100 pt-5 text-center text-sm text-slate-600">
            <p>
              New employer?{' '}
              <Link to="/register/employer" className="font-bold text-teal-700 hover:underline">
                Register Business / Individual
              </Link>
            </p>
            <p className="text-xs">
              Looking for daily wage work?{' '}
              <Link to="/login/worker" className="font-semibold text-navy-800 hover:underline">
                Worker Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
