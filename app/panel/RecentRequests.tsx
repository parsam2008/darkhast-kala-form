"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import type { PanelRecentRequest } from "./types";
import {
  formatCount,
  formatFullDate,
  formatRelativeDate,
  getRequestCode,
  STATUS_META,
} from "./panelFormatting";
import PanelIcon from "./PanelIcon";

type RecentRequestsProps = {
  requests: PanelRecentRequest[];
};

const getRequestHref = (request: PanelRecentRequest) =>
  request.status === "active"
    ? `/Show-Requests?track=${encodeURIComponent(request._id)}`
    : "/Show-Requests?view=history";

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

const RecentRequests = ({ requests }: RecentRequestsProps) => {
  const isHydrated = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );

  return (
    <article className="overflow-hidden rounded-[26px] border border-slate-200 bg-white shadow-[0_16px_40px_-32px_rgba(15,23,42,0.7)]">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-6">
        <div>
          <p className="text-[11px] font-bold text-[#BF0016]">آخرین ثبت‌ها</p>
          <h2 className="mt-1 text-lg font-bold text-slate-900">
            درخواست‌های اخیر
          </h2>
        </div>
        <Link
          href="/Show-Requests"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-600 transition-colors hover:border-[#BF0016]/30 hover:bg-rose-50 hover:text-[#BF0016] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0016]"
        >
          همهٔ درخواست‌ها
          <PanelIcon name="arrowLeft" className="h-3.5 w-3.5" />
        </Link>
      </header>

      {requests.length === 0 ? (
        <div className="flex flex-col items-center px-6 py-12 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-[#BF0016] ring-1 ring-rose-100">
            <PanelIcon name="inbox" className="h-8 w-8" />
          </span>
          <h3 className="mt-4 text-base font-bold text-slate-800">
            هنوز درخواستی ثبت نکرده‌ای
          </h3>
          <p className="mt-2 max-w-sm text-sm leading-7 text-slate-500">
            اولین درخواستت را ثبت کن تا وضعیت و مسیر پیگیری آن در پنل نمایش داده
            شود.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#BF0016] to-[#8E000F] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-red-950/15 transition hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0016]"
          >
            <PanelIcon name="plus" className="h-4 w-4" />
            ثبت اولین درخواست
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {requests.map((request) => {
            const meta = STATUS_META[request.status];
            const href = getRequestHref(request);
            return (
              <li
                key={request._id}
                className="group flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center sm:gap-4 sm:px-6"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-50 to-rose-100 text-[#BF0016] ring-1 ring-rose-100">
                  <PanelIcon name="package" className="h-5 w-5" />
                </span>

                <div className="min-w-0 flex-1">
                  <h3 className="break-words text-sm font-bold leading-6 text-slate-900">
                    {request.commodityDescription}
                  </h3>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                    <span className="break-words">{request.requestUnit}</span>
                    <span
                      aria-hidden="true"
                      className="h-1 w-1 rounded-full bg-slate-300"
                    />
                    <span>تعداد: {formatCount(request.quantity)}</span>
                    <span
                      aria-hidden="true"
                      className="h-1 w-1 rounded-full bg-slate-300"
                    />
                    <span>
                      {isHydrated
                        ? formatRelativeDate(request.createdAt)
                        : formatFullDate(request.createdAt)}
                    </span>
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <span className="rounded-lg bg-slate-50 px-2 py-1 font-mono text-[10px] font-semibold tracking-wider text-slate-500 ring-1 ring-slate-200">
                    {getRequestCode(request._id)}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold ${meta.chip}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full ${meta.dot}`}
                    />
                    {meta.label}
                  </span>
                  <Link
                    href={href}
                    aria-label={
                      request.status === "active"
                        ? `پیگیری درخواست ${request.commodityDescription}`
                        : `مشاهدهٔ سوابق درخواست ${request.commodityDescription}`
                    }
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition-colors group-hover:border-[#BF0016]/30 group-hover:bg-rose-50 group-hover:text-[#BF0016] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0016]"
                  >
                    <PanelIcon name="arrowLeft" className="h-4 w-4" />
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </article>
  );
};

export default RecentRequests;
