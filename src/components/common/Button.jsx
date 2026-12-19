import React from 'react';
import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary:
    'bg-navy-900 text-white hover:bg-navy-800 focus:ring-navy-500/30 shadow-sm hover:shadow-md',
  secondary:
    'bg-teal-600 text-white hover:bg-teal-700 focus:ring-teal-500/30 shadow-sm hover:shadow-md',
  outline:
    'border-2 border-navy-900/15 bg-white text-navy-900 hover:border-teal-500 hover:bg-teal-50/60 hover:text-teal-800 focus:ring-teal-500/20',
  'outline-light':
    'border-2 border-white/30 bg-white/10 text-white backdrop-blur hover:bg-white/20 focus:ring-white/30',
  ghost:
    'bg-transparent text-slate-700 hover:bg-slate-100 hover:text-navy-900 focus:ring-slate-300/40',
  danger:
    'bg-rose-600 text-white hover:bg-rose-700 focus:ring-rose-500/30 shadow-sm',
  'danger-outline':
    'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 focus:ring-rose-500/20',
  success:
    'bg-emerald-600 text-white hover:bg-emerald-700 focus:ring-emerald-500/30 shadow-sm',
};

const SIZES = {
  sm: 'px-3.5 py-2 text-xs rounded-xl gap-1.5',
  md: 'px-5 py-2.5 text-sm rounded-xl gap-2',
  lg: 'px-6 py-3.5 text-base rounded-2xl gap-2.5',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-semibold transition-all duration-200 focus:outline-none focus:ring-4 disabled:cursor-not-allowed disabled:opacity-60 active:scale-[0.98] ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}
