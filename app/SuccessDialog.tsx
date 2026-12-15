"use client";

import { useEffect, type ReactNode } from "react";

type SuccessDialogProps = {
  eyebrow: string;
  title: string;
  description: string;
  onClose: () => void;
  action?: ReactNode;
};

const SuccessDialog = ({
  eyebrow,
  title,
  description,
  onClose,
  action,
}: SuccessDialogProps) => {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="success-dialog-title"
        aria-describedby="success-dialog-description"
        className="modal-panel-enter relative w-full max-w-md overflow-hidden rounded-[28px] border border-white/70 bg-white px-7 pb-8 pt-10 text-center shadow-[0_28px_90px_-24px_rgba(15,23,42,0.5)] sm:px-10"
      >
        <div className="absolute inset-x-0 top-0 h-2 bg-gradient-to-l from-emerald-400 via-green-500 to-teal-400" />
        <button
          type="button"
          aria-label="بستن پنجره"
          onClick={onClose}
          className="absolute left-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-xl leading-none text-slate-500 transition hover:bg-slate-200 hover:text-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
        >
          ×
        </button>

        <div
          aria-hidden="true"
          className="success-icon-enter mx-auto mb-6 flex h-28 w-28 items-center justify-center rounded-full bg-emerald-50 ring-8 ring-emerald-50/70"
        >
          <svg viewBox="0 0 96 96" fill="none" className="h-24 w-24">
            <circle
              cx="48"
              cy="48"
              r="39"
              className="success-icon-circle"
              stroke="currentColor"
              strokeWidth="5"
            />
            <path
              d="m29 49 13 13 26-28"
              className="success-icon-check"
              stroke="currentColor"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <p className="mb-2 text-xs font-bold tracking-[0.18em] text-emerald-700">
          {eyebrow}
        </p>
        <h2
          id="success-dialog-title"
          className="text-2xl font-bold text-slate-900"
        >
          {title}
        </h2>
        <p
          id="success-dialog-description"
          className="mx-auto mt-3 max-w-xs text-sm leading-7 text-slate-500"
        >
          {description}
        </p>
        {action && <div className="mt-7">{action}</div>}
      </section>
    </div>
  );
};

export default SuccessDialog;
