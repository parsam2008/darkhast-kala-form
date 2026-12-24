"use client";

import type { RequestView } from "./types";

type RequestsTabsProps = {
  view: RequestView;
  onChange: (view: RequestView) => void;
};

const TABS: Array<{ view: RequestView; label: string; icon: string }> = [
  { view: "active", label: "درخواست‌های جاری", icon: "M4 7h16M4 12h16M4 17h10" },
  { view: "history", label: "سوابق درخواست", icon: "M12 8v4l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" },
];

const RequestsTabs = ({ view, onChange }: RequestsTabsProps) => (
  <nav
    aria-label="نمای درخواست‌ها"
    className="mb-6 flex gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm"
  >
    {TABS.map((tab) => {
      const isActive = view === tab.view;
      return (
        <button
          key={tab.view}
          type="button"
          onClick={() => onChange(tab.view)}
          aria-current={isActive ? "page" : undefined}
          className={`flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl px-3 text-sm font-bold transition-all ${
            isActive
              ? "bg-gradient-to-l from-[#BF0016] to-[#8E000F] text-white shadow-[0_12px_24px_-14px_rgba(142,0,15,0.9)]"
              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          }`}
        >
          <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
            <path d={tab.icon} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {tab.label}
        </button>
      );
    })}
  </nav>
);

export default RequestsTabs;
