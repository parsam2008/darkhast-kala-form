"use client";

import { useEffect, useState } from "react";
import type { PanelActivityBucket } from "./types";
import { formatCount, formatMonthLabel } from "./panelFormatting";

type ActivityChartProps = {
  buckets: PanelActivityBucket[];
};

const MIN_BAR_HEIGHT_PERCENT = 4;
const EMPTY_BAR_HEIGHT_PERCENT = 10;
const BAR_ANIMATION_STAGGER_MS = 70;

const getBarHeightPercent = (count: number, maxCount: number) => {
  if (count === 0 || maxCount === 0) return MIN_BAR_HEIGHT_PERCENT;
  return Math.max(
    EMPTY_BAR_HEIGHT_PERCENT,
    Math.round((count / maxCount) * 100),
  );
};

const ActivityChart = ({ buckets }: ActivityChartProps) => {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => setIsReady(true));
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  const maxCount = buckets.reduce(
    (max, bucket) => Math.max(max, bucket.count),
    0,
  );
  const rangeTotal = buckets.reduce((sum, bucket) => sum + bucket.count, 0);
  const summary = buckets
    .map(
      (bucket) =>
        `${formatMonthLabel(bucket.monthStart)}: ${formatCount(bucket.count)}`,
    )
    .join("، ");

  return (
    <article className="flex h-full flex-col rounded-[26px] border border-slate-200 bg-white p-5 shadow-[0_16px_40px_-32px_rgba(15,23,42,0.7)] sm:p-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold text-[#BF0016]">روند ثبت</p>
          <h2 className="mt-1 text-lg font-bold text-slate-900">
            فعالیت ۶ ماه اخیر
          </h2>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full bg-slate-50 px-3 py-1.5 text-[11px] font-bold text-slate-600 ring-1 ring-slate-200">
          مجموع دوره: {formatCount(rangeTotal)}
        </span>
      </header>

      <div
        role="img"
        aria-label={`نمودار تعداد درخواست‌های ثبت‌شده در شش ماه اخیر. ${summary}`}
        className="relative mt-6 flex-1"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 bottom-7"
        >
          {[25, 50, 75].map((top) => (
            <span
              key={top}
              className="absolute inset-x-0 border-t border-dashed border-slate-100"
              style={{ top: `${top}%` }}
            />
          ))}
        </div>

        <ul className="relative flex h-full min-h-44 items-end gap-2 sm:gap-3">
          {buckets.map((bucket, index) => {
            const heightPercent = getBarHeightPercent(bucket.count, maxCount);
            const monthLabel = formatMonthLabel(bucket.monthStart);
            const isCurrentMonth = index === buckets.length - 1;

            return (
              <li
                key={bucket.month}
                title={`${monthLabel}: ${formatCount(bucket.count)} درخواست`}
                className="flex h-full flex-1 flex-col items-center justify-end gap-2"
              >
                <span
                  className={`text-[11px] font-bold ${
                    bucket.count > 0 ? "text-slate-600" : "text-transparent"
                  }`}
                >
                  {formatCount(bucket.count)}
                </span>
                <div className="flex w-full flex-1 items-end justify-center">
                  <div
                    className={`w-full max-w-9 rounded-t-[10px] transition-[height] duration-700 ease-out ${
                      bucket.count === 0
                        ? "bg-slate-200"
                        : isCurrentMonth
                          ? "bg-gradient-to-t from-[#8E000F] to-[#BF0016] shadow-[0_-8px_20px_-10px_rgba(191,0,22,0.8)]"
                          : "bg-gradient-to-t from-rose-200 to-rose-300"
                    }`}
                    style={{
                      height: isReady ? `${heightPercent}%` : "0%",
                      transitionDelay: `${index * BAR_ANIMATION_STAGGER_MS}ms`,
                    }}
                  />
                </div>
                <span
                  className={`text-[11px] font-medium ${
                    isCurrentMonth ? "text-[#BF0016]" : "text-slate-500"
                  }`}
                >
                  {monthLabel}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <p className="mt-4 text-[11px] leading-5 text-slate-400">
        بر اساس تاریخ ثبت هر درخواست؛ ماه جاری با رنگ پررنگ‌تر مشخص شده است.
      </p>
    </article>
  );
};

export default ActivityChart;
