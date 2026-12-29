import { Suspense } from "react";
import AuthForm from "./AuthForm";

export default function AuthPage() {
  return (
    <section className="relative flex min-h-full items-center overflow-hidden px-0 py-2 sm:py-4">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-12 h-80 w-80 rounded-full bg-rose-100/70 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-36 left-0 h-96 w-96 rounded-full bg-orange-100/60 blur-3xl"
      />
      <div className="relative mx-auto w-full">
        <Suspense fallback={<p role="status" className="py-16 text-center text-sm text-slate-500">در حال آماده‌سازی فرم...</p>}>
          <AuthForm />
        </Suspense>
        <p className="mt-6 text-center text-xs text-slate-400">
          هویت حساب‌ها در سامانهٔ سازمانی مدیریت می‌شود.
        </p>
      </div>
    </section>
  );
}
