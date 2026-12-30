import { useEffect, useRef, useState, type FormEvent } from "react";
import type { RequestFields } from "./types";
import { getCurrentStage } from "../lib/workflow";

export default function WithdrawalDialog({
  request,
  kind,
  close,
  saved,
}: {
  request: RequestFields;
  kind: "delete" | "cancel";
  close: () => void;
  saved: (row: RequestFields) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const label = kind === "delete" ? "حذف" : "لغو";
  const stage = getCurrentStage(request);
  const reviewer = stage && request.confirmations[stage];
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!reason.trim() || busy) return;
    setBusy(true);
    try {
      const response = await fetch(
        "/api/requests?id=" + encodeURIComponent(request._id),
        {
          method: kind === "delete" ? "DELETE" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            reason: reason.trim(),
            updatedAt: request.updatedAt ?? null,
          }),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        setError(data.message);
        return;
      }
      saved(data.request);
      close();
    } catch {
      setError("ارسال تقاضا ناموفق بود. دوباره تلاش کنید.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <dialog
      ref={ref}
      aria-labelledby="withdraw-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
      className="m-auto w-[92vw] max-w-md rounded-3xl p-6 shadow-xl backdrop:bg-slate-950/50"
    >
      <form onSubmit={submit} className="space-y-4">
        <h2 id="withdraw-title" className="text-xl font-bold">
          تقاضای {label} درخواست
        </h2>
        <p className="break-words font-bold">{request.commodityDescription}</p>
        <p className="rounded-xl bg-amber-50 p-3 text-sm leading-7 text-amber-950">
          توضیح شما برای{" "}
          {reviewer && reviewer !== request.confirmations.requester
            ? reviewer
            : "مدیر سامانه"}{" "}
          ارسال می‌شود. تا زمان تصمیم‌گیری، گردش درخواست متوقف خواهد شد.
        </p>
        <label className="block text-sm font-bold">
          دلیل {label} (الزامی)
          <textarea
            required
            maxLength={1000}
            rows={4}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="mt-2 block w-full rounded-xl border border-slate-300 p-3 font-normal"
          />
        </label>
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-4">
          <button disabled={busy} type="button" onClick={close}>
            انصراف
          </button>
          <button
            disabled={busy || !reason.trim()}
            className="rounded-xl bg-red-700 px-4 py-3 text-sm font-bold text-white disabled:opacity-50"
          >
            {busy ? "در حال ارسال…" : "ارسال تقاضای " + label}
          </button>
        </div>
      </form>
    </dialog>
  );
}
