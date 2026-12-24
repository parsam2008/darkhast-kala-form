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
        <AuthForm />
        <p className="mt-6 text-center text-xs text-slate-400">
          ورود با حساب یکپارچهٔ سازمانی انجام می‌شود.
        </p>
      </div>
    </section>
  );
}
