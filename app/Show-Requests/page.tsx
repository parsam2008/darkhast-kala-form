"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import WithdrawalDialog from "./WithdrawalDialog";
import DeleteConfirmDialog from "../DeleteConfirmDialog";
import CancelRequestDialog from "../CancelRequestDialog";
import type { PageItem, RequestFields, RequestView } from "./types";
import { isWorkflowUntouched } from "../lib/workflow";
import { getRequestCode } from "./requestFormatting";
import RequestRow from "./RequestRow";
import RequestsHero from "./RequestsHero";
import RequestsTabs from "./RequestsTabs";
import RequestsPagination from "./RequestsPagination";
import RequestTrackingView from "./RequestTrackingView";

const REQUESTS_PER_PAGE = 6;
const ACTIONS_MENU_WIDTH = 208;
const ACTIONS_MENU_HEIGHT = 168;
const CANCEL_NOTICE_DURATION_MS = 3000;

const buildPageItems = (pageCount: number, visiblePage: number): PageItem[] => {
  if (pageCount <= 5) {
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }
  if (visiblePage <= 3) return [1, 2, 3, 4, "ellipsis-end", pageCount];
  if (visiblePage >= pageCount - 2) {
    return [1, "ellipsis-start", pageCount - 3, pageCount - 2, pageCount - 1, pageCount];
  }
  return [1, "ellipsis-start", visiblePage - 1, visiblePage, visiblePage + 1, "ellipsis-end", pageCount];
};

export default function ShowRequests() {
  const [requests, setRequests] = useState<RequestFields[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUnauthenticated, setIsUnauthenticated] = useState(false);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [deleteError, setDeleteError] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<RequestFields | null>(null);
  const [trackedRequest, setTrackedRequest] = useState<RequestFields | null>(null);
  const [detailsTarget, setDetailsTarget] = useState<RequestFields | null>(null);
  const [rejectionTarget, setRejectionTarget] = useState<RequestFields | null>(null);
  const [cancelTarget, setCancelTarget] = useState<RequestFields | null>(null);
  const [cancelNotice, setCancelNotice] = useState("");
  const [cancellingId, setCancellingId] = useState("");
  const [cancelError, setCancelError] = useState("");
  const [requestView, setRequestView] = useState<RequestView>("active");
  const [currentPage, setCurrentPage] = useState(1);
  const [openActions, setOpenActions] = useState<{ request: RequestFields; left: number; top: number } | null>(null);
  const actionsMenuRef = useRef<HTMLDivElement>(null);
  const actionsTriggerRef = useRef<HTMLButtonElement>(null);

  const pageCount = Math.ceil(requests.length / REQUESTS_PER_PAGE);
  const visiblePage = Math.min(currentPage, Math.max(pageCount, 1));
  const visibleRequests = requests.slice(
    (visiblePage - 1) * REQUESTS_PER_PAGE,
    visiblePage * REQUESTS_PER_PAGE,
  );
  const pageItems = buildPageItems(pageCount, visiblePage);

  useEffect(() => {
    if (!cancelNotice) return;
    const timeoutId = window.setTimeout(() => setCancelNotice(""), CANCEL_NOTICE_DURATION_MS);
    return () => window.clearTimeout(timeoutId);
  }, [cancelNotice]);

  useEffect(() => {
    if (!detailsTarget) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDetailsTarget(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [detailsTarget]);

  const toggleActions = (request: RequestFields, trigger: HTMLButtonElement) => {
    if (openActions?.request._id === request._id) {
      setOpenActions(null);
      return;
    }

    const bounds = trigger.getBoundingClientRect();
    const left = Math.max(8, Math.min(bounds.right - ACTIONS_MENU_WIDTH, window.innerWidth - ACTIONS_MENU_WIDTH - 8));
    const belowTop = bounds.bottom + 6;
    const top = belowTop + ACTIONS_MENU_HEIGHT <= window.innerHeight - 8
      ? belowTop
      : Math.max(8, bounds.top - ACTIONS_MENU_HEIGHT - 6);

    actionsTriggerRef.current = trigger;
    setOpenActions({ request, left, top });
  };

  useEffect(() => {
    if (!openActions) return;

    const closeOnOutsideClick = (event: PointerEvent) => {
      const target = event.target as Node;
      if (actionsMenuRef.current?.contains(target) || actionsTriggerRef.current?.contains(target)) return;
      setOpenActions(null);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenActions(null);
    };
    const closeOnViewportChange = () => setOpenActions(null);

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    window.addEventListener("resize", closeOnViewportChange);
    window.addEventListener("scroll", closeOnViewportChange, true);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("resize", closeOnViewportChange);
      window.removeEventListener("scroll", closeOnViewportChange, true);
    };
  }, [openActions]);

  useEffect(() => {
    let active = true;

    const getInformation = async () => {
      setIsLoading(true);
      setError("");
      try {
        const trackId = new URLSearchParams(window.location.search).get("track");
        const view: RequestView =
          new URLSearchParams(window.location.search).get("view") === "history" ? "history" : "active";
        const response = await fetch(
          trackId
            ? `/api/requests?id=${encodeURIComponent(trackId)}`
            : `/api/requests${view === "history" ? "?view=history" : ""}`,
          { cache: "no-store" },
        );
        const data = await response.json();
        if (response.status === 401) {
          if (active) setIsUnauthenticated(true);
          return;
        }
        if (!response.ok) {
          throw new Error(data.message || "دریافت درخواست‌ها ناموفق بود.");
        }

        if (active) {
          setIsUnauthenticated(false);
          if (trackId) {
            setTrackedRequest(data.request);
          } else {
            setTrackedRequest(null);
            setRequestView(view);
            setRequests(Array.isArray(data.requests) ? data.requests : []);
          }
        }
      } catch (error) {
        if (active) {
          setError(error instanceof Error ? error.message : "خطای نامشخصی رخ داد.");
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    getInformation();
    return () => {
      active = false;
    };
  }, [retryCount]);

  useEffect(() => {
    const syncTrackingFromUrl = () => {
      const search = new URLSearchParams(window.location.search);
      const trackId = search.get("track");
      if (!trackId) {
        setTrackedRequest(null);
        setRequestView(search.get("view") === "history" ? "history" : "active");
        setRetryCount((count) => count + 1);
        return;
      }
      const matchingRequest = requests.find((request) => request._id === trackId);
      if (matchingRequest) setTrackedRequest(matchingRequest);
      else setRetryCount((count) => count + 1);
    };
    window.addEventListener("popstate", syncTrackingFromUrl);
    return () => window.removeEventListener("popstate", syncTrackingFromUrl);
  }, [requests]);

  useEffect(() => {
    const showRequestsList = () => {
      setOpenActions(null);
      window.history.replaceState({}, "", "/Show-Requests");
      setTrackedRequest(null);
      setCurrentPage(1);
      setRequestView("active");
      setRetryCount((count) => count + 1);
    };
    window.addEventListener("show-requests-list", showRequestsList);
    return () => window.removeEventListener("show-requests-list", showRequestsList);
  }, []);

  const openTracking = (request: RequestFields) => {
    window.history.pushState({}, "", `/Show-Requests?track=${encodeURIComponent(request._id)}`);
    setTrackedRequest(request);
  };

  const returnToRequests = () => {
    window.history.pushState({}, "", requestView === "history" ? "/Show-Requests?view=history" : "/Show-Requests");
    setTrackedRequest(null);
    setRetryCount((count) => count + 1);
  };

  const changeRequestView = (view: RequestView) => {
    window.history.pushState({}, "", view === "history" ? "/Show-Requests?view=history" : "/Show-Requests");
    setTrackedRequest(null);
    setCurrentPage(1);
    setRequestView(view);
    setRetryCount((count) => count + 1);
  };

  const withdrawalTarget = deleteTarget ?? cancelTarget;
  const handleDelete = async () => {
    if (!deleteTarget) return;

    const id = deleteTarget._id;
    setDeletingId(id);
    setDeleteError("");

    try {
      const response = await fetch(`/api/requests?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "حذف درخواست ناموفق بود.");
      }

      setRequests((currentRequests) => currentRequests.filter((request) => request._id !== id));
      setDeleteTarget(null);
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : "حذف درخواست ناموفق بود.");
    } finally {
      setDeletingId("");
    }
  };

  const handleCancelRequest = async () => {
    if (!cancelTarget) return;
    const id = cancelTarget._id;
    setCancellingId(id);
    setCancelError("");
    try {
      const response = await fetch(`/api/requests?id=${encodeURIComponent(id)}`, { method: "PATCH" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "لغو درخواست ناموفق بود.");
      setRequests((items) => items.filter((item) => item._id !== id));
      setCancelNotice(`«${cancelTarget.commodityDescription}» با موفقیت لغو و به سوابق درخواست منتقل شد.`);
      setCancelTarget(null);
    } catch (error) {
      setCancelError(error instanceof Error ? error.message : "لغو درخواست ناموفق بود.");
    } finally {
      setCancellingId("");
    }
  };

  if (isLoading) {
    return (
      <section role="status" aria-live="polite" className="mx-auto w-full max-w-6xl">
        <div className="mb-6 rounded-[32px] bg-gradient-to-br from-[#300812] via-[#8E000F] to-[#BF0016] p-8">
          <p className="text-sm font-semibold text-rose-100">در حال دریافت درخواست‌های شما...</p>
          <div className="mt-5 h-9 w-52 animate-pulse rounded-xl bg-white/20" />
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div key={item} className="h-24 animate-pulse rounded-2xl bg-white/10" />
            ))}
          </div>
        </div>
        <div className="space-y-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="animate-pulse rounded-[26px] border border-slate-200 bg-white p-6">
              <div className="h-5 w-56 rounded-lg bg-slate-100" />
              <div className="mt-4 h-12 rounded-2xl bg-slate-100" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (isUnauthenticated) {
    return (
      <section className="mx-auto max-w-xl rounded-[32px] border border-slate-200 bg-white p-8 text-center shadow-xl shadow-slate-900/5 sm:p-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-[#BF0016]">
          <svg viewBox="0 0 24 24" fill="none" className="h-8 w-8" aria-hidden="true">
            <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm7 9a7 7 0 0 0-14 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </div>
        <p className="mt-5 text-sm font-bold text-[#BF0016]">درخواست‌های من</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">برای دیدن درخواست‌ها وارد شوید</h1>
        <p className="mt-3 text-sm leading-7 text-slate-500">
          هر حساب فقط درخواست‌های ثبت‌شدهٔ خودش را مشاهده می‌کند.
        </p>
        <Link
          href="/auth?returnTo=%2FShow-Requests"
          className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl bg-gradient-to-l from-[#BF0016] to-[#8E000F] px-6 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0016]"
        >
          ورود به حساب
        </Link>
      </section>
    );
  }

  if (error) {
    return (
      <section
        role="alert"
        className="mx-auto max-w-xl rounded-[32px] border border-red-100 bg-white p-8 text-center shadow-xl shadow-slate-900/5 sm:p-12"
      >
        <p className="text-sm font-bold text-red-700">دریافت درخواست‌ها ناموفق بود</p>
        <p className="mt-2 text-sm leading-7 text-slate-600">{error}</p>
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

  if (trackedRequest) {
    return <RequestTrackingView request={trackedRequest} onBack={returnToRequests} />;
  }

  return (
    <>
      {deleteError && (
        <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-center text-sm leading-6 text-red-800">
          {deleteError}
        </p>
      )}
      {cancelNotice && (
        <p role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-center text-sm leading-6 text-emerald-900">
          {cancelNotice}
        </p>
      )}

      <section className="mx-auto w-full max-w-6xl">
        <RequestsHero view={requestView} requests={requests} />
        <RequestsTabs view={requestView} onChange={changeRequestView} />

        {requests.length === 0 ? (
          <section className="rounded-[32px] border border-dashed border-slate-300 bg-white px-6 py-14 text-center shadow-sm sm:px-10">
            <div
              className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${
                requestView === "history" ? "bg-slate-100 text-slate-500" : "bg-rose-50 text-[#BF0016]"
              }`}
            >
              <svg viewBox="0 0 24 24" fill="none" className="h-8 w-8" aria-hidden="true">
                <path
                  d={
                    requestView === "history"
                      ? "M12 8v4l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                      : "M4 13h4l2 3h4l2-3h4M5.5 6h13L21 13v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5l2.5-7Z"
                  }
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <h2 className="mt-5 text-xl font-bold text-slate-800">
              {requestView === "history" ? "هنوز درخواستی در سوابق شما نیست" : "هنوز درخواستی ثبت نکرده‌اید"}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-slate-500">
              {requestView === "history"
                ? "درخواست‌های لغوشده یا تکمیل‌شده در این بخش نگهداری می‌شوند."
                : "بعد از ثبت درخواست، وضعیت و جزئیات آن را از همین صفحه ببینید."}
            </p>
            {requestView === "active" && (
              <Link
                href="/"
                className="mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#BF0016] to-[#8E000F] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-red-950/15 transition hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0016]"
              >
                <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
                  <path d="M12 5v14m-7-7h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
                شروع ثبت درخواست
              </Link>
            )}
          </section>
        ) : (
          <>
            <div className="space-y-3.5">
              {visibleRequests.map((request, index) => (
                <RequestRow
                  key={request._id}
                  request={request}
                  rowNumber={index + (visiblePage - 1) * REQUESTS_PER_PAGE + 1}
                  view={requestView}
                  isActionsOpen={openActions?.request._id === request._id}
                  onOpenTracking={openTracking}
                  onToggleActions={toggleActions}
                  onOpenDetails={setDetailsTarget}
                  onOpenRejectionReason={setRejectionTarget}
                />
              ))}
            </div>

            {pageCount > 1 && (
              <RequestsPagination
                pageCount={pageCount}
                visiblePage={visiblePage}
                totalCount={requests.length}
                pageSize={REQUESTS_PER_PAGE}
                items={pageItems}
                onSelect={setCurrentPage}
              />
            )}
          </>
        )}
      </section>

      {withdrawalTarget && !isWorkflowUntouched(withdrawalTarget) &&
        <WithdrawalDialog request={withdrawalTarget} kind={deleteTarget?"delete":"cancel"}
        close={()=>{setCancelTarget(null);setDeleteTarget(null)}}
        saved={row=>{setRequests(items=>items.map(item=>item._id===row._id?row:item));setCancelNotice("تقاضا برای بررسی ارسال شد.");}}/>}
      {deleteTarget && isWorkflowUntouched(deleteTarget) && (
        <DeleteConfirmDialog
          requestLabel={deleteTarget.commodityDescription}
          isDeleting={deletingId === deleteTarget._id}
          error={deleteError}
          onCancel={() => {
            if (!deletingId) setDeleteTarget(null);
          }}
          onConfirm={handleDelete}
        />
      )}

      {cancelTarget && isWorkflowUntouched(cancelTarget) && (
        <CancelRequestDialog
          requestLabel={cancelTarget.commodityDescription}
          isCancelling={cancellingId === cancelTarget._id}
          error={cancelError}
          onCancel={() => {
            if (!cancellingId) setCancelTarget(null);
          }}
          onConfirm={handleCancelRequest}
        />
      )}

      {detailsTarget && typeof document !== "undefined" && createPortal(
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setDetailsTarget(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="request-details-title"
            className="modal-panel-enter relative w-full max-w-xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_28px_90px_-24px_rgba(15,23,42,0.65)]"
          >
            <div className="h-1.5 bg-gradient-to-l from-[#300812] via-[#8E000F] to-[#BF0016]" />
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-5 sm:px-7">
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#BF0016]">
                  توضیحات درخواست · کد {getRequestCode(detailsTarget._id)}
                </p>
                <h2 id="request-details-title" className="mt-1 break-words text-lg font-bold text-slate-900">
                  {detailsTarget.commodityDescription}
                </h2>
              </div>
              <button
                type="button"
                aria-label="بستن پنجره توضیحات"
                onClick={() => setDetailsTarget(null)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-xl text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0016]"
              >
                ×
              </button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto px-5 py-5 sm:px-7">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-8 text-slate-700 sm:p-5">
                <p className="whitespace-pre-wrap break-words">{detailsTarget.additionalDetails}</p>
              </div>
            </div>
            <div className="flex justify-end border-t border-slate-100 px-5 py-4 sm:px-7">
              <button
                type="button"
                onClick={() => setDetailsTarget(null)}
                className="min-h-10 rounded-xl bg-[#BF0016] px-5 py-2 text-sm font-bold text-white transition-colors hover:bg-[#980012] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0016]"
              >
                بستن
              </button>
            </div>
          </section>
        </div>,
        document.body,
      )}

      {rejectionTarget && typeof document !== "undefined" && createPortal(
        <div
          className="fixed inset-0 z-[210] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setRejectionTarget(null);
          }}
        >
          <section role="dialog" aria-modal="true" aria-labelledby="rejection-reason-title" className="modal-panel-enter w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_28px_90px_-24px_rgba(15,23,42,0.65)]">
            <div className="h-1.5 bg-gradient-to-l from-[#300812] via-[#8E000F] to-[#BF0016]" />
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-5 sm:px-7">
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#BF0016]">دلیل رد درخواست · کد {getRequestCode(rejectionTarget._id)}</p>
                <h2 id="rejection-reason-title" className="mt-1 break-words text-lg font-bold text-slate-900">{rejectionTarget.commodityDescription}</h2>
              </div>
              <button type="button" aria-label="بستن پنجره" onClick={() => setRejectionTarget(null)} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-xl text-slate-500 transition hover:bg-slate-200 hover:text-slate-900">×</button>
            </div>
            <div className="px-5 py-5 sm:px-7">
              <p className="whitespace-pre-wrap break-words rounded-2xl bg-slate-50 p-4 text-sm leading-8 text-slate-700">{rejectionTarget.workflow?.history?.find((entry) => entry.decision === "rejected")?.reason || "دلیلی برای رد این درخواست ثبت نشده است."}</p>
            </div>
            <div className="flex justify-end border-t border-slate-100 px-5 py-4 sm:px-7">
              <button type="button" onClick={() => setRejectionTarget(null)} className="min-h-10 rounded-xl bg-[#BF0016] px-5 py-2 text-sm font-bold text-white transition hover:bg-[#980012]">بستن</button>
            </div>
          </section>
        </div>,
        document.body,
      )}

      {openActions && typeof document !== "undefined" && createPortal(
        <div
          id={`request-actions-${openActions.request._id}`}
          ref={actionsMenuRef}
          className="fixed z-[120] w-52 space-y-1 rounded-[22px] border border-slate-200 bg-white p-2 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.45)]"
          style={{ left: openActions.left, top: openActions.top }}
        >
          {isWorkflowUntouched(openActions.request) && <Link
            href={`/?edit=${encodeURIComponent(openActions.request._id)}`}
            onClick={() => setOpenActions(null)}
            className="flex min-h-11 items-center gap-3 rounded-2xl px-3.5 text-sm font-bold text-amber-800 transition-colors hover:bg-amber-50"
          >
            <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
              <path d="M4 20h4L19 9l-4-4L4 16v4Zm10-14 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            ویرایش درخواست
          </Link>}
          <button
            type="button"
            onClick={() => {
              setOpenActions(null);
              setCancelError("");
              setCancelTarget(openActions.request);
            }}
            className="flex min-h-11 w-full items-center gap-3 rounded-2xl px-3.5 text-start text-sm font-bold text-slate-800 transition-colors hover:bg-slate-100"
          >
            <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
            </svg>
            {isWorkflowUntouched(openActions.request)?"لغو درخواست":"تقاضای لغو"}
          </button>
          <button
            type="button"
            onClick={() => {
              setOpenActions(null);
              setDeleteError("");
              setDeleteTarget(openActions.request);
            }}
            className="flex min-h-11 w-full items-center gap-3 rounded-2xl px-3.5 text-start text-sm font-bold text-red-700 transition-colors hover:bg-red-700 hover:text-white"
          >
            <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
              <path d="M5 7h14M10 7V5h4v2m-7 0 1 12h8l1-12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {isWorkflowUntouched(openActions.request)?"حذف درخواست":"تقاضای حذف"}
          </button>
        </div>,
        document.body,
      )}
    </>
  );
}
