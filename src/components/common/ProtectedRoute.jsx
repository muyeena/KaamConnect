import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';
import Button from './Button';

export default function ProtectedRoute({ allowedRoles = [], children }) {
  const { isAuthenticated, role, loading, isFirebaseConfigured } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingSpinner fullScreen label="Checking access..." />;
  }

  // If Firebase is not configured, send users to the appropriate login screen with a clear notice
  if (!isFirebaseConfigured) {
    const loginPath =
      allowedRoles[0] === 'employer'
        ? '/login/employer'
        : allowedRoles[0] === 'admin'
        ? '/login/admin'
        : '/login/worker';
    return <Navigate to={loginPath} state={{ from: location.pathname }} replace />;
  }

  if (!isAuthenticated) {
    const loginPath =
      allowedRoles[0] === 'employer'
        ? '/login/employer'
        : allowedRoles[0] === 'admin'
        ? '/login/admin'
        : '/login/worker';
    return <Navigate to={loginPath} state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    const dashboardPath =
      role === 'admin'
        ? '/admin'
        : role === 'employer'
        ? '/employer/dashboard'
        : '/worker/dashboard';
    return (
      <div className="kc-container flex min-h-[65vh] flex-col items-center justify-center py-16 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <ShieldAlert className="h-8 w-8" />
        </div>
        <h1 className="font-display text-2xl font-bold text-navy-900">Access Restricted</h1>
        <p className="mt-2 max-w-md text-sm text-slate-600">
          Your account role (<span className="font-semibold capitalize">{role}</span>) does not
          have permission to view this page.
        </p>
        <div className="mt-6">
          <Button onClick={() => (window.location.href = dashboardPath)}>
            Go to My Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return children;
}
