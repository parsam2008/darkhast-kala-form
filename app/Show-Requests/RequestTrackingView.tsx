"use client";

import WithdrawalStatus from "../WithdrawalStatus";
import type { RequestFields } from "./types";
import { STAGE_COPY, WORKFLOW_STAGES } from "../lib/workflow";
import {
  formatCount,
  formatRequestDate,
  getRequestCode,
} from "./requestFormatting";
import { formatPriceWithCurrency } from "../lib/price-currency";

type RequestTrackingViewProps = {
  request: RequestFields;
  onBack: () => void;
};

type CheckpointStatus = "done" | "current" | "pending" | "rejected";

const buildCheckpoints = (request: RequestFields) => [
  {
    title: "ثبت درخواست",
    detail: request.createdAt ? "در " + formatRequestDate(request.createdAt) + " ثبت شده است." : "درخواست در سامانه ثبت شده است.",
    status: "done" as CheckpointStatus,
  },
  ...WORKFLOW_STAGES.map((stage) => {
    const decision = request.workflow?.history?.find((entry) => entry.stage === stage);
    const current = request.workflow?.stage === stage && request.status === "active";
    return {
      title: STAGE_COPY[stage].role,
      detail: decision
        ? (decision.decision === "approved" ? "تأیید توسط " + decision.actor : "درخواست رد شده") + " · " + formatRequestDate(decision.at)
        : current
          ? "در انتظار اقدام " + (request.confirmations?.[stage] || "مسئول مرحله")
          : "مسئول مرحله: " + (request.confirmations?.[stage] || "—"),
      status: decision?.decision === "approved" ? "done" as CheckpointStatus : current ? "current" as CheckpointStatus : "pending" as CheckpointStatus,
    };
  }),
];
const DETAIL_FIELDS = [
  ["واحد درخواست‌کننده", "requestUnit"],
  ["شرح کالا / خدمات", "commodityDescription"],
  ["حدود قیمت", "priceRange"],
  ["کاربرد", "commodityUsage"],
] as const;

const OFFICIAL_ROLES = [
  ["درخواست‌کننده", "requester"],
  ["تأییدکننده", "verifier"],
  ["تصویب‌کننده", "approver"],
  ["تحویل‌دهنده", "deliverer"],
  ["تحویل‌گیرنده", "recipient"],
] as const;

const RequestTrackingView = ({ request, onBack }: RequestTrackingViewProps) => {
  const checkpoints = buildCheckpoints(request);
  const completedCount = checkpoints.filter((checkpoint) => checkpoint.status === "done").length;
  const progressPercent = Math.round((completedCount / checkpoints.length) * 100);
  const requestCode = getRequestCode(request._id);
  const isRejected = request.status === "rejected";
  const rejection = request.workflow?.history?.find((entry) => entry.decision === "rejected");
  const currentStatus = request.status === "completed"
    ? "تکمیل‌شده"
    : request.status === "cancelled"
      ? "لغوشده"
      : request.status === "rejected"
        ? "ردشده"
        : request.workflow?.stage && STAGE_COPY[request.workflow.stage as keyof typeof STAGE_COPY]
          ? `در انتظار ${STAGE_COPY[request.workflow.stage as keyof typeof STAGE_COPY].role}`
          : "در حال بررسی";

  return (
    <section className="request-tracking-print modal-panel-enter mx-auto w-full max-w-5xl">
      <div className="tracking-print-heading">
        <p>سامانهٔ درخواست کالا</p>
        <h1>گزارش پیگیری درخواست</h1>
        <h2>{request.commodityDescription}</h2>
        <div><span>کد درخواست</span><strong>{requestCode}</strong></div>
      </div>
      <section className="tracking-print-summary" aria-label="همهٔ اطلاعات درخواست">
        <h2>اطلاعات کامل درخواست</h2>
        <dl>
          {[
            ["شرح کالا / خدمات", request.commodityDescription],
            ["وضعیت", currentStatus],
            ["واحد درخواست‌کننده", request.requestUnit],
            ["تعداد", formatCount(request.quantity)],
            ["تاریخ موردنیاز", formatRequestDate(request.requestDate)],
            ["حدود قیمت", formatPriceWithCurrency(request.priceRange, request.priceCurrency)],
            ["کاربرد", request.commodityUsage],
            ["تاریخ ثبت", request.createdAt ? formatRequestDate(request.createdAt) : "—"],
            ...(request.completedAt ? [["تاریخ تکمیل", formatRequestDate(request.completedAt)]] : []),
            ...(request.cancelledAt ? [["تاریخ لغو", formatRequestDate(request.cancelledAt)]] : []),
            ...(request.additionalDetails ? [["توضیحات تکمیلی", request.additionalDetails]] : []),
            ...(request.productLink ? [["لینک محصول دیجی‌کالا", request.productLink]] : []),
            ...(request.emallsProductLink ? [["لینک محصول ایمالز", request.emallsProductLink]] : []),
          ].map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd dir={String(value).startsWith("http") ? "ltr" : undefined}>{value || "—"}</dd>
            </div>
          ))}
        </dl>
        <h3>مسئولان درخواست</h3>
        <dl className="tracking-print-officials">
          {OFFICIAL_ROLES.map(([label, key]) => (
            <div key={key}>
              <dt>{label}</dt>
              <dd>{request.confirmations?.[key] || "—"}</dd>
            </div>
          ))}
        </dl>
        <h3>سوابق تصمیم‌گیری</h3>
        {request.workflow?.history?.length ? (
          <ol className="tracking-print-history">
            {request.workflow.history.map((entry, index) => (
              <li key={`${entry.stage}-${entry.at}-${index}`}>
                <strong>{STAGE_COPY[entry.stage].role}:</strong>{" "}
                {entry.decision === "approved" ? "تأیید" : "رد"} توسط {entry.actor} · {formatRequestDate(entry.at)}
                {entry.reason ? <p>دلیل: {entry.reason}</p> : null}
              </li>
            ))}
          </ol>
        ) : <p className="tracking-print-no-history">هنوز تصمیمی در مراحل تأیید ثبت نشده است.</p>}
      </section>
      <header className="tracking-screen-header relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-[#300812] via-[#8E000F] to-[#BF0016] p-6 text-white shadow-xl shadow-red-950/15 sm:p-9">
        <div aria-hidden="true" className="pointer-events-none absolute -left-16 -top-24 h-64 w-64 rounded-full border border-white/10" />
        <div className="relative">
          <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
                <path d="M19 12H5m0 0 6 6m-6-6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              بازگشت به درخواست‌ها
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/25 bg-white px-4 py-2 text-sm font-bold text-[#8E000F] shadow-sm transition hover:bg-rose-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true"><path d="M7 8V4h10v4M7 17H5a2 2 0 0 1-2-2v-4a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v4a2 2 0 0 1-2 2h-2m-10-3h8v6H7z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/><circle cx="18" cy="11.5" r=".8" fill="currentColor"/></svg>
              چاپ این درخواست
            </button>
          </div>
          <div className="mt-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-rose-200">پیگیری درخواست</p>
              <h1 className="mt-2 text-2xl font-bold leading-relaxed sm:text-3xl">{request.commodityDescription}</h1>
              <p className="mt-2 text-sm leading-6 text-rose-100/80">کد درخواست: {requestCode}</p>
            </div>
            <span className={`inline-flex w-fit items-center gap-2 rounded-full border px-4 py-2 text-sm font-bold ${isRejected ? "border-red-200/30 bg-red-300/15 text-red-100" : "border-amber-200/30 bg-amber-300/15 text-amber-100"}`}>
              <span className={`h-2 w-2 rounded-full ${isRejected ? "bg-red-300" : "motion-safe:animate-pulse bg-amber-300"}`} />
              {isRejected ? "درخواست رد شده" : "در حال انجام"}
            </span>
          </div>
        </div>
      </header>
      <WithdrawalStatus row={request} expanded/>

      {!isRejected && <section className="tracking-current-status mb-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
              <path d="m5 12 4 4L19 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div>
            <p className="text-xs font-bold text-[#BF0016]">وضعیت فعلی</p>
            <h2 className="mt-1 text-base font-bold text-slate-900">{currentStatus}</h2>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-sm sm:mt-0 sm:flex sm:items-center sm:gap-6 sm:border-0 sm:p-0">
          <div>
            <p className="text-[11px] text-slate-500">تاریخ درخواست</p>
            <p className="mt-1 font-semibold text-slate-800">{formatRequestDate(request.requestDate)}</p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500">تعداد</p>
            <p className="mt-1 font-semibold text-slate-800">{formatCount(request.quantity)}</p>
          </div>
          <div className="col-span-2 sm:w-40 sm:border-r sm:border-slate-100 sm:pr-5">
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>پیشرفت</span>
              <span>
                {formatCount(completedCount)} از {formatCount(checkpoints.length)}
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-l from-amber-500 to-yellow-400"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </section>}

      {isRejected ? (
        <section aria-label="نتیجهٔ بررسی درخواست" className="mb-4 overflow-hidden rounded-3xl border border-red-200 bg-white shadow-sm">
          <div className="bg-gradient-to-l from-red-700 via-red-600 to-rose-500 p-5 text-white sm:p-7">
            <div className="flex items-start gap-4">
              <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-3xl font-bold">×</span>
              <div>
                <p className="text-sm font-semibold text-red-100">نتیجهٔ بررسی درخواست</p>
                <h2 className="mt-1 text-xl font-bold">این درخواست تأیید نشد</h2>
                <p className="mt-2 text-sm leading-6 text-red-50/90">درخواست شما توسط {rejection?.actor || "مسئول بررسی"} رد شده است.</p>
              </div>
            </div>
          </div>
          <div className="grid gap-3 p-5 sm:grid-cols-2 sm:p-7">
            <div className="rounded-2xl bg-red-50 p-4">
              <p className="text-xs font-semibold text-red-700">مرحلهٔ بررسی</p>
              <p className="mt-1 font-bold text-slate-900">{rejection ? STAGE_COPY[rejection.stage].role : "بررسی درخواست"}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-semibold text-slate-500">تاریخ تصمیم</p>
              <p className="mt-1 font-bold text-slate-900">{rejection ? formatRequestDate(rejection.at) : "—"}</p>
            </div>
            <div className="rounded-2xl border border-red-100 bg-white p-4 sm:col-span-2">
              <p className="text-xs font-semibold text-red-700">دلیل رد درخواست</p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-700">{rejection?.reason || "برای این درخواست دلیلی ثبت نشده است."}</p>
            </div>
          </div>
        </section>
      ) : <section className="mb-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold text-[#BF0016]">مسیر درخواست</p>
            <h2 className="mt-1 text-lg font-bold text-slate-900">گام‌های پیگیری</h2>
          </div>
          <p className="text-[11px] leading-5 text-slate-500">
            مراحل بعد از بررسی تأییدکننده، تا زمان ثبت وضعیت توسط مسئولان در انتظار هستند.
          </p>
        </div>
        <div className="mt-6">
          <div className="tracking-timeline-desktop relative hidden pb-2 sm:block">
            <span aria-hidden="true" className="absolute inset-x-[10%] top-4 border-t-2 border-dotted border-slate-200" />
            <ol className="grid grid-cols-5 gap-2">
              {checkpoints.map((checkpoint) => (
                <li key={checkpoint.title} className="relative z-10 flex flex-col items-center px-2 text-center">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full ${
                      checkpoint.status === "done"
                        ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20"
                        : checkpoint.status === "rejected"
                          ? "bg-red-600 text-white shadow-lg shadow-red-600/20"
                        : checkpoint.status === "current"
                          ? "motion-safe:animate-pulse bg-amber-400 text-white shadow-lg shadow-amber-400/30"
                          : "border-2 border-slate-200 bg-white text-slate-400"
                    }`}
                  >
                    {checkpoint.status === "done" ? (
                      <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
                        <path d="m5 12 4 4L19 6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    ) : checkpoint.status === "rejected" ? (
                      <span className="text-sm font-black">×</span>
                    ) : checkpoint.status === "current" ? (
                      <span className="h-2 w-2 rounded-full bg-white" />
                    ) : (
                      <span className="h-2 w-2 rounded-full bg-current" />
                    )}
                  </span>
                  <h3
                    className={`mt-3 text-xs font-bold leading-5 ${
                      checkpoint.status === "done"
                        ? "text-slate-900"
                        : checkpoint.status === "rejected"
                          ? "text-red-800"
                        : checkpoint.status === "current"
                          ? "text-amber-800"
                          : "text-slate-500"
                    }`}
                  >
                    {checkpoint.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-[10px] leading-4 text-slate-500">{checkpoint.detail}</p>
                  <span
                    className={`mt-2 rounded-full px-2 py-1 text-[10px] font-bold ${
                      checkpoint.status === "done"
                        ? "bg-emerald-50 text-emerald-700"
                        : checkpoint.status === "rejected"
                          ? "bg-red-100 text-red-800"
                        : checkpoint.status === "current"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {checkpoint.status === "done" ? "انجام شد" : checkpoint.status === "rejected" ? "رد شد" : checkpoint.status === "current" ? "در حال انجام" : "در انتظار"}
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className="tracking-timeline-mobile relative sm:hidden">
            <span aria-hidden="true" className="absolute bottom-7 right-[15px] top-7 border-r-2 border-dotted border-slate-200" />
            <ol className="space-y-3">
              {checkpoints.map((checkpoint) => (
                <li key={checkpoint.title} className="relative flex min-w-0 items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-3">
                  <span
                    className={`relative z-10 mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      checkpoint.status === "done"
                        ? "bg-emerald-500 text-white shadow-sm shadow-emerald-500/20"
                        : checkpoint.status === "rejected"
                          ? "bg-red-600 text-white shadow-sm shadow-red-600/20"
                          : checkpoint.status === "current"
                            ? "motion-safe:animate-pulse bg-amber-400 text-white shadow-sm shadow-amber-400/30"
                            : "border-2 border-slate-200 bg-white text-slate-400"
                    }`}
                  >
                    {checkpoint.status === "done" ? (
                      <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true"><path d="m5 12 4 4L19 6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    ) : checkpoint.status === "rejected" ? (
                      <span className="text-sm font-black">×</span>
                    ) : checkpoint.status === "current" ? (
                      <span className="h-2 w-2 rounded-full bg-white" />
                    ) : (
                      <span className="h-2 w-2 rounded-full bg-current" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className={`text-sm font-bold leading-6 ${checkpoint.status === "rejected" ? "text-red-800" : checkpoint.status === "done" ? "text-slate-900" : checkpoint.status === "current" ? "text-amber-800" : "text-slate-600"}`}>
                        {checkpoint.title}
                      </h3>
                      <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${checkpoint.status === "done" ? "bg-emerald-50 text-emerald-700" : checkpoint.status === "rejected" ? "bg-red-100 text-red-800" : checkpoint.status === "current" ? "bg-amber-100 text-amber-800" : "bg-slate-200/70 text-slate-600"}`}>
                        {checkpoint.status === "done" ? "انجام شد" : checkpoint.status === "rejected" ? "رد شد" : checkpoint.status === "current" ? "در حال انجام" : "در انتظار"}
                      </span>
                    </div>
                    <p className="mt-1 break-words text-xs leading-6 text-slate-600">{checkpoint.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>}

      <section className="tracking-screen-details rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-[#BF0016]">اطلاعات ثبت‌شده</p>
            <h2 className="mt-1 text-base font-bold text-slate-900">جزئیات درخواست</h2>
          </div>
          <span className="hidden rounded-full bg-slate-50 px-3 py-1 text-[11px] font-medium text-slate-500 sm:inline-flex">
            کد {requestCode}
          </span>
        </div>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {DETAIL_FIELDS.map(([label, key]) => (
            <div key={key} className="min-w-0 rounded-xl bg-slate-50 p-3">
              <dt className="text-[11px] text-slate-500">{label}</dt>
              <dd className="mt-1 break-words text-sm font-semibold leading-6 text-slate-800">
                {request[key] || "—"}
              </dd>
            </div>
          ))}
          {request.productLink && (
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="text-[11px] text-slate-500">لینک محصول</dt>
              <dd className="mt-1">
                <a
                  href={request.productLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-bold text-[#BF0016] underline underline-offset-2"
                >
                  باز کردن لینک
                </a>
                <span className="tracking-print-url">{request.productLink}</span>
              </dd>
            </div>
          )}
          {request.emallsProductLink && (
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="text-[11px] text-slate-500">لینک محصول ایمالز</dt>
              <dd className="mt-1"><a href={request.emallsProductLink} target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-[#BF0016] underline underline-offset-2">باز کردن لینک</a><span className="tracking-print-url">{request.emallsProductLink}</span></dd>
            </div>
          )}
          {request.additionalDetails && (
            <div className="col-span-2 rounded-xl bg-slate-50 p-3 sm:col-span-3 lg:col-span-4">
              <dt className="text-[11px] text-slate-500">توضیحات تکمیلی</dt>
              <dd className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-slate-800">
                {request.additionalDetails}
              </dd>
            </div>
          )}
        </dl>
        <div className="mt-5 border-t border-slate-100 pt-4">
          <h3 className="text-sm font-bold text-slate-800">مسئولان ثبت‌شده</h3>
          <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {OFFICIAL_ROLES.map(([label, key]) => (
              <div key={key} className="min-w-0 rounded-xl border border-slate-100 px-3 py-2">
                <dt className="text-[11px] text-slate-500">{label}</dt>
                <dd className="mt-1 break-words text-sm font-semibold text-slate-800">
                  {request.confirmations?.[key] || "—"}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </section>
  );
};

export default RequestTrackingView;
