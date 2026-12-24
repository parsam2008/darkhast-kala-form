"use client";

import type { PanelStatus, PanelStats } from "./types";
import { formatCount, STATUS_META } from "./panelFormatting";

type StatusDonutProps = {
  stats: PanelStats;
};

const STATUS_ORDER: PanelStatus[] = ["active", "completed", "cancelled"];
const StatusDonut = ({ stats }: StatusDonutProps) => {
  return (
    <article className="flex h-full min-w-0 flex-col rounded-[26px] border border-slate-200 bg-white p-5 shadow-[0_16px_40px_-32px_rgba(15,23,42,0.7)] sm:p-6">
      <header>
        <p className="text-[11px] font-bold text-[#BF0016]">ترکیب وضعیت</p>
        <h2 className="mt-1 text-lg font-bold text-slate-900">
          وضعیت درخواست‌ها
        </h2>
      </header>

      <ul className="mt-4 grid flex-1 content-start gap-2">
        {STATUS_ORDER.map((status) => {
          const meta = STATUS_META[status];
          return (
            <li key={status} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3">
              <span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: meta.color }} />
              <span className="min-w-0 flex-1 text-sm font-medium text-slate-700">{meta.label}</span>
              <span className="shrink-0 text-lg font-bold text-slate-900">{formatCount(stats[status])}</span>
            </li>
          );
        })}
      </ul>
    </article>
  );
};

export default StatusDonut;
