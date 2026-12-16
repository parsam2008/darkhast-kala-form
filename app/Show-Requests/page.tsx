"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DeleteConfirmDialog from "../DeleteConfirmDialog";

const persianDateFormatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: "UTC",
});

const formatRequestDate = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : persianDateFormatter.format(date);
};

export default function ShowRequests() {
  type RequestFields = {
    _id: string;
    requestUnit: string;
    requestDate: string;
    commodityDescription: string;
    quantity: number;
    priceRange: string;
    commodityUsage: string;
    additionalDetails: string;
  };

  const [requests, setRequest] = useState<RequestFields[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUnauthenticated, setIsUnauthenticated] = useState(false);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [deleteError, setDeleteError] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<RequestFields | null>(null);

  useEffect(() => {
    let active = true;

    const getInformation = async () => {
      setIsLoading(true);
      setError("");
      try {
        const response = await fetch("/api/requests", { cache: "no-store" });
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
          setRequest(Array.isArray(data.requests) ? data.requests : []);
        }
      } catch (error) {
        if (active) {
          setError(
            error instanceof Error ? error.message : "خطای نامشخصی رخ داد.",
          );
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

  const handleDelete = async () => {
    if (!deleteTarget) return;

    const id = deleteTarget._id;
    setDeletingId(id);
    setDeleteError("");

    try {
      const response = await fetch(`/api/requests?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "حذف درخواست ناموفق بود.");
      }

      setRequest((currentRequests) =>
        currentRequests.filter((request) => request._id !== id),
      );
      setDeleteTarget(null);
    } catch (error) {
      setDeleteError(
        error instanceof Error ? error.message : "حذف درخواست ناموفق بود.",
      );
    } finally {
      setDeletingId("");
    }
  };

  if (isLoading) {
    return (
      <section
        role="status"
        className="mx-auto max-w-5xl rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-9"
      >
        <p className="mb-5 text-sm font-semibold text-slate-600">
          در حال دریافت درخواست‌های شما...
        </p>
        <div className="animate-pulse space-y-3">
          <div className="h-12 rounded-xl bg-slate-100" />
          <div className="h-20 rounded-xl bg-slate-100" />
          <div className="h-20 rounded-xl bg-slate-100" />
        </div>
      </section>
    );
  }

  if (isUnauthenticated) {
    return (
      <section className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl shadow-slate-900/5 sm:p-12">
        <p className="text-sm font-bold text-[#BF0016]">درخواست‌های من</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          برای دیدن درخواست‌ها وارد شوید
        </h1>
        <p className="mt-3 text-sm leading-7 text-slate-500">
          هر حساب فقط درخواست‌های ثبت‌شدهٔ خودش را مشاهده می‌کند.
        </p>
        <Link
          href="/auth?returnTo=%2FShow-Requests"
          className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#BF0016] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#980012] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0016]"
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
        className="mx-auto max-w-2xl rounded-3xl border border-red-100 bg-white p-8 text-center shadow-xl shadow-slate-900/5 sm:p-12"
      >
        <p className="text-sm font-bold text-red-700">
          دریافت درخواست‌ها ناموفق بود
        </p>
        <p className="mt-2 text-sm leading-7 text-slate-600">{error}</p>
        <button
          type="button"
          onClick={() => setRetryCount((count) => count + 1)}
          className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#BF0016] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#980012] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0016]"
        >
          تلاش دوباره
        </button>
      </section>
    );
  }

  return (
    <>
      {deleteError && (
        <p role="alert" className="mb-4 text-center text-sm text-red-600">
          {deleteError}
        </p>
      )}
      <section className="mx-auto w-full max-w-5xl">
        <header className="mb-6 flex flex-col gap-4 rounded-3xl bg-gradient-to-br from-[#300812] via-[#8E000F] to-[#BF0016] p-6 text-white shadow-xl shadow-red-950/15 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <p className="text-xs font-bold text-rose-200">حساب کاربری شما</p>
            <h1 className="mt-2 text-2xl font-bold">درخواست‌های من</h1>
            <p className="mt-2 text-sm leading-6 text-rose-100/80">
              درخواست‌های ثبت‌شده فقط برای شما نمایش داده می‌شوند.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-[#BF0016] transition hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            ثبت درخواست جدید
          </Link>
        </header>

        {requests.length === 0 ? (
          <section className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center shadow-sm sm:px-10">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-2xl text-[#BF0016]">
              +
            </div>
            <h2 className="mt-5 text-lg font-bold text-slate-800">
              هنوز درخواستی ثبت نکرده‌اید
            </h2>
            <p className="mt-2 text-sm leading-7 text-slate-500">
              بعد از ثبت درخواست، وضعیت و جزئیات آن را از همین صفحه ببینید.
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#BF0016] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#980012] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0016]"
            >
              شروع ثبت درخواست
            </Link>
          </section>
        ) : (
          <>
            <div className="grid gap-4 lg:hidden">
              {requests.map((request, index) => (
                <article
                  key={request._id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#BF0016]">
                        درخواست {new Intl.NumberFormat("fa-IR").format(index + 1)}
                      </p>
                      <h2 className="mt-1 break-words font-bold text-slate-900">
                        {request.commodityDescription}
                      </h2>
                    </div>
                    <span className="shrink-0 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-600">
                      {formatRequestDate(request.requestDate)}
                    </span>
                  </div>
                  <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <dt className="text-xs text-slate-500">واحد درخواست‌کننده</dt>
                      <dd className="mt-1 break-words font-medium text-slate-800">
                        {request.requestUnit}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">تعداد</dt>
                      <dd className="mt-1 font-medium text-slate-800">
                        {new Intl.NumberFormat("fa-IR").format(request.quantity)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">حدود قیمت</dt>
                      <dd className="mt-1 break-words font-medium text-slate-800">
                        {request.priceRange}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">کاربرد</dt>
                      <dd className="mt-1 break-words font-medium text-slate-800">
                        {request.commodityUsage}
                      </dd>
                    </div>
                    {request.additionalDetails && (
                      <div className="col-span-2">
                        <dt className="text-xs text-slate-500">توضیحات</dt>
                        <dd className="mt-1 break-words font-medium text-slate-800">
                          {request.additionalDetails}
                        </dd>
                      </div>
                    )}
                  </dl>
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteError("");
                      setDeleteTarget(request);
                    }}
                    disabled={deletingId !== ""}
                    aria-label={`حذف درخواست ${request.commodityDescription}`}
                    className="mt-5 inline-flex min-h-10 w-full items-center justify-center rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-bold text-red-700 transition hover:border-red-600 hover:bg-red-600 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    حذف درخواست
                  </button>
                </article>
              ))}
            </div>

            <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm lg:block">
              <table className="min-w-[900px] w-full text-sm">
                <caption className="border-b border-slate-100 px-4 py-4 text-start text-base font-bold text-slate-800">
                  اطلاعات درخواست کالا / خدمات
                </caption>
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th scope="col" className="px-4 py-3 text-start">ردیف</th>
                    <th scope="col" className="px-4 py-3 text-start">واحد درخواست‌کننده</th>
                    <th scope="col" className="px-4 py-3 text-start">شرح</th>
                    <th scope="col" className="px-4 py-3 text-start">تعداد</th>
                    <th scope="col" className="px-4 py-3 text-start">حدود قیمت</th>
                    <th scope="col" className="px-4 py-3 text-start">کاربرد</th>
                    <th scope="col" className="px-4 py-3 text-start">تاریخ</th>
                    <th scope="col" className="px-4 py-3 text-start">توضیحات</th>
                    <th scope="col" className="px-4 py-3 text-start">عملیات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {requests.map((request, index) => (
                    <tr key={request._id}>
                      <td className="px-4 py-3">
                        {new Intl.NumberFormat("fa-IR").format(index + 1)}
                      </td>
                      <td className="px-4 py-3">{request.requestUnit}</td>
                      <td className="px-4 py-3">
                        {request.commodityDescription}
                      </td>
                      <td className="px-4 py-3">
                        {new Intl.NumberFormat("fa-IR").format(
                          request.quantity,
                        )}
                      </td>
                      <td className="px-4 py-3">{request.priceRange}</td>
                      <td className="px-4 py-3">{request.commodityUsage}</td>
                      <td className="px-4 py-3">
                        {formatRequestDate(request.requestDate)}
                      </td>
                      <td className="px-4 py-3">{request.additionalDetails}</td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteError("");
                            setDeleteTarget(request);
                          }}
                          disabled={deletingId !== ""}
                          aria-label={`حذف درخواست ${request.commodityDescription}`}
                          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 transition hover:border-red-600 hover:bg-red-600 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          حذف درخواست
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
      {deleteTarget && (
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
    </>
  );
}
