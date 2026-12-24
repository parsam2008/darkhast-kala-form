"use client";

import Link from "next/link";
import type { RequestFields, RequestView } from "./types";
import { getViewStats } from "./requestFormatting";

type RequestsHeroProps = {
  view: RequestView;
  requests: RequestFields[];
};

const VIEW_COPY: Record<RequestView, { eyebrow: string; description: string }> = {
  active: {
    eyebrow: "حساب کاربری شما",
    description: "وضعیت درخواست‌های در جریان را دنبال کنید، ویرایش کنید یا در صورت نیاز لغو کنید.",
  },
  history: {
    eyebrow: "بایگانی درخواست‌ها",
    description: "درخواست‌های تکمیل‌شده و لغوشدهٔ شما برای پیگیری بعدی در این بخش نگهداری می‌شوند.",
  },
};

const RequestsHero = ({ view, requests }: RequestsHeroProps) => {
  const copy = VIEW_COPY[view];
  const stats = getViewStats(requests, view);

  return (
    <header className="relative mb-6 overflow-hidden rounded-[32px] bg-gradient-to-br from-[#300812] via-[#8E000F] to-[#BF0016] p-6 text-white shadow-[0_26px_60px_-34px_rgba(142,0,15,0.85)] sm:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-28 h-72 w-72 rounded-full border border-white/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 right-10 h-64 w-64 rounded-full bg-white/10 blur-3xl"
      />

      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-bold text-rose-100">
            <span className="h-2 w-2 rounded-full bg-amber-300" />
            {copy.eyebrow}
          </p>
          <h1 className="mt-3 text-[26px] font-bold leading-tight sm:text-4xl">درخواست‌های من</h1>
          <p className="mt-3 text-sm leading-7 text-rose-100/85">{copy.description}</p>
        </div>

        <Link
          href="/"
          className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-2xl bg-white px-6 py-3 text-sm font-bold text-[#BF0016] shadow-[0_14px_30px_-18px_rgba(0,0,0,0.7)] transition hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
            <path d="M12 5v14m-7-7h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
          ثبت درخواست جدید
        </Link>
      </div>

      <dl className="relative mt-7 grid grid-cols-3 gap-2 sm:gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="min-w-0 rounded-2xl border border-white/15 bg-white/10 px-3 py-3 backdrop-blur-sm sm:px-4 sm:py-3.5"
          >
            <dt className="break-words text-[10px] font-medium text-rose-100/90 sm:text-[11px]">{stat.label}</dt>
            <dd className="mt-1.5 text-base font-bold leading-tight sm:text-2xl">{stat.value}</dd>
            {stat.hint && <p className="mt-1 hidden text-[11px] text-rose-100/70 sm:block">{stat.hint}</p>}
          </div>
        ))}
      </dl>
    </header>
  );
};

export default RequestsHero;
