"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthSession } from "./AuthProvider";

const errorMessages: Record<string, string> = {
  sso_config: "اتصال ورود سازمانی کامل پیکربندی نشده است.",
  sso_provider: "سامانهٔ هویت شرکت ورود را تأیید نکرد. دوباره وارد شوید.",
  sso_code: "پاسخ ورود از سامانهٔ شرکت کامل نبود. از همان نشانی قبلی سایت دوباره تلاش کنید.",
  sso_state: "نشست ورود با نشانی فعلی سایت مطابقت ندارد. از همان آدرس سایت که ورود را شروع کردید دوباره تلاش کنید.",
  sso_pkce: "نشست امن ورود منقضی شده است. دوباره از همین صفحه ورود را شروع کنید.",
  sso_token: "تبادل کد ورود ناموفق بود. آدرس callback ثبت‌شده در SSO باید دقیقاً با تنظیم سایت یکی باشد.",
  sso_profile: "ورود تأیید شد، اما دریافت اطلاعات حساب از سامانهٔ شرکت ناموفق بود.",
  sso_sync: "ورود تأیید شد، اما همگام‌سازی حساب در دیتابیس این سامانه ناموفق بود.",
  sso_callback: "ورود با حساب شرکتی کامل نشد. دوباره تلاش کنید؛ اگر تکرار شد، گزارش سرور را بررسی کنید.",
};

export default function AuthForm() {
  const router = useRouter();
  const { user, status, error: sessionError } = useAuthSession();
  const [errorMessage, setErrorMessage] = useState("");
  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(() => {
    const errorCode = new URLSearchParams(window.location.search).get("error");
    if (errorCode && errorMessages[errorCode]) setErrorMessage(errorMessages[errorCode]);
  }, []);

  const startSsoLogin = () => {
    const parameters = new URLSearchParams(window.location.search);
    const returnTo = parameters.get("returnTo");
    const destination =
      returnTo?.startsWith("/") && !returnTo.startsWith("//") && !returnTo.includes("\\")
        ? returnTo
        : "/panel";
    const origin = process.env.NODE_ENV === "production"
      ? window.location.origin
      : "http://localhost:3000";
    const url = new URL("/api/auth/sso/start", origin);
    url.searchParams.set("returnTo", destination);
    setIsRedirecting(true);
    window.location.assign(url.toString());
  };

  return (
    <section className="mx-auto w-full max-w-5xl overflow-hidden rounded-[30px] border border-white/70 bg-white shadow-[0_35px_100px_-35px_rgba(15,23,42,0.35)]">
      <div className="grid min-h-[520px] md:grid-cols-[0.9fr_1.1fr]">
        <aside className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#300812] via-[#8E000F] to-[#BF0016] p-8 text-white sm:p-10 md:p-12">
          <div aria-hidden="true" className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full border border-white/10" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-rose-400/10 blur-2xl" />
          <div className="relative">
            <div className="mb-12 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-medium text-rose-100 backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_12px_rgba(110,231,183,0.9)]" />
              ورود یکپارچهٔ سازمانی
            </div>
            <p className="mb-3 text-sm font-medium text-rose-200">یک حساب برای ابزارهای داخلی</p>
            <h1 className="max-w-sm text-3xl font-bold leading-[1.7] sm:text-4xl">
              درخواست‌هایت را
              <br />
              یک‌جا مدیریت کن.
            </h1>
            <p className="mt-5 max-w-sm text-sm leading-7 text-rose-100/80">
              با حساب سازمانی وارد شو؛ نام و حساب کاربری‌ات به‌صورت خودکار همگام می‌شود.
            </p>
          </div>
          <div className="relative mt-12 flex items-center gap-3 text-xs text-rose-100/70">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10">
              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
                <path d="M12 3 19 6v5c0 4.5-2.9 8-7 10-4.1-2-7-5.5-7-10V6l7-3Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                <path d="m9 12 2 2 4-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span>ورود امن از طریق سامانهٔ هویت شرکت</span>
          </div>
        </aside>

        <div className="flex items-center justify-center p-6 sm:p-10 md:p-12">
          {status === "checking" ? (
            <p role="status" className="text-sm text-slate-500">در حال بررسی وضعیت ورود...</p>
          ) : user ? (
            <div className="w-full max-w-sm text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-2xl font-bold text-emerald-700">{user.username.slice(0, 1).toUpperCase()}</div>
              <p className="text-sm font-medium text-emerald-700">حساب شرکتی متصل است</p>
              <h2 className="mt-2 text-2xl font-bold text-slate-900">خوش آمدی، {user.username}</h2>
              <p className="mt-3 text-sm leading-7 text-slate-500">حساب سازمانی با اطلاعات این سامانه همگام شده است.</p>
              <button type="button" onClick={() => router.replace("/panel")} className="mt-7 w-full rounded-xl bg-[#BF0016] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-900/15 transition hover:-translate-y-0.5 hover:bg-[#980012] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0016]">رفتن به پنل کاربری</button>
            </div>
          ) : (
            <div className="w-full max-w-sm">
              <div className="mb-8">
                <p className="text-sm font-semibold text-[#BF0016]">حساب سازمانی</p>
                <h2 className="mt-2 text-3xl font-bold text-slate-900">به سامانه وارد شو</h2>
                <p className="mt-2 text-sm leading-7 text-slate-500">برای ورود، از حساب شرکت استفاده کن. نیازی به ساخت حساب جداگانه نیست.</p>
              </div>

              {(errorMessage || sessionError) && (
                <p role="alert" className="mb-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700">{errorMessage || sessionError}</p>
              )}

              <button type="button" onClick={startSsoLogin} disabled={isRedirecting} className="group flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-l from-[#BF0016] to-[#8E000F] px-5 py-4 text-sm font-bold text-white shadow-lg shadow-red-900/15 transition hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0016] disabled:cursor-wait disabled:opacity-70">
                {isRedirecting ? "در حال اتصال به حساب شرکت..." : "ورود با حساب شرکتی"}
                {!isRedirecting && <span aria-hidden="true" className="transition-transform group-hover:-translate-x-1">←</span>}
              </button>
              <div className="mt-5 flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4 text-xs leading-6 text-slate-500">
                <svg viewBox="0 0 24 24" fill="none" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true"><path d="M12 3 19 6v5c0 4.5-2.9 8-7 10-4.1-2-7-5.5-7-10V6l7-3Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /><path d="m9 12 2 2 4-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <span>پس از تأیید هویت، حساب کاربری و اطلاعات لازم در دیتابیس این سامانه به‌روزرسانی می‌شود.</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
