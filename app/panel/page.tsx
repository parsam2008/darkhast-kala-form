"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { PanelData } from "./types";
import PanelHero from "./PanelHero";
import PanelStatCards from "./PanelStatCards";
import StatusDonut from "./StatusDonut";
import ActivityChart from "./ActivityChart";
import RecentRequests from "./RecentRequests";
import AccountCard from "./AccountCard";
import PanelSkeleton from "./PanelSkeleton";
import PanelIcon from "./PanelIcon";
import WorkflowInbox from "./WorkflowInbox";
import { formatFullDate } from "./panelFormatting";

type PanelViewState = "loading" | "ready" | "unauthenticated" | "error";

export default function PanelPage() {
  const [data, setData] = useState<PanelData | null>(null);
  const [viewState, setViewState] = useState<PanelViewState>("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [fromDate, setFromDate] = useState("");

  useEffect(() => {
    let active = true;

    const loadPanel = async () => {
      setViewState("loading");
      setErrorMessage("");
      try {
        const params = new URLSearchParams();
        if (fromDate) params.set("from", fromDate);
        const response = await fetch(`/api/panel?${params.toString()}`, {
          cache: "no-store",
        });
        const payload = await response.json();
        if (response.status === 401) {
          if (active) setViewState("unauthenticated");
          return;
        }
        if (!response.ok) {
          throw new Error(payload.message || "دریافت اطلاعات پنل ناموفق بود.");
        }
        if (active) {
          setData(payload as PanelData);
          setViewState("ready");
        }
      } catch (error) {
        if (active) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "دریافت اطلاعات پنل ناموفق بود.",
          );
          setViewState("error");
        }
      }
    };

    loadPanel();
    return () => {
      active = false;
    };
  }, [retryCount, fromDate]);

  if (viewState === "loading") {
    return <PanelSkeleton />;
  }

  if (viewState === "unauthenticated") {
    return (
      <section className="mx-auto max-w-xl rounded-[32px] border border-slate-200 bg-white p-8 text-center shadow-xl shadow-slate-900/5 sm:p-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-[#BF0016] ring-1 ring-rose-100">
          <PanelIcon name="user" className="h-8 w-8" />
        </div>
        <p className="mt-5 text-sm font-bold text-[#BF0016]">پنل کاربری</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          برای دیدن پنل وارد شوید
        </h1>
        <p className="mt-3 text-sm leading-7 text-slate-500">
          پنل کاربری مخصوص هر حساب است و فقط اطلاعات درخواست‌های خودت را نشان
          می‌دهد.
        </p>
        <Link
          href="/auth?returnTo=%2Fpanel"
          className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#BF0016] to-[#8E000F] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-red-950/15 transition hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0016]"
        >
          ورود به حساب کاربری
          <PanelIcon name="arrowLeft" className="h-4 w-4" />
        </Link>
      </section>
    );
  }

  if (viewState === "error" || !data) {
    return (
      <section
        role="alert"
        className="mx-auto max-w-xl rounded-[32px] border border-red-100 bg-white p-8 text-center shadow-xl shadow-slate-900/5 sm:p-12"
      >
        <p className="text-sm font-bold text-red-700">
          دریافت اطلاعات پنل ناموفق بود
        </p>
        <p className="mt-2 text-sm leading-7 text-slate-600">
          {errorMessage || "خطای نامشخصی رخ داد."}
        </p>
        <button
          type="button"
          onClick={() => setRetryCount((count) => count + 1)}
          className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl bg-gradient-to-l from-[#BF0016] to-[#8E000F] px-6 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0016]"
        >
          تلاش دوباره
        </button>
      </section>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      <PanelHero user={data.user} stats={data.stats} />

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
        <span className="text-[11px] font-bold text-[#BF0016]">فیلتر درخواست‌ها</span>
        <span className="text-xs text-slate-600">از تاریخ:</span>
        <input
          type="date"
          value={fromDate}
          onChange={(event) => setFromDate(event.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0016]"
        />
        {fromDate && (
          <button
            type="button"
            onClick={() => setFromDate("")}
            className="min-h-10 rounded-lg px-3 text-xs font-bold text-red-700 transition-colors hover:bg-red-50"
          >
            پاکسازی
          </button>
        )}
      </div>

      {fromDate && (
        <p className="mx-auto max-w-xs mt-2 text-xs text-slate-500">
          نمایش درخواست‌ها از تاریخ {formatFullDate(fromDate)} به بعد
        </p>
      )}

      <WorkflowInbox />

      <PanelStatCards stats={data.stats} />

      <div className="grid gap-4 lg:grid-cols-3">
        <StatusDonut stats={data.stats} />
        <div className="lg:col-span-2">
          <ActivityChart buckets={data.activity} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RecentRequests requests={data.recent} />
        </div>
        <AccountCard user={data.user} />
      </div>
    </div>
  );
}
