"use client";

import { useEffect } from "react";

type CancelRequestDialogProps = {
  requestLabel: string;
  isCancelling: boolean;
  error: string;
  onCancel: () => void;
  onConfirm: () => void;
};

export default function CancelRequestDialog({
  requestLabel,
  isCancelling,
  error,
  onCancel,
  onConfirm,
}: CancelRequestDialogProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isCancelling) onCancel();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCancelling, onCancel]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isCancelling) onCancel();
      }}
    >
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="cancel-request-title"
        aria-describedby="cancel-request-description"
        className="modal-panel-enter relative w-full max-w-md overflow-hidden rounded-[28px] border border-slate-200 bg-white px-7 pb-8 pt-10 text-center shadow-[0_28px_90px_-24px_rgba(15,23,42,0.6)] sm:px-10"
      >
        <div className="absolute inset-x-0 top-0 h-2 bg-gradient-to-l from-slate-700 via-slate-900 to-black" />
        <button
          type="button"
          aria-label="بستن پنجره"
          onClick={onCancel}
          disabled={isCancelling}
          className="absolute left-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-xl leading-none text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
        >
          ×
        </button>

        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 text-slate-800 ring-8 ring-slate-50">
          <svg viewBox="0 0 24 24" fill="none" className="h-9 w-9" aria-hidden="true">
            <path d="M12 8v4m0 4h.01M5.5 20h13a2 2 0 0 0 1.73-3L13.73 5a2 2 0 0 0-3.46 0l-6.5 12A2 2 0 0 0 5.5 20Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        <p className="mb-2 text-xs font-bold tracking-[0.16em] text-slate-600">لغو درخواست</p>
        <h2 id="cancel-request-title" className="text-xl font-bold text-slate-900 sm:text-2xl">
          درخواست «{requestLabel}» لغو شود؟
        </h2>
        <p id="cancel-request-description" className="mx-auto mt-3 max-w-xs text-sm leading-7 text-slate-500">
          با تأیید شما، درخواست حذف نمی‌شود؛ در سوابق درخواست با وضعیت «لغوشده» نگهداری خواهد شد.
        </p>

        {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm leading-6 text-red-700">{error}</p>}

        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onCancel}
            disabled={isCancelling}
            className="flex-1 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400"
          >
            بازگشت
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isCancelling}
            className="flex-1 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-slate-900/15 transition-colors hover:bg-black disabled:cursor-wait disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            {isCancelling ? "در حال لغو درخواست…" : "بله، لغو شود"}
          </button>
        </div>
      </section>
    </div>
  );
}
