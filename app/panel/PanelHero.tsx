"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { PanelStats, PanelUser } from "./types";
import { formatCount, formatFullDate, getGreeting } from "./panelFormatting";
import PanelIcon from "./PanelIcon";

type PanelHeroProps = {
  user: PanelUser;
  stats: PanelStats;
};

const DOT_PATTERN_STYLE = {
  backgroundImage:
    "radial-gradient(rgba(255,255,255,0.16) 1px, transparent 1px)",
  backgroundSize: "20px 20px",
  maskImage: "linear-gradient(to left, rgba(0,0,0,0.9), transparent 70%)",
  WebkitMaskImage:
    "linear-gradient(to left, rgba(0,0,0,0.9), transparent 70%)",
};

const PanelHero = ({ user, stats }: PanelHeroProps) => {
  const [greeting, setGreeting] = useState("");
  useEffect(() => setGreeting(getGreeting()), []);
  const initial = Array.from(user.username)[0]?.toUpperCase() ?? "؟";
  const activeSummary =
    stats.total === 0
      ? "اولین درخواستت را ثبت کن تا مسیر پیگیری‌اش همین‌جا نمایش داده شود."
      : stats.active > 0
        ? `${formatCount(stats.active)} درخواست در جریان داری و ${formatCount(stats.total - stats.active)} درخواست هم بایگانی شده است.`
        : "همهٔ درخواست‌هایت تعیین تکلیف شده‌اند؛ می‌توانی درخواست تازه‌ای ثبت کنی.";

  return (
    <header className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#24060d] via-[#7A000D] to-[#BF0016] p-6 text-white shadow-[0_34px_80px_-36px_rgba(142,0,15,0.95)] sm:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-70"
        style={DOT_PATTERN_STYLE}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-28 h-80 w-80 rounded-full border border-white/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-10 -top-14 h-56 w-56 rounded-full border border-white/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 right-16 h-72 w-72 rounded-full bg-rose-400/20 blur-3xl"
      />

      <div className="relative flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-bold text-rose-100 backdrop-blur">
              <PanelIcon name="sparkle" className="h-3.5 w-3.5 text-amber-300" />
              پنل کاربری
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/25 bg-emerald-400/15 px-3.5 py-1.5 text-[11px] font-bold text-emerald-100">
              <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_10px_rgba(110,231,183,0.9)]" />
              حساب فعال
            </span>
          </div>

          <div className="mt-6 flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[22px] bg-white/15 text-2xl font-black text-white ring-1 ring-white/30 backdrop-blur sm:h-[72px] sm:w-[72px] sm:text-3xl">
              {initial}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-rose-100/80">{greeting}،</p>
              <h1 className="break-words text-[26px] font-bold leading-tight sm:text-4xl">
                {user.username}
              </h1>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-rose-100/75">
                <PanelIcon name="calendar" className="h-3.5 w-3.5" />
                {user.joinedAt
                  ? `عضو از ${formatFullDate(user.joinedAt)}`
                  : "عضو سامانه درخواست کالا"}
              </p>
            </div>
          </div>

          <p className="mt-5 max-w-xl text-sm leading-7 text-rose-100/85">
            {activeSummary}
          </p>
        </div>

        <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row lg:flex-col">
          <Link
            href="/"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-white px-6 py-3 text-sm font-bold text-[#BF0016] shadow-[0_16px_34px_-18px_rgba(0,0,0,0.8)] transition hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <PanelIcon name="plus" className="h-4 w-4" />
            ثبت درخواست جدید
          </Link>
          <Link
            href="/Show-Requests"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <PanelIcon name="list" className="h-4 w-4" />
            درخواست‌های من
          </Link>
        </div>
      </div>

      <dl className="relative mt-7 grid grid-cols-1 gap-2.5 border-t border-white/15 pt-5 sm:grid-cols-3">
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.07] px-4 py-3 backdrop-blur-sm">
          <dt className="text-[11px] font-medium text-rose-100/80">
            درخواست‌های در جریان
          </dt>
          <dd className="text-xl font-bold">{formatCount(stats.active)}</dd>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.07] px-4 py-3 backdrop-blur-sm">
          <dt className="text-[11px] font-medium text-rose-100/80">
            اقلام در انتظار تأمین
          </dt>
          <dd className="text-xl font-bold">
            {formatCount(stats.activeQuantity)}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.07] px-4 py-3 backdrop-blur-sm">
          <dt className="text-[11px] font-medium text-rose-100/80">
            کل درخواست‌های ثبت‌شده
          </dt>
          <dd className="text-xl font-bold">{formatCount(stats.total)}</dd>
        </div>
      </dl>
    </header>
  );
};

export default PanelHero;
