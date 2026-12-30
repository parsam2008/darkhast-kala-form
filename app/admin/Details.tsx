import WithdrawalStatus from "../WithdrawalStatus";
import { useAuthSession } from "../auth/AuthProvider";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { getCurrentStage, STAGE_COPY, WORKFLOW_STAGES } from "../lib/workflow";
import { formatPriceWithCurrency } from "../lib/price-currency";
import {
  actions,
  date,
  number,
  roles,
  statuses,
  type Action,
  type Item,
} from "./types";

export default function Details({
  row,
  root,
  close,
  saved,
}: {
  row: Item;
  root: boolean;
  close: () => void;
  saved: (message: string) => void;
}) {
  const { user } = useAuthSession();
  const dialog = useRef<HTMLDialogElement>(null);
  const [action, setAction] = useState<Action>();
  const [names, setNames] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const stage =
    "status" in row && row.status === "active" ? getCurrentStage(row) : null;
  const current =
    stage && "confirmations" in row ? row.confirmations?.[stage] : null;
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  async function choose(value?: Action) {
    setError("");
    setAction(value);
    if (value !== "assign") return;
    try {
      const res = await fetch("/api/users", { cache: "no-store" });
      if (!res.ok) throw new Error();
      setNames((await res.json()).users);
    } catch {
      setError("دریافت فهرست کاربران ناموفق بود.");
    }
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await fetch("/api/admin", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: row._id,
          updatedAt: row.updatedAt ?? null,
          action,
          ...fields,
        }),
      });
      const data = await res.json();
      if (res.status === 401 || res.status === 403) {
        window.location.reload();
        return;
      }
      if (!res.ok) {
        setError(data.message);
        return;
      }
      saved(data.message);
    } catch {
      setError("پاسخ سرور دریافت نشد. فهرست را تازه کنید.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <dialog
      className="detail"
      ref={dialog}
      aria-labelledby="title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <div className="line">
        <h2 id="title">
          {action
            ? actions[action]
            : "username" in row
              ? "حساب کاربری"
              : "جزئیات درخواست"}
        </h2>
        <button disabled={busy} onClick={close} aria-label="بستن">
          ×
        </button>
      </div>
      <h3>{"username" in row ? row.username : row.commodityDescription}</h3>
      {action ? (
        <form onSubmit={submit}>
          {action === "assign" && (
            <label>
              مسئول جدید به جای {current}
              <select name="username" required defaultValue="">
                <option value="">انتخاب کاربر</option>
                {names
                  .filter(
                    (n) =>
                      n !== current &&
                      n !== user?.username &&
                      (!(stage === "verifier" || stage === "approver") ||
                        !("confirmations" in row) ||
                        n !== row.confirmations.requester),
                  )
                  .map((n) => (
                    <option key={n}>{n}</option>
                  ))}
              </select>
            </label>
          )}
          {action === "cancel" && (
            <p>
              با لغو، درخواست از گردش کار خارج می‌شود. امکان بازگردانی وجود
              ندارد.
            </p>
          )}
          {action === "grant" && (
            <p>
              این کاربر به اطلاعات همه کاربران و امکان تغییر مسئول و لغو
              درخواست‌های فعال دسترسی پیدا می‌کند.
            </p>
          )}
          <label>
            {action === "note"
              ? "متن یادداشت محرمانه"
              : "دلیل " + actions[action]}
            <textarea name="reason" required maxLength={500} rows={3} />
          </label>
          {error && <p role="alert">{error}</p>}
          <div className="controls">
            <button disabled={busy} className="primary">
              {busy ? "در حال ثبت…" : "تأیید و ثبت"}
            </button>
            <button type="button" disabled={busy} onClick={() => choose()}>
              انصراف
            </button>
          </div>
        </form>
      ) : (
        <>
          {"username" in row ? (
            <>
              <dl>
                <dt>نام</dt>
                <dd>{row.displayName || "—"}</dd>
                <dt>ایمیل</dt>
                <dd>{row.email || "—"}</dd>
                <dt>دسترسی</dt>
                <dd>{roles[row.role]}</dd>
                <dt>تاریخ عضویت</dt>
                <dd>{date(row.createdAt, true)}</dd>
              </dl>
              {!row.linked && (
                <p>این حساب هنوز به ورود سازمانی متصل نشده است.</p>
              )}
            </>
          ) : (
            <>
              <dl>
                <dt>وضعیت</dt>
                <dd>{statuses[row.status]}</dd>
                <dt>درخواست‌کننده</dt>
                <dd>
                  {row.confirmations?.requester} · {row.requestUnit}
                </dd>
                <dt>تاریخ درخواست</dt>
                <dd>{date(row.requestDate)}</dd>
                <dt>تعداد</dt>
                <dd>{number(row.quantity)}</dd>
                <dt>قیمت</dt>
                <dd>
                  {formatPriceWithCurrency(row.priceRange, row.priceCurrency)}
                </dd>
                <dt>کاربرد</dt>
                <dd>{row.commodityUsage}</dd>
                {row.additionalDetails && (
                  <>
                    <dt>توضیحات</dt>
                    <dd>{row.additionalDetails}</dd>
                  </>
                )}
                {[row.productLink, row.emallsProductLink].map((url, i) =>
                  /^https?:\/\//i.test(url) ? (
                    <dd key={i}>
                      <a href={url} target="_blank" rel="noreferrer">
                        {i ? "ایمالز" : "لینک کالا"} ↗
                      </a>
                    </dd>
                  ) : null,
                )}
              </dl>
              <h3>گردش کار</h3>
              {WORKFLOW_STAGES.map((s) => {
                const entry = row.workflow?.history?.find((h) => h.stage === s);
                return (
                  <div key={s} className="step">
                    <b>{STAGE_COPY[s].role}</b> ·{" "}
                    {entry?.actor || row.confirmations?.[s]}{" "}
                    {stage === s && <strong> · در انتظار اقدام</strong>}
                    {entry && (
                      <p>
                        {entry.decision === "approved" ? "تأیید شد" : "رد شد"} ·{" "}
                        {date(entry.at, true)} {entry.reason}
                      </p>
                    )}
                  </div>
                );
              })}
              {row.cancelledAt && <p>لغو شد · {date(row.cancelledAt, true)}</p>}
            </>
          )}
          {!!row.officeEvents?.length && (
            <>
              <h3>سابقه مدیریت</h3>
              {row.officeEvents
                .slice()
                .reverse()
                .map((event, i) => (
                  <div className="step" key={i}>
                    {actions[event.action] ?? "تغییر تنظیمات پیشین"}{" "}
                    {event.stage && STAGE_COPY[event.stage].role}{" "}
                    {event.to && (
                      <>
                        از {event.from} به {event.to}
                      </>
                    )}{" "}
                    · {event.actor}
                    <p>
                      {date(event.at, true)} · {event.reason}
                    </p>
                  </div>
                ))}
            </>
          )}
          {"status" in row && <WithdrawalStatus row={row} expanded />}
          <div className="controls">
            {stage && "status" in row && !row.withdrawal && (
              <>
                <button onClick={() => choose("note")}>یادداشت داخلی</button>

                <button className="primary" onClick={() => choose("assign")}>
                  تغییر مسئول
                </button>
                {row.confirmations.requester !== user?.username && (
                  <button onClick={() => choose("cancel")}>لغو درخواست</button>
                )}
              </>
            )}
            {"username" in row && root && row.linked && row.role !== "root" && (
              <button
                className="primary"
                onClick={() =>
                  choose(row.role === "admin" ? "revoke" : "grant")
                }
              >
                {row.role === "admin" ? actions.revoke : actions.grant}
              </button>
            )}
          </div>
        </>
      )}
    </dialog>
  );
}
