"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuthSession } from "./AuthProvider";

type AuthMode = "login" | "signup";

export default function AuthForm() {
  const router = useRouter();
  const {
    user,
    status: sessionStatus,
    error: sessionError,
    setAuthenticatedUser,
  } = useAuthSession();
  const [mode, setMode] = useState<AuthMode>("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: mode,
          username,
          password,
          confirmPassword,
          rememberMe,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "ورود یا ثبت‌نام ناموفق بود.");
      }

      setAuthenticatedUser(data.user);
      const returnTo = new URLSearchParams(window.location.search).get(
        "returnTo",
      );
      const destination =
        returnTo?.startsWith("/") &&
        !returnTo.startsWith("//") &&
        !returnTo.includes("\\")
          ? returnTo
          : "/";
      router.replace(destination);
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "ورود یا ثبت‌نام ناموفق بود.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const changeMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setPassword("");
    setConfirmPassword("");
    setErrorMessage("");
  };

  return (
    <section className="mx-auto w-full max-w-5xl overflow-hidden rounded-[30px] border border-white/70 bg-white shadow-[0_35px_100px_-35px_rgba(15,23,42,0.35)]">
      <div className="grid min-h-[620px] md:grid-cols-[0.9fr_1.1fr]">
        <aside className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#300812] via-[#8E000F] to-[#BF0016] p-8 text-white sm:p-10 md:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-10 -top-10 h-52 w-52 rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-rose-400/10 blur-2xl"
          />

          <div className="relative">
            <div className="mb-12 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-medium text-rose-100 backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_12px_rgba(110,231,183,0.9)]" />
              حساب کاربری درخواست کالا
            </div>
            <p className="mb-3 text-sm font-medium text-rose-200">
              ساده، سریع، همیشه در دسترس
            </p>
            <h1 className="max-w-sm text-3xl font-bold leading-[1.7] sm:text-4xl">
              درخواست‌هایت را
              <br />
              یک‌جا مدیریت کن.
            </h1>
            <p className="mt-5 max-w-sm text-sm leading-7 text-rose-100/80">
              با حساب کاربری وارد شو یا حساب جدید بساز تا تجربه‌ای راحت‌تر در
              استفاده از سامانه داشته باشی.
            </p>
          </div>

          <div className="relative mt-12 flex items-center gap-3 text-xs text-rose-100/70">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <path
                  d="M12 3 19 6v5c0 4.5-2.9 8-7 10-4.1-2-7-5.5-7-10V6l7-3Z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                />
                <path
                  d="m9 12 2 2 4-4"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span>رمز عبورت به‌صورت امن ذخیره می‌شود.</span>
          </div>
        </aside>

        <div className="flex items-center justify-center p-6 sm:p-10 md:p-12">
          {sessionStatus === "checking" ? (
            <p role="status" className="text-sm text-slate-500">
              در حال بررسی وضعیت حساب...
            </p>
          ) : user ? (
            <div className="w-full max-w-sm text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-2xl font-bold text-emerald-700">
                {user.username.slice(0, 1).toLocaleUpperCase()}
              </div>
              <p className="text-sm font-medium text-emerald-700">
                از قبل وارد شده‌ای
              </p>
              <h2 className="mt-2 text-2xl font-bold text-slate-900">
                خوش آمدی، {user.username}
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-500">
                حساب تو فعال است و ورودت در این دستگاه حفظ می‌شود.
              </p>
              <button
                type="button"
                onClick={() => router.replace("/")}
                className="mt-7 w-full rounded-xl bg-[#BF0016] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-900/15 transition hover:-translate-y-0.5 hover:bg-[#980012] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0016]"
              >
                رفتن به صفحهٔ اصلی
              </button>
            </div>
          ) : (
            <div className="w-full max-w-sm">
              <div className="mb-8">
                <p className="text-sm font-semibold text-[#BF0016]">
                  شروع کن
                </p>
                <h2 className="mt-2 text-3xl font-bold text-slate-900">
                  {mode === "login" ? "خوش برگشتی" : "ساخت حساب جدید"}
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  {mode === "login"
                    ? "برای ادامه، وارد حساب کاربری‌ات شو."
                    : "چند لحظه تا ساخت حساب کاربری فاصله داری."}
                </p>
              </div>

              <div
                role="tablist"
                aria-label="انتخاب ورود یا ثبت‌نام"
                className="mb-7 grid grid-cols-2 rounded-xl bg-slate-100 p-1"
              >
                <button
                  id="login-tab"
                  type="button"
                  role="tab"
                  aria-selected={mode === "login"}
                  aria-controls="auth-form-panel"
                  onClick={() => changeMode("login")}
                  className={`rounded-lg px-4 py-2.5 text-sm font-bold transition ${
                    mode === "login"
                      ? "bg-white text-[#BF0016] shadow-sm"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  ورود
                </button>
                <button
                  id="signup-tab"
                  type="button"
                  role="tab"
                  aria-selected={mode === "signup"}
                  aria-controls="auth-form-panel"
                  onClick={() => changeMode("signup")}
                  className={`rounded-lg px-4 py-2.5 text-sm font-bold transition ${
                    mode === "signup"
                      ? "bg-white text-[#BF0016] shadow-sm"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  ثبت‌نام
                </button>
              </div>

              <form
                id="auth-form-panel"
                role="tabpanel"
                aria-labelledby={mode === "login" ? "login-tab" : "signup-tab"}
                onSubmit={handleSubmit}
                className="space-y-5"
              >
                <div>
                  <label
                    htmlFor="username"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    نام کاربری
                  </label>
                  <input
                    id="username"
                    name="username"
                    type="text"
                    autoComplete="username"
                    minLength={3}
                    maxLength={32}
                    required
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    placeholder="نام کاربری‌ات را وارد کن"
                    className="!h-12 !rounded-xl !border-slate-200 !bg-slate-50 !px-4 !text-sm focus:!border-[#BF0016] focus:!bg-white focus:!shadow-[0_0_0_4px_rgba(191,0,22,0.08)]"
                  />
                  {mode === "signup" && (
                    <p className="mt-2 text-xs text-slate-400">
                      ۳ تا ۳۲ نویسه؛ بدون فاصله.
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    رمز عبور
                  </label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete={
                      mode === "login" ? "current-password" : "new-password"
                    }
                    minLength={8}
                    maxLength={128}
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="حداقل ۸ نویسه"
                    className="!h-12 !rounded-xl !border-slate-200 !bg-slate-50 !px-4 !text-sm focus:!border-[#BF0016] focus:!bg-white focus:!shadow-[0_0_0_4px_rgba(191,0,22,0.08)]"
                  />
                </div>

                {mode === "signup" && (
                  <div>
                    <label
                      htmlFor="confirm-password"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      تکرار رمز عبور
                    </label>
                    <input
                      id="confirm-password"
                      name="confirmPassword"
                      type="password"
                      autoComplete="new-password"
                      minLength={8}
                      maxLength={128}
                      required
                      value={confirmPassword}
                      onChange={(event) =>
                        setConfirmPassword(event.target.value)
                      }
                      placeholder="رمز عبور را دوباره وارد کن"
                      className="!h-12 !rounded-xl !border-slate-200 !bg-slate-50 !px-4 !text-sm focus:!border-[#BF0016] focus:!bg-white focus:!shadow-[0_0_0_4px_rgba(191,0,22,0.08)]"
                    />
                  </div>
                )}

                <label className="flex cursor-pointer items-center gap-3 text-sm text-slate-600">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                    className="!h-4 !w-4 !accent-[#BF0016]"
                  />
                  مرا به خاطر بسپار (۳۰ روز)
                </label>

                {(errorMessage || sessionError) && (
                  <p
                    role="alert"
                    className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
                  >
                    {errorMessage || sessionError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#BF0016] to-[#8E000F] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-900/15 transition hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0016] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting
                    ? "لطفاً صبر کن..."
                    : mode === "login"
                      ? "ورود به حساب"
                      : "ساخت حساب کاربری"}
                  {!isSubmitting && (
                    <span
                      aria-hidden="true"
                      className="transition-transform group-hover:-translate-x-1"
                    >
                      ←
                    </span>
                  )}
                </button>

                <p className="text-center text-xs leading-6 text-slate-400">
                  {mode === "login"
                    ? "حساب نداری؟ از بالای فرم ثبت‌نام را انتخاب کن."
                    : "حساب داری؟ از بالای فرم وارد شو."}
                </p>
              </form>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
