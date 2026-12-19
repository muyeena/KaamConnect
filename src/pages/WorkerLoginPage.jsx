import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertTriangle, Eye, EyeOff, HardHat } from 'lucide-react';
import Button from '../components/common/Button';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function WorkerLoginPage() {
  const { loginWithRole, resetPassword, isFirebaseConfigured } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim() || !password) {
      setError('Please enter your mobile number (or email) and password.');
      return;
    }
    setLoading(true);
    try {
      await loginWithRole(identifier, password, 'worker');
      toast.success('Welcome back! Loading your worker dashboard.');
      const dest = location.state?.from || '/worker/dashboard';
      navigate(dest, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async () => {
    if (!identifier.trim() || !identifier.includes('@')) {
      toast.info('Enter your registered email address in the field above to receive a reset link.');
      return;
    }
    try {
      await resetPassword(identifier);
      toast.success('Password reset email sent! Check your inbox.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="bg-slate-50 py-12 sm:py-16 min-h-[75vh]">
      <div className="kc-container max-w-md">
        <div className="kc-card p-7 sm:p-8">
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 border border-teal-200">
              <HardHat className="h-7 w-7" />
            </div>
            <h1 className="mt-4 font-display text-2xl font-extrabold text-navy-900">
              Worker Login
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Sign in with your mobile number or optional email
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
              <label className="kc-label">Mobile Number or Email</label>
              <input
                type="text"
                className="kc-input"
                placeholder="e.g., 9876543210 or name@example.com"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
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
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-3 text-slate-400 hover:text-navy-900"
                >
                  {showPwd ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <Button type="submit" variant="secondary" size="lg" fullWidth loading={loading}>
              Sign In as Worker
            </Button>
          </form>

          <div className="mt-6 space-y-2 border-t border-slate-100 pt-5 text-center text-sm text-slate-600">
            <p>
              New to KaamConnect?{' '}
              <Link to="/register/worker" className="font-bold text-teal-700 hover:underline">
                Create Worker Profile
              </Link>
            </p>
            <p className="text-xs">
              Looking to hire?{' '}
              <Link to="/login/employer" className="font-semibold text-navy-800 hover:underline">
                Employer Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
