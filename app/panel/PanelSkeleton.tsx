const PanelSkeleton = () => (
  <div role="status" aria-live="polite" className="space-y-4 sm:space-y-5">
    <span className="sr-only">در حال بارگذاری پنل کاربری...</span>

    <div className="rounded-[32px] bg-gradient-to-br from-[#24060d] via-[#7A000D] to-[#BF0016] p-6 sm:p-8">
      <div className="h-6 w-32 animate-pulse rounded-full bg-white/20" />
      <div className="mt-6 flex items-center gap-4">
        <div className="h-16 w-16 animate-pulse rounded-[22px] bg-white/15 sm:h-[72px] sm:w-[72px]" />
        <div className="space-y-2">
          <div className="h-4 w-24 animate-pulse rounded bg-white/15" />
          <div className="h-8 w-40 animate-pulse rounded-lg bg-white/20" />
        </div>
      </div>
      <div className="mt-6 h-5 w-full max-w-md animate-pulse rounded bg-white/10" />
      <div className="mt-6 grid gap-2.5 border-t border-white/15 pt-5 sm:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="h-14 animate-pulse rounded-2xl bg-white/10"
          />
        ))}
      </div>
    </div>

    <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      {[0, 1, 2, 3].map((item) => (
        <div
          key={item}
          className="h-40 animate-pulse rounded-[26px] border border-slate-200 bg-white"
        />
      ))}
    </div>

    <div className="grid gap-4 lg:grid-cols-3">
      <div className="h-72 animate-pulse rounded-[26px] border border-slate-200 bg-white" />
      <div className="h-72 animate-pulse rounded-[26px] border border-slate-200 bg-white lg:col-span-2" />
    </div>

    <div className="grid gap-4 lg:grid-cols-3">
      <div className="h-72 animate-pulse rounded-[26px] border border-slate-200 bg-white lg:col-span-2" />
      <div className="h-72 animate-pulse rounded-[26px] border border-slate-200 bg-white" />
    </div>
  </div>
);

export default PanelSkeleton;
