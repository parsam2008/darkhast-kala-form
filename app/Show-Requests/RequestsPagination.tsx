"use client";

import type { PageItem } from "./types";
import { formatCount } from "./requestFormatting";

type RequestsPaginationProps = {
  pageCount: number;
  visiblePage: number;
  totalCount: number;
  pageSize: number;
  items: PageItem[];
  onSelect: (page: number) => void;
};

const ARROW_ICON = {
  next: "M19 12H5m0 0 6 6m-6-6 6-6",
  previous: "M5 12h14m0 0-6-6m6 6-6 6",
} as const;

const RequestsPagination = ({
  pageCount,
  visiblePage,
  totalCount,
  pageSize,
  items,
  onSelect,
}: RequestsPaginationProps) => {
  const firstOnPage = (visiblePage - 1) * pageSize + 1;
  const lastOnPage = Math.min(visiblePage * pageSize, totalCount);

  return (
    <nav
      aria-label="صفحه‌بندی درخواست‌ها"
      className="mt-6 flex flex-col gap-4 rounded-[26px] border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5"
    >
      <p className="text-center text-xs font-medium text-slate-500 sm:text-start">
        نمایش <span className="font-bold text-slate-800">{formatCount(firstOnPage)}</span> تا{" "}
        <span className="font-bold text-slate-800">{formatCount(lastOnPage)}</span> از{" "}
        <span className="font-bold text-slate-800">{formatCount(totalCount)}</span> درخواست
      </p>

      <div className="flex items-center justify-center gap-1.5" dir="rtl">
        <button
          type="button"
          aria-label="صفحه قبل"
          disabled={visiblePage === 1}
          onClick={() => onSelect(Math.max(visiblePage - 1, 1))}
          className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 text-xs font-bold text-slate-700 transition-colors hover:border-[#BF0016]/30 hover:bg-rose-50 hover:text-[#BF0016] disabled:cursor-not-allowed disabled:opacity-40"
        >
          قبلی
          <svg viewBox="0 0 24 24" fill="none" className="h-3.5 w-3.5" aria-hidden="true">
            <path d={ARROW_ICON.previous} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        {items.map((item) =>
          typeof item === "number" ? (
            <button
              key={item}
              type="button"
              aria-label={`صفحه ${formatCount(item)}`}
              aria-current={visiblePage === item ? "page" : undefined}
              onClick={() => onSelect(item)}
              className={`h-11 min-w-11 rounded-xl px-2 text-sm font-bold transition-all ${
                visiblePage === item
                  ? "bg-gradient-to-l from-[#BF0016] to-[#8E000F] text-white shadow-[0_10px_20px_-12px_rgba(142,0,15,0.95)]"
                  : "border border-slate-200 text-slate-600 hover:border-[#BF0016]/30 hover:bg-rose-50 hover:text-[#BF0016]"
              }`}
            >
              {formatCount(item)}
            </button>
          ) : (
            <span key={item} aria-hidden="true" className="px-1 text-slate-400">
              …
            </span>
          ),
        )}

        <button
          type="button"
          aria-label="صفحه بعد"
          disabled={visiblePage === pageCount}
          onClick={() => onSelect(Math.min(visiblePage + 1, pageCount))}
          className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 text-xs font-bold text-slate-700 transition-colors hover:border-[#BF0016]/30 hover:bg-rose-50 hover:text-[#BF0016] disabled:cursor-not-allowed disabled:opacity-40"
        >
          بعدی
          <svg viewBox="0 0 24 24" fill="none" className="h-3.5 w-3.5" aria-hidden="true">
            <path d={ARROW_ICON.next} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </nav>
  );
};

export default RequestsPagination;
