"use client";

import { useEffect, useState, type FormEvent } from "react";
import ApplicatorInformations from "./ApplicatorInformations";
import CommodityDetails from "./CommodityDetails";
import AdditionalDetails from "./AdditionalDetails";
import Confirmations from "./Confirmations";
import Link from "next/link";
import SuccessDialog from "./SuccessDialog";
import { useAuthSession } from "./auth/AuthProvider";
import { getRequestFormErrors, type RequestFormFieldErrors } from "./lib/request-form-schema";
import type { PriceCurrency } from "./lib/price-currency";

type EditableRequest = {
  requestUnit: string;
  requestDate: string;
  commodityDescription: string;
  quantity: number;
  priceRange: string;
  priceCurrency?: PriceCurrency;
  commodityUsage: string;
  productLink?: string;
  emallsProductLink?: string;
  additionalDetails?: string;
  confirmations: Record<string, string>;
};

const Form = ({ initialEditId = "" }: { initialEditId?: string }) => {
  const { user, status: sessionStatus, error: sessionError } = useAuthSession();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<RequestFormFieldErrors>({});
  const [requestDate, setRequestDate] = useState<Date | null>(null);
  const [formResetKey, setFormResetKey] = useState(0);
  const [commodityDetailsKey, setCommodityDetailsKey] = useState(0);
  const [editId, setEditId] = useState(initialEditId);
  const [editingRequest, setEditingRequest] = useState<EditableRequest | null>(null);
  const [isResolvingEdit, setIsResolvingEdit] = useState(Boolean(initialEditId));
  const [editLoadError, setEditLoadError] = useState("");

  useEffect(() => {
    let active = true;
    setEditId(initialEditId);
    setEditLoadError("");
    setEditingRequest(null);
    setRequestDate(null);
    setIsResolvingEdit(Boolean(initialEditId));

    if (!initialEditId) {
      setIsResolvingEdit(false);
      return () => {
        active = false;
      };
    }

    const loadRequest = async () => {
      try {
        const response = await fetch(`/api/requests?id=${encodeURIComponent(initialEditId)}`, { cache: "no-store" });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "دریافت درخواست برای ویرایش ناموفق بود.");
        if (!active) return;
        setEditingRequest(data.request);
        const date = new Date(data.request.requestDate);
        setRequestDate(Number.isNaN(date.getTime()) ? null : date);
      } catch (error) {
        if (active) setEditLoadError(error instanceof Error ? error.message : "دریافت درخواست ناموفق بود.");
      } finally {
        if (active) setIsResolvingEdit(false);
      }
    };
    loadRequest();
    return () => {
      active = false;
    };
  }, [initialEditId]);

  useEffect(() => {
    const discardDraft = () => {
      setFormResetKey((key) => key + 1);
      setCommodityDetailsKey((key) => key + 1);
      setRequestDate(null);
      setFieldErrors({});
      setErrorMessage("");
      setSuccessMessage("");
    };
    const discardEdit = () => {
      setEditId("");
      setEditingRequest(null);
      setRequestDate(null);
      setEditLoadError("");
      setIsResolvingEdit(false);
      setFormResetKey((key) => key + 1);
    };
    window.addEventListener("discard-request-draft", discardDraft);
    window.addEventListener("discard-request-edit", discardEdit);
    return () => {
      window.removeEventListener("discard-request-draft", discardDraft);
      window.removeEventListener("discard-request-edit", discardEdit);
    };
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const value = (name: string) => String(formData.get(name) ?? "");
    const formValue = {
      requestUnit: value("requestUnit"), requestDate: value("requestDate"),
      commodityDescription: value("commodityDescription"), quantity: value("quantity"),
      priceRange: value("priceRange"), priceCurrency: value("priceCurrency"),
      commodityUsage: value("commodityUsage"),
      productLink: value("productLink"), emallsProductLink: value("emallsProductLink"),
      additionalDetails: value("additionalDetails"),
      confirmations: {
        requester: value("confirmation_requester"), verifier: value("confirmation_verifier"),
        approver: value("confirmation_approver"), deliverer: value("confirmation_deliverer"),
        recipient: value("confirmation_recipient"),
      },
    };
    const validationErrors = getRequestFormErrors(formValue);
    setFieldErrors(validationErrors);
    setErrorMessage("");
    if (Object.keys(validationErrors).length) {
      const firstInvalid = Object.keys(validationErrors)[0].replace("confirmations.", "confirmation_");
      form.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }
    setIsSubmitting(true);
    setSuccessMessage("");
    setErrorMessage("");

    try {
      const response = await fetch(editId ? `/api/requests?id=${encodeURIComponent(editId)}` : "/api/requests", {
        method: editId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formValue),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "ثبت درخواست ناموفق بود.");
      }

      if (!editId) {
        form.reset();
        setRequestDate(null);
        setCommodityDetailsKey((key) => key + 1);
      }
      setSuccessMessage(editId ? "درخواست با موفقیت ویرایش شد." : "درخواست با موفقیت ثبت شد.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "ثبت درخواست ناموفق بود.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (sessionStatus === "checking") {
    return (
      <section
        role="status"
        className="mx-auto my-12 w-[min(100%-2rem,48rem)] rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl shadow-slate-900/5 sm:p-12"
      >
        <p className="text-sm font-semibold text-slate-600">
          در حال بررسی وضعیت ورود...
        </p>
      </section>
    );
  }

  if (sessionStatus === "unauthenticated" || sessionStatus === "error") {
    return (
      <section className="relative mx-auto my-12 w-[min(100%-2rem,48rem)] overflow-hidden rounded-3xl border border-white bg-white p-8 text-center shadow-2xl shadow-slate-900/10 sm:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 -top-20 h-56 w-56 rounded-full bg-rose-100/70 blur-3xl"
        />
        <div className="relative">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-[#BF0016]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-8 w-8"
              aria-hidden="true"
            >
              <path
                d="M12 15v2m-5 4h10a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2Zm2-9V7a3 3 0 1 1 6 0v3"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <p className="mt-6 text-sm font-bold text-[#BF0016]">
            ورود به حساب کاربری
          </p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
            برای ثبت درخواست، ابتدا وارد شوید
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-500">
            درخواست‌ها به حساب شما متصل می‌شوند و فقط برای خودتان قابل مشاهده
            هستند. پس از ورود، دوباره به همین فرم برمی‌گردید.
          </p>
          {sessionError && (
            <p role="alert" className="mt-4 text-sm text-red-700">
              {sessionError}
            </p>
          )}
          <Link
            href="/auth?returnTo=%2F"
            className="mt-7 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-gradient-to-l from-[#BF0016] to-[#8E000F] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-red-900/15 transition hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0016] sm:w-auto"
          >
            ورود یا ساخت حساب
          </Link>
        </div>
      </section>
    );
  }

  if (isResolvingEdit || (editId && editLoadError)) {
    return (
      <section className="mx-auto my-12 w-[min(100%-2rem,48rem)] rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl shadow-slate-900/5 sm:p-12">
        <h1 className="text-xl font-bold text-slate-900">{isResolvingEdit ? "در حال دریافت درخواست..." : "بارگذاری درخواست ناموفق بود"}</h1>
        {editLoadError && <p role="alert" className="mt-3 text-sm leading-7 text-red-700">{editLoadError}</p>}
        {editLoadError && <Link href="/Show-Requests" className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#BF0016] px-5 py-2.5 text-sm font-bold text-white">بازگشت به درخواست‌های من</Link>}
      </section>
    );
  }

  return (
    <>
      <div className="mx-auto min-w-0 w-full max-w-full sm:max-w-5xl">
        <section className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-[#300812] via-[#8E000F] to-[#BF0016] px-6 py-7 text-white shadow-xl shadow-red-950/15 sm:px-9 sm:py-9">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-20 -top-24 h-64 w-64 rounded-full border border-white/10"
          />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-rose-100">
                <span className="h-2 w-2 rounded-full bg-emerald-300" />
                {editId ? "ویرایش درخواست" : "ثبت درخواست برای حساب کاربری"}
              </p>
              <h1 className="text-2xl font-bold leading-relaxed sm:text-3xl">
                {editId
                  ? `ویرایش درخواست «${editingRequest?.commodityDescription ?? ""}»`
                  : "فرم درخواست کالا و خدمات"}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-rose-100/80">
                اطلاعات را کامل کنید تا درخواست شما برای پیگیری در حساب‌تان ثبت
                شود.
              </p>
            </div>
            {user && (
              <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 font-bold">
                  {user.username.slice(0, 1).toUpperCase()}
                </span>
                <div>
                  <p className="text-xs text-rose-100/70">ثبت به نام</p>
                  <p className="max-w-40 truncate text-sm font-bold">
                    {user.username}
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        <form
          key={formResetKey}
          onSubmit={handleSubmit}
          noValidate
          className="min-w-0 max-w-full rounded-3xl border border-slate-200/80 bg-white p-4 shadow-xl shadow-slate-900/5 sm:p-8 lg:p-10"
        >
          <div className="mb-8 flex items-center gap-3 border-b border-slate-100 pb-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-sm font-bold text-[#BF0016]">
              ۱
            </span>
            <div>
              <h2 className="font-bold text-slate-800">اطلاعات درخواست</h2>
              <p className="mt-1 text-xs text-slate-500">
                فیلدهای ستاره‌دار را تکمیل کنید.
              </p>
            </div>
          </div>

          <div className="min-w-0 space-y-9">
            <ApplicatorInformations
              requestDate={requestDate}
              onRequestDateChange={setRequestDate}
              requestUnit={editingRequest?.requestUnit ?? ""}
              errors={fieldErrors}
              onFieldChange={(field) => setFieldErrors((current) => { const next = { ...current }; delete next[field]; return next; })}
            />
            <CommodityDetails
              key={`${commodityDetailsKey}-${editId}`}
              initialValues={editingRequest ?? {}}
              errors={fieldErrors}
              onFieldChange={(field) => setFieldErrors((current) => { const next = { ...current }; delete next[field]; return next; })}
            />
            <AdditionalDetails initialValue={editingRequest?.additionalDetails ?? ""} />
            <Confirmations initialValues={editingRequest?.confirmations ?? {}} requester={user?.username ?? ""} errors={fieldErrors} onFieldChange={(field) => setFieldErrors((current) => { const next = { ...current }; delete next[field]; return next; })} />
          </div>

          {Object.keys(fieldErrors).length > 0 && <div role="alert" className="mt-7 flex gap-3 rounded-2xl border border-rose-200 bg-gradient-to-l from-rose-50 to-white p-4 text-rose-900 shadow-sm shadow-rose-900/5 sm:p-5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-lg font-black text-[#BF0016]" aria-hidden="true">!</span>
            <div><p className="font-bold">چند مورد نیاز به بررسی دارد</p><p className="mt-1 text-sm leading-6 text-rose-800">فیلدهای مشخص‌شده را اصلاح کنید؛ خطاها زیر هر فیلد نمایش داده شده‌اند.</p></div>
          </div>}
          {(errorMessage || sessionError) && (
            <p
              role="alert"
              className="mt-7 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
            >
              {errorMessage || sessionError}
            </p>
          )}

          <div className="mt-9 flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-6 text-slate-500">
              درخواست ثبت‌شده فقط در حساب کاربری شما نمایش داده می‌شود.
            </p>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              {editId && (
                <Link
                  href="/Show-Requests"
                  onClick={() => {
                    const url = new URL(window.location.href);
                    url.searchParams.delete("edit");
                    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
                    window.dispatchEvent(new Event("discard-request-edit"));
                  }}
                  className="inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400"
                >
                  لغو ویرایش
                </Link>
              )}
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-gradient-to-l from-[#BF0016] to-[#8E000F] px-7 py-3 text-sm font-bold text-white shadow-lg shadow-red-900/15 transition hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0016] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {isSubmitting ? (editId ? "در حال ذخیره..." : "در حال ثبت...") : (editId ? "ذخیرهٔ تغییرات" : "ثبت درخواست")}
              </button>
            </div>
          </div>
        </form>
      </div>

      {successMessage && (
        <SuccessDialog
          eyebrow="ثبت موفق"
          title={editId ? "تغییرات ذخیره شد" : "درخواست شما ثبت شد"}
          description={editId ? "جزئیات درخواست شما با موفقیت به‌روزرسانی شد." : "درخواست به‌صورت خصوصی در حساب کاربری شما ذخیره شد."}
          onClose={() => setSuccessMessage("")}
          action={
            <Link
              href="/Show-Requests"
              onClick={() => {
                setSuccessMessage("");
                const url = new URL(window.location.href);
                url.searchParams.delete("edit");
                window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
                window.dispatchEvent(new Event("discard-request-edit"));
              }}
              className="inline-flex w-full justify-center rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:-translate-y-0.5 hover:bg-emerald-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            >
              برو به صفحه نمایش درخواست‌ها
            </Link>
          }
        />
      )}
    </>
  );
};

export default Form;
