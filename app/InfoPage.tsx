import Link from "next/link";

type InfoPageProps = {
  eyebrow: string;
  title: string;
  description: string;
};

export default function InfoPage({
  eyebrow,
  title,
  description,
}: InfoPageProps) {
  return (
    <section className="relative mx-auto flex min-h-[min(70vh,42rem)] w-full max-w-5xl items-center overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-10 lg:p-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-rose-100/70 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-36 -right-24 h-80 w-80 rounded-full bg-orange-50 blur-3xl"
      />
      <div className="relative grid w-full items-center gap-8 md:grid-cols-[1fr_auto]">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-rose-100 bg-rose-50 px-3 py-1.5 text-xs font-bold text-[#BF0016]">
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            {eyebrow}
          </p>
          <h1 className="mt-5 text-3xl font-bold leading-relaxed text-slate-900 sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-8 text-slate-600 sm:text-base">
            {description}
          </p>
          <p className="mt-2 text-sm leading-7 text-slate-500">
            محتوای این بخش در حال آماده‌سازی است.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/"
              className="inline-flex min-h-12 items-center justify-center rounded-xl bg-gradient-to-l from-[#BF0016] to-[#8E000F] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-red-900/15 transition hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0016]"
            >
              ثبت درخواست
            </Link>
            <Link
              href="/Show-Requests"
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0016]"
            >
              درخواست‌های من
            </Link>
          </div>
        </div>
        <div
          aria-hidden="true"
          className="hidden h-48 w-48 items-center justify-center rounded-[2.5rem] bg-gradient-to-br from-rose-50 to-orange-50 text-[#BF0016] md:flex"
        >
          <svg
            viewBox="0 0 96 96"
            fill="none"
            className="h-24 w-24"
            aria-hidden="true"
          >
            <rect
              x="19"
              y="15"
              width="58"
              height="66"
              rx="12"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              d="M32 36h32M32 48h32M32 60h20"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
    </section>
  );
}
