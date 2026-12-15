"use client";

import { useEffect } from "react";

type DeleteConfirmDialogProps = {
  requestLabel: string;
  isDeleting: boolean;
  error: string;
  onCancel: () => void;
  onConfirm: () => void;
};

const DeleteConfirmDialog = ({
  requestLabel,
  isDeleting,
  error,
  onCancel,
  onConfirm,
}: DeleteConfirmDialogProps) => {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isDeleting) onCancel();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDeleting, onCancel]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isDeleting) onCancel();
      }}
    >
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-request-title"
        aria-describedby="delete-request-description"
        className="modal-panel-enter relative w-full max-w-md overflow-hidden rounded-[28px] border border-red-100 bg-white px-7 pb-8 pt-10 text-center shadow-[0_28px_90px_-24px_rgba(15,23,42,0.55)] sm:px-10"
      >
        <div className="absolute inset-x-0 top-0 h-2 bg-gradient-to-l from-rose-500 via-red-600 to-orange-500" />
        <button
          type="button"
          aria-label="بستن پنجره"
          disabled={isDeleting}
          onClick={onCancel}
          className="absolute left-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-xl leading-none text-slate-500 transition hover:bg-slate-200 hover:text-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          ×
        </button>

        <div
          aria-hidden="true"
          className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-red-50 ring-8 ring-red-50/70"
        >
          <svg
            viewBox="0 0 64 64"
            fill="none"
            className="h-12 w-12 text-red-600"
          >
            <path
              d="M12 18h40M25 18v-5h14v5m-21 0 2.5 34h23L46 18M27 27v17m10-17v17"
              stroke="currentColor"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <p className="mb-2 text-xs font-bold tracking-[0.18em] text-red-700">
          تأیید حذف
        </p>
        <h2
          id="delete-request-title"
          className="text-xl font-bold text-slate-900 sm:text-2xl"
        >
          از حذف این درخواست مطمئن هستید؟
        </h2>
        <p
          id="delete-request-description"
          className="mx-auto mt-3 max-w-xs break-words text-sm leading-7 text-slate-500"
        >
          درخواست «{requestLabel}» حذف خواهد شد و این کار قابل بازگشت نیست.
        </p>

        {error && (
          <p role="alert" className="mt-4 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
          <button
            type="button"
            disabled={isDeleting}
            onClick={onCancel}
            className="flex-1 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            انصراف
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={onConfirm}
            className="flex-1 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-red-600/20 transition hover:-translate-y-0.5 hover:bg-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isDeleting ? "در حال حذف..." : "بله، حذف شود"}
          </button>
        </div>
      </section>
    </div>
  );
};

export default DeleteConfirmDialog;
