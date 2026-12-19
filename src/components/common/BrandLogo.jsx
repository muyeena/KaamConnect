import React from 'react';
import { Link } from 'react-router-dom';

export default function BrandLogo({ dark = false, size = 'md', showTagline = false }) {
  const sizes = {
    sm: { box: 'h-8 w-8 rounded-lg', text: 'text-lg' },
    md: { box: 'h-10 w-10 rounded-xl', text: 'text-xl' },
    lg: { box: 'h-12 w-12 rounded-2xl', text: 'text-2xl' },
  };
  const s = sizes[size] || sizes.md;

  return (
    <Link to="/" className="inline-flex items-center gap-2.5 group focus:outline-none">
      <span
        className={`${s.box} flex items-center justify-center bg-navy-900 shadow-sm ring-1 ring-white/10 transition-transform duration-200 group-hover:scale-105`}
      >
        <svg viewBox="0 0 64 64" fill="none" className="h-3/4 w-3/4" aria-hidden="true">
          <path
            d="M17 16v32M17 33l15-17M24.5 25.5L36 48"
            stroke="#ffffff"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="45" cy="21" r="6.5" fill="#14a8a0" />
          <path
            d="M36.5 35.5c2.4 2.5 5.4 3.7 8.8 3.7 2.8 0 5.3-.8 7.5-2.2"
            stroke="#14a8a0"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-tight">
        <span
          className={`font-display font-extrabold tracking-tight ${s.text} ${
            dark ? 'text-white' : 'text-navy-900'
          }`}
        >
          Kaam<span className="text-teal-500">Connect</span>
        </span>
        {showTagline && (
          <span className={`text-[11px] font-medium ${dark ? 'text-slate-300' : 'text-slate-500'}`}>
            Local Skills. Local Opportunities.
          </span>
        )}
      </span>
    </Link>
  );
}
