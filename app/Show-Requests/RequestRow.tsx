"use client";

import {isWorkflowUntouched} from "../lib/workflow";
import WithdrawalStatus from "../WithdrawalStatus";
import type { RequestFields, RequestView } from "./types";
import {
  formatCount,
  formatRequestDate,
  getRequestCode,
} from "./requestFormatting";
import { formatPriceWithCurrency } from "../lib/price-currency";

type RequestRowProps = {
  request: RequestFields;
  rowNumber: number;
  view: RequestView;
  isActionsOpen: boolean;
  onOpenTracking: (request: RequestFields) => void;
  onToggleActions: (request: RequestFields, trigger: HTMLButtonElement) => void;
  onOpenDetails: (request: RequestFields) => void;
  onOpenRejectionReason: (request: RequestFields) => void;
};

const BUILDING_ICON = "M3 21h18M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M15 21V11h2a2 2 0 0 1 2 2v8M9 7h2m-2 4h2m-2 4h2";
const CALENDAR_ICON = "M7 4v3m10-3v3M4 9h16M6 6h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z";

const StatBox = ({ label, value }: { label: string; value: string }) => (
  <div className="flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 px-3.5 py-2.5 sm:block sm:py-3">
    <dt className="shrink-0 text-[11px] font-medium text-slate-500">{label}</dt>
    <dd className="min-w-0 break-words text-sm font-bold leading-6 text-slate-900 sm:mt-1 sm:text-[15px]">{value}</dd>
  </div>
);

const RequestRow = ({
  request,
  rowNumber,
  view,
  isActionsOpen,
  onOpenTracking,
  onToggleActions,
  onOpenDetails,
  onOpenRejectionReason,
}: RequestRowProps) => {
  const isHistory = view === "history";
  const isCompleted = request.status === "completed";
  const rejection = request.workflow?.history?.find((entry) => entry.decision === "rejected");
  const decisionActor = rejection?.actor || [...(request.workflow?.history || [])].reverse().find((entry) => entry.decision === "approved")?.actor;
  const hasDetails = Boolean(request.additionalDetails?.trim());

  return (
    <article className="group relative overflow-hidden rounded-[26px] border border-slate-200 bg-white shadow-[0_14px_34px_-30px_rgba(15,23,42,0.6)] transition duration-300 hover:-translate-y-0.5 hover:border-[#BF0016]/25 hover:shadow-[0_28px_55px_-32px_rgba(142,0,15,0.55)]">
      <span
        aria-hidden="true"
        className="absolute inset-y-0 right-0 w-1 bg-gradient-to-b from-[#BF0016] via-[#8E000F] to-[#300812] opacity-60 transition-opacity duration-300 group-hover:opacity-100"
      />

      <div className="flex flex-col gap-5 px-5 py-5 sm:px-6 lg:flex-row lg:items-center lg:gap-6">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-50 to-rose-100 text-base font-black text-[#BF0016] ring-1 ring-rose-100 sm:h-14 sm:w-14 sm:text-lg">
              {formatCount(rowNumber)}
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="break-words text-base font-bold leading-7 text-slate-900 sm:text-lg">
                {request.commodityDescription}
              </h3>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-slate-500">
                <span className="inline-flex min-w-0 items-center gap-1.5">
                  <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true">
                    <path d={BUILDING_ICON} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span className="break-words">{request.requestUnit}</span>
                </span>
                <span aria-hidden="true" className="h-1 w-1 rounded-full bg-slate-300" />
                <span className="inline-flex items-center gap-1.5">
                  <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true">
                    <path d={CALENDAR_ICON} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {formatRequestDate(request.requestDate)}
                </span>
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-2.5">
            <StatBox label="تعداد" value={formatCount(request.quantity)} />
            <StatBox label="حدود قیمت" value={formatPriceWithCurrency(request.priceRange, request.priceCurrency) || "—"} />
            <StatBox label="کاربرد" value={request.commodityUsage || "—"} />
          </dl>
          <WithdrawalStatus row={request}/>
        </div>

        <div className="flex shrink-0 flex-row gap-2 lg:w-[172px] lg:flex-col lg:border-r lg:border-slate-100 lg:pr-5">
          {isHistory ? (
            <div className="flex flex-col items-start gap-2">
            <span
              className={`inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-full px-4 text-sm font-bold lg:w-full lg:self-stretch ${
                isCompleted
                  ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100"
                  : request.status === "rejected" ? "bg-red-50 text-red-700 ring-1 ring-red-100" : "bg-slate-100 text-slate-600 ring-1 ring-slate-200"
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${isCompleted ? "bg-emerald-500" : request.status === "rejected" ? "bg-red-500" : "bg-slate-400"}`} />
              {isCompleted ? "تکمیل‌شده" : request.status === "rejected" ? "ردشده" : "لغوشده"}
            </span>
            {decisionActor && request.status !== "cancelled" && <p className="text-center text-xs leading-5 text-slate-600">{request.status === "rejected" ? "ردشده توسط" : "تأییدشده توسط"} <strong className="font-bold text-slate-800">{decisionActor}</strong></p>}
            {request.status === "rejected" && rejection?.reason && <button type="button" onClick={() => onOpenRejectionReason(request)} className="mt-1 inline-flex min-h-9 items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 text-xs font-bold text-[#8E000F] shadow-sm transition hover:border-rose-300 hover:bg-rose-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0016]">مشاهده دلیل رد شدن <span aria-hidden="true">←</span></button>}
            
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onOpenTracking(request)}
                aria-label={`پیگیری درخواست ${request.commodityDescription}`}
                className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#BF0016] to-[#8E000F] px-3 text-sm font-bold text-white shadow-lg shadow-red-950/20 transition hover:from-[#A50013] hover:to-[#77000C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0016] lg:flex-none"
              >
                پیگیری
                <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
                  <path d="M19 12H5m0 0 6 6m-6-6 6-6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <button
                type="button"
                disabled={!!request.withdrawal} aria-haspopup="true"
                aria-expanded={isActionsOpen}
                aria-controls={`request-actions-${request._id}`}
                onClick={(event) => onToggleActions(request, event.currentTarget)}
                className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 lg:flex-none"
              >
                {request.withdrawal?"در انتظار تصمیم":isWorkflowUntouched(request)?"عملیات":"تقاضای لغو یا حذف"}
                <svg viewBox="0 0 20 20" fill="none" className={`h-4 w-4 transition-transform ${isActionsOpen ? "rotate-180" : ""}`} aria-hidden="true">
                  <path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 bg-slate-50/70 px-5 py-3 sm:px-6">
        <span className="rounded-lg bg-white px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wider text-slate-500 ring-1 ring-slate-200">
          {getRequestCode(request._id)}
        </span>
        {hasDetails && (
          <div className="flex min-w-0 items-center gap-2 sm:max-w-[460px]">
            <span className="shrink-0 text-[11px] font-bold text-slate-400">توضیحات:</span>
            <span className="line-clamp-1 min-w-0 text-xs leading-6 text-slate-600">
              {request.additionalDetails}
            </span>
            <button
              type="button"
              title="نمایش توضیحات کامل"
              aria-label={`نمایش توضیحات کامل ${request.commodityDescription}`}
              onClick={() => onOpenDetails(request)}
              className="shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-[#BF0016] transition-colors hover:border-rose-200 hover:bg-rose-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0016]"
            >
              مشاهده کامل
            </button>
          </div>
        )}
        {request.productLink && (
          <a
            href={request.productLink}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`باز کردن لینک محصول ${request.commodityDescription}`}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#BF0016] underline underline-offset-4 transition-colors hover:text-[#8E000F] sm:ms-auto"
          >
            مشاهدهٔ محصول
            <svg viewBox="0 0 24 24" fill="none" className="h-3.5 w-3.5" aria-hidden="true">
              <path d="M8 16 16 8m0 0H9m7 0v7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        )}
        {request.emallsProductLink && (
          <a href={request.emallsProductLink} target="_blank" rel="noopener noreferrer" aria-label={`باز کردن لینک ایمالز ${request.commodityDescription}`} className="inline-flex items-center gap-1 text-xs font-bold text-[#BF0016] underline underline-offset-4 transition-colors hover:text-[#8E000F]">
            مشاهده در ایمالز
          </a>
        )}
      </div>
    </article>
  );
};

export default RequestRow;
