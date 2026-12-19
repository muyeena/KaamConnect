import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, Eye, EyeOff, Shield } from 'lucide-react';
import Button from '../components/common/Button';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function AdminLoginPage() {
  const { loginWithRole, isFirebaseConfigured } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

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
      await loginWithRole(email, password, 'admin');
      toast.success('Admin access verified.');
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-50 py-14 sm:py-20 min-h-[75vh]">
      <div className="kc-container max-w-md">
        <div className="kc-card p-7 sm:p-8 border-t-4 border-t-navy-900">
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-900 text-teal-400">
              <Shield className="h-7 w-7" />
            </div>
            <h1 className="mt-4 font-display text-2xl font-extrabold text-navy-900">
              Admin Portal Login
            </h1>
            <p className="mt-1 text-xs text-slate-600">
              Authorized KaamConnect administrators only. Role-based access is enforced by Firebase Security Rules.
            </p>
          </div>

          {!isFirebaseConfigured && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <p>
                Configure Firebase credentials in <code className="font-semibold">.env</code> and provision an admin user document (<code className="font-semibold">users/{'{uid}'}.role = "admin"</code>) as described in README.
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
              <label className="kc-label">Admin Email</label>
              <input
                type="email"
                className="kc-input"
                placeholder="admin@yourdomain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="kc-label">Password</label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  className="kc-input pr-11"
                  placeholder="Enter password"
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
              Sign In to Admin Panel
            </Button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-500">
            Not an admin?{' '}
            <Link to="/login" className="font-semibold text-teal-700 hover:underline">
              Return to Login Selection
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
