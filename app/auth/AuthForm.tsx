"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { loginRequestSchema } from "../lib/auth-form-schema";
import { safeReturnTo } from "../lib/auth-redirects.mjs";
import { useAuthSession } from "./AuthProvider";
import PasswordField from "./PasswordField";

type FormValues = {
  loginId: string;
  password: string;
};
type FormField = keyof FormValues;

const errorMessages: Record<string, string> = {
  sso_config: "اتصال ورود سازمانی کامل پیکربندی نشده است.",
  sso_provider: "سامانهٔ هویت شرکت ورود را تأیید نکرد. دوباره تلاش کنید.",
  sso_code: "پاسخ ورود از سامانهٔ شرکت کامل نبود. دوباره از همین صفحه تلاش کنید.",
  sso_state: "نشست ورود با نشانی فعلی سایت مطابقت ندارد. از همان آدرس سایت دوباره تلاش کنید.",
  sso_pkce: "نشست امن ورود منقضی شده است. دوباره از همین صفحه شروع کنید.",
  sso_token: "تبادل کد ورود ناموفق بود. تنظیمات سامانهٔ هویت را بررسی کنید.",
  sso_profile: "ورود تأیید شد، اما دریافت اطلاعات حساب ناموفق بود.",
  sso_sync: "ورود تأیید شد، اما همگام‌سازی حساب ناموفق بود.",
  sso_callback: "ورود با حساب سازمانی کامل نشد. کمی بعد دوباره تلاش کنید.",
};

const fieldLabels: Record<FormField, string> = {
  loginId: "ایمیل",
  password: "گذرواژه",
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

export default function AuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, status, error: sessionError, setAuthenticatedUser } = useAuthSession();
  const [values, setValues] = useState<FormValues>({
    loginId: "",
    password: "",
  });
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<FormField, string>>>({});
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const ssoErrorCode = searchParams.get("error") ?? "";
  const visibleError = errorMessage || errorMessages[ssoErrorCode] || sessionError;

  const updateField = (field: FormField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
    setErrorMessage("");
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    setFieldErrors({});

    const parsed = loginRequestSchema.safeParse({
      loginId: values.loginId,
      password: values.password,
    });

    if (!parsed.success) {
      const nextErrors: Partial<Record<FormField, string>> = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (
          typeof field === "string" &&
          field in fieldLabels &&
          !nextErrors[field as FormField]
        ) {
          nextErrors[field as FormField] = `${fieldLabels[field as FormField]} را بررسی کنید.`;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
        cache: "no-store",
      });

      let payload: unknown;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }

      if (!response.ok) {
        const message =
          isRecord(payload) && typeof payload.message === "string"
            ? payload.message
            : "درخواست انجام نشد. دوباره تلاش کنید.";
        throw new Error(message);
      }

      const responseUser =
        isRecord(payload) &&
        isRecord(payload.user) &&
        typeof payload.user.username === "string"
          ? { username: payload.user.username }
          : null;
      if (!responseUser) {
        throw new Error("پاسخ ورود معتبر نبود. دوباره تلاش کنید.");
      }

      setValues((current) => ({ ...current, password: "" }));
      setAuthenticatedUser(responseUser);
      router.replace(safeReturnTo(searchParams.get("returnTo")));
    } catch (error) {
      setValues((current) => ({ ...current, password: "" }));
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "ارتباط با سرور برقرار نشد. کمی بعد دوباره تلاش کنید.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (status === "checking") {
    return <p role="status" className="py-16 text-center text-sm text-slate-500">در حال بررسی وضعیت ورود...</p>;
  }

  if (user) {
    return (
      <section className="mx-auto w-full max-w-5xl overflow-hidden rounded-[30px] border border-white/70 bg-white shadow-[0_35px_100px_-35px_rgba(15,23,42,0.35)]">
        <div className="mx-auto max-w-lg px-6 py-16 text-center sm:px-10">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-2xl font-bold text-emerald-700">
            {user.username.slice(0, 1).toUpperCase()}
          </div>
          <p className="text-sm font-medium text-emerald-700">ورود انجام شده است</p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">خوش آمدی، {user.username}</h1>
          <button
            type="button"
            onClick={() => router.replace(safeReturnTo(searchParams.get("returnTo")))}
            className="mt-7 w-full rounded-xl bg-[#BF0016] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#980012] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0016]"
          >
            رفتن به پنل کاربری
          </button>
        </div>
      </section>
    );
  }

  const inputClass =
    "mt-2 block h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#BF0016] focus:ring-4 focus:ring-red-100";

  return (
    <section className="mx-auto w-full max-w-5xl overflow-hidden rounded-[30px] border border-white/70 bg-white shadow-[0_35px_100px_-35px_rgba(15,23,42,0.35)]">
      <div className="grid md:min-h-[590px] md:grid-cols-[0.86fr_1.14fr]">
        <aside className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#300812] via-[#8E000F] to-[#BF0016] p-7 text-white sm:p-9 md:p-11">
          <div aria-hidden="true" className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full border border-white/10" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-rose-400/10 blur-2xl" />
          <div className="relative">
            <div className="mb-9 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-medium text-rose-100 backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_12px_rgba(110,231,183,0.9)]" />
              حساب یکپارچهٔ سازمانی
            </div>
            <p className="mb-2 text-sm font-medium text-rose-200">ورود ساده، مدیریت متمرکز</p>
            <h1 className="max-w-sm text-3xl font-bold leading-[1.65] sm:text-4xl">
              درخواست‌هایت را
              <br />
              یک‌جا مدیریت کن.
            </h1>
            <p className="mt-4 max-w-sm text-sm leading-7 text-rose-100/80">
              با حساب سازمانی وارد شو و درخواست‌هایت را یک‌جا مدیریت کن.
            </p>
          </div>
          <div className="relative mt-8 flex items-center gap-3 text-xs leading-6 text-rose-100/75">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
                <path d="M12 3 19 6v5c0 4.5-2.9 8-7 10-4.1-2-7-5.5-7-10V6l7-3Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                <path d="m9 12 2 2 4-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span>گذرواژه فقط برای تأیید هویت به سرور ارسال می‌شود و در حساب کاربری این سامانه ذخیره نمی‌شود.</span>
          </div>
        </aside>

        <div className="flex items-center justify-center px-5 py-8 sm:px-10 sm:py-10">
          <div className="w-full max-w-md">
            <div className="mb-6">
              <p className="text-sm font-semibold text-[#BF0016]">ورود امن به سامانه</p>
              <h2 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">به سامانه وارد شو</h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                با ایمیل و گذرواژهٔ حسابت وارد شو.
              </p>
            </div>

            {visibleError && (
              <p role="alert" className="mb-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700">
                {visibleError}
              </p>
            )}

            <form
              onSubmit={submit}
              noValidate
              aria-busy={isSubmitting}
              className="space-y-4"
            >
              <div>
                <label htmlFor="loginId" className="text-sm font-semibold text-slate-700">ایمیل</label>
                <input
                  id="loginId"
                  name="loginId"
                  type="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  required
                  maxLength={254}
                  value={values.loginId}
                  onChange={(event) => updateField("loginId", event.target.value)}
                  aria-invalid={Boolean(fieldErrors.loginId)}
                  aria-describedby={fieldErrors.loginId ? "loginId-error" : undefined}
                  className={inputClass}
                  placeholder="ایمیل"
                />
                {fieldErrors.loginId && <p id="loginId-error" className="mt-1 text-xs text-red-700">{fieldErrors.loginId}</p>}
              </div>

              <div>
                <label htmlFor="password" className="text-sm font-semibold text-slate-700">گذرواژه</label>
                <PasswordField
                  id="password"
                  name="password"
                  autoComplete="current-password"
                  required
                  maxLength={1024}
                  value={values.password}
                  onChange={(event) => updateField("password", event.target.value)}
                  className={inputClass}
                  placeholder="گذرواژه"
                  label="گذرواژه"
                  ariaInvalid={Boolean(fieldErrors.password)}
                  ariaDescribedBy={fieldErrors.password ? "password-error" : undefined}
                />
                {fieldErrors.password && <p id="password-error" className="mt-1 text-xs text-red-700">{fieldErrors.password}</p>}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="group mt-2 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#BF0016] to-[#8E000F] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-900/15 transition hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0016] disabled:cursor-wait disabled:opacity-70"
              >
                {isSubmitting ? "در حال بررسی..." : "ورود به حساب"}
                {!isSubmitting && <span aria-hidden="true" className="transition-transform group-hover:-translate-x-1">←</span>}
              </button>
            </form>

            <p className="mt-5 text-center text-xs leading-5 text-slate-400">
              ورود در همین فرم انجام می‌شود؛ سرور اطلاعات را برای تأیید به Keycloak می‌فرستد.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
