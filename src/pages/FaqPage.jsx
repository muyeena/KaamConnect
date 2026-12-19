import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Search } from 'lucide-react';
import { FAQ_ITEMS } from '../constants/demoData';

export default function FaqPage() {
  const [query, setQuery] = useState('');
  const [openIdx, setOpenIdx] = useState(0);

  const filtered = FAQ_ITEMS.filter(
    (item) =>
      item.question.toLowerCase().includes(query.toLowerCase()) ||
      item.answer.toLowerCase().includes(query.toLowerCase()) ||
      item.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="bg-slate-50 py-14 sm:py-16 min-h-[75vh]">
      <div className="kc-container max-w-3xl">
        <div className="text-center">
          <h1 className="kc-section-title">Frequently Asked Questions</h1>
          <p className="kc-section-subtitle mx-auto">
            Clear answers about registration, smart skill matching, privacy, and safe local hiring.
          </p>
        </div>

        <div className="relative mt-8">
          <Search className="pointer-events-none absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
          <input
            type="text"
            className="kc-input pl-12 py-3.5 shadow-soft"
            placeholder="Search questions (e.g., email, matching, wage, safety)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="mt-8 space-y-3">
          {filtered.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.question} className="kc-card overflow-hidden">
                <button
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                      {item.category}
                    </span>
                    <h3 className="mt-0.5 font-display text-base font-bold text-navy-900">
                      {item.question}
                    </h3>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-5 w-5 shrink-0 text-teal-600" />
                  ) : (
                    <ChevronDown className="h-5 w-5 shrink-0 text-slate-400" />
                  )}
                </button>
                {isOpen && (
                  <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-4 text-sm leading-relaxed text-slate-700">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
          {filtered.length === 0 && (
            <p className="py-10 text-center text-sm text-slate-500">
              No questions matched your search.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
