import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Search } from 'lucide-react';
import Button from '../components/common/Button';

export default function NotFoundPage() {
  return (
    <div className="kc-container flex min-h-[65vh] flex-col items-center justify-center py-20 text-center">
      <p className="font-display text-7xl font-extrabold text-teal-600">404</p>
      <h1 className="mt-3 font-display text-2xl font-bold text-navy-900 sm:text-3xl">
        Page Not Found
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        The page you’re looking for doesn’t exist or may have moved.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link to="/">
          <Button variant="primary">
            <Home className="h-4 w-4" />
            Go Home
          </Button>
        </Link>
        <Link to="/jobs">
          <Button variant="outline">
            <Search className="h-4 w-4" />
            Find Jobs
          </Button>
        </Link>
      </div>
    </div>
  );
}
