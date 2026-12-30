"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useAuthSession } from "../auth/AuthProvider";
import { getCurrentStage, STAGE_COPY, WORKFLOW_STAGES } from "../lib/workflow";
import {
  date,
  number,
  roles,
  statuses,
  type Item,
  type Result,
  type Status,
} from "./types";
import DateField from "./DateField";
import Bulk from "./Bulk";
import Details from "./Details";
import "./office.css";

const initial = {
  sort: "new",
  unit: "",
  assignee: "",
  from: "",
  until: "",
  view: "requests",
  q: "",
  status: "",
  stage: "",
  page: 1,
};
export default function Office() {
  const { user, status } = useAuthSession();
  if (status === "checking") return <p role="status">در حال بررسی دسترسی…</p>;
  if (status === "error")
    return <p role="alert">بررسی دسترسی انجام نشد. صفحه را تازه کنید.</p>;
  if (!user?.isAdmin)
    return (
      <section className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="mb-4 text-xl font-bold">مدیریت درخواست‌های کالا</h1>
        {user ? (
          <>
            <p>این حساب دسترسی مدیریت ندارد.</p>
            <p className="my-4 text-sm text-slate-500">
              شناسه حساب شما <bdi className="select-all">{user.id}</bdi>
            </p>
            <Link className="text-red-800" href="/panel">
              بازگشت به پنل کاربری
            </Link>
          </>
        ) : (
          <Link
            href="/auth?returnTo=/admin"
            className="inline-block rounded-xl bg-[#a90018] px-6 py-3 text-white"
          >
            ورود با حساب سازمانی
          </Link>
        )}
      </section>
    );
  return <Dashboard key={user.id} />;
}

function Dashboard() {
  const [filters, setFilters] = useState(initial);
  const [search, setSearch] = useState("");
  const [result, setResult] = useState<Result>();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [item, setItem] = useState<Item>();
  const [busy, setBusy] = useState(true);
  const people = filters.view === "users";
  function update(next: Partial<typeof initial>, message = "") {
    setBusy(true);
    setError("");
    setNotice(message);
    setItem(undefined);
    setFilters({ ...filters, page: 1, ...next });
  }
  function reset(view = "requests", status = "") {
    setSearch("");
    update({ ...initial, view, status });
  }
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const res = await fetch(
          "/api/admin?" +
            new URLSearchParams({ ...filters, page: String(filters.page) }),
          { signal: controller.signal, cache: "no-store" },
        );
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        if (!controller.signal.aborted) setResult(data);
      } catch (e) {
        if (!controller.signal.aborted) {
          setResult(undefined);
          setError(e instanceof Error ? e.message : "خطا در دریافت اطلاعات");
        }
      } finally {
        if (!controller.signal.aborted) setBusy(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [filters]);

  const total = result
    ? Object.values(result.counts).reduce((a, b) => a + b, 0)
    : 0;
  const page = result?.page ?? 1;
  const pages = result
    ? Math.max(1, Math.ceil(result.total / result.pageSize))
    : 1;
  return (
    <div className="office">
      <div className="line">
        <div>
          <h1>مدیریت درخواست‌های کالا</h1>
          <p>
            {date(new Date().toISOString())}{" "}
            {result && " · " + roles[result.role]}
          </p>
        </div>
        <button
          className="outlineBtn"
          disabled={busy}
          onClick={() => update(filters)}
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden
          >
            <path d="M20 11A8 8 0 1 0 18 18M20 4v7h-7" />
          </svg>
          تازه‌سازی
        </button>
      </div>
      {result && (
        <section aria-label="وضعیت کل سازمان" className="overview">
          <button onClick={() => reset()}>
            <span>کل درخواست‌ها</span>
            <strong>{number(total)}</strong>
            <span className="meter">
              {(Object.keys(statuses) as Status[]).map((s) => (
                <i
                  key={s}
                  className={s}
                  style={{
                    width: (result.counts[s] / (total || 1)) * 100 + "%",
                  }}
                />
              ))}
            </span>
          </button>
          {(Object.keys(statuses) as Status[]).map((s) => (
            <button
              key={s}
              aria-pressed={!people && filters.status === s}
              className={s}
              onClick={() => reset("requests", filters.status === s ? "" : s)}
            >
              <span>
                <i />
                {statuses[s]}
              </span>
              <strong>{number(result.counts[s])}</strong>
            </button>
          ))}
        </section>
      )}
      {result && !people && (
        <div className="stats">
          <span>
            میانگین تکمیل ·{" "}
            {result.metrics.duration === null
              ? "—"
              : number(result.metrics.duration) + " ساعت"}
          </span>

          <span>
            نرخ رد ·{" "}
            {total
              ? number(Math.round((100 * result.counts.rejected) / total)) + "٪"
              : "—"}
          </span>
          <span>
            اولین پاسخ ·{" "}
            {result.responseHours === null
              ? "—"
              : number(result.responseHours) + " ساعت"}
          </span>
          {result.popular.length > 0 && (
            <details className="w-full">
              <summary>پرتکرارترین کالاها</summary>
              {result.popular.map((p) => (
                <p className="break-words" key={p._id}>
                  {p._id} · {number(p.count)} درخواست
                </p>
              ))}
            </details>
          )}
        </div>
      )}
      <section className="sheet" aria-busy={busy}>
        <div className="tabs">
          <button aria-pressed={!people} onClick={() => reset()}>
            درخواست‌ها
          </button>
          <button aria-pressed={people} onClick={() => reset("users")}>
            کاربران و دسترسی‌ها
          </button>
        </div>
        <form
          className="filters"
          onSubmit={(e) => {
            e.preventDefault();
            update({ q: search.trim() });
          }}
        >
          <input
            type="search"
            maxLength={80}
            aria-label="عبارت جستجو"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              people
                ? "نام، نام کاربری یا ایمیل"
                : "نام کالا، واحد یا نام کاربری"
            }
          />
          {!people && (
            <>
              <select
                aria-label="وضعیت"
                value={filters.status}
                onChange={(e) => update({ status: e.target.value, stage: "" })}
              >
                <option value="">همه وضعیت‌ها</option>
                {Object.entries(statuses).map(([s, t]) => (
                  <option key={s} value={s}>
                    {t}
                  </option>
                ))}
              </select>
              <select
                aria-label="مرحله جاری"
                value={filters.stage}
                onChange={(e) =>
                  update({
                    stage: e.target.value,
                    status: e.target.value ? "active" : "",
                  })
                }
              >
                <option value="">همه مراحل</option>
                {WORKFLOW_STAGES.map((s) => (
                  <option key={s} value={s}>
                    {STAGE_COPY[s].role} ({number(result?.stages[s] ?? 0)})
                  </option>
                ))}
              </select>
            </>
          )}
          <button className="primary">جستجو</button>
          {(filters.q || filters.status || search) && (
            <button type="button" onClick={() => reset(filters.view)}>
              پاک کردن
            </button>
          )}
        </form>
        {!people && (
          <details className="advanced">
            <summary>فیلتر پیشرفته و گزارش</summary>
            <form
              className="reportFilters"
              key={JSON.stringify(filters)}
              onSubmit={(e) => {
                e.preventDefault();
                const values = Object.fromEntries(
                  new FormData(e.currentTarget),
                ) as Record<string, string>;
                update({
                  ...values,
                  ...(values.assignee ? { status: "active" } : {}),
                });
              }}
            >
              <label>
                واحد
                <input
                  name="unit"
                  maxLength={100}
                  defaultValue={filters.unit}
                />
              </label>
              <label>
                مسئول جاری
                <input
                  name="assignee"
                  maxLength={32}
                  defaultValue={filters.assignee}
                />
              </label>
              <DateField
                name="from"
                title="از تاریخ شمسی"
                initial={filters.from}
              />
              <DateField
                name="until"
                title="تا تاریخ شمسی"
                initial={filters.until}
              />

              <label>
                ترتیب نمایش
                <select
                  name="sort"
                  aria-label="ترتیب"
                  defaultValue={filters.sort}
                >
                  <option value="new">جدیدترین</option>
                  <option value="old">قدیمی‌ترین</option>
                </select>
              </label>
              <div className="reportActions">
                <button className="primary">اعمال</button>
                <button type="button" onClick={() => reset()}>
                  حذف فیلترها
                </button>
                <button
                  type="button"
                  disabled={busy || !result?.total}
                  onClick={() => window.print()}
                >
                  چاپ / PDF این صفحه
                </button>
              </div>
            </form>
          </details>
        )}
        {!people && !busy && result && (
          <Bulk
            items={result.items}
            done={(message) => update(filters, message)}
          />
        )}
        {notice && (
          <p className="notice" role="status">
            {notice}
          </p>
        )}
        {error ? (
          <p role="alert">{error}</p>
        ) : busy ? (
          <p className="empty" role="status">
            در حال دریافت اطلاعات…
          </p>
        ) : (
          result && (
            <>
              {!result.total ? (
                <p className="empty">موردی برای نمایش وجود ندارد.</p>
              ) : (
                <div className="rows">
                  <div className="record headings">
                    {(people
                      ? ["کاربر", "ایمیل", "تاریخ عضویت", "دسترسی", ""]
                      : [
                          "کالا و واحد",
                          "درخواست‌کننده",
                          "تاریخ ثبت",
                          "مرحله و مسئول",
                          "وضعیت",
                          "",
                        ]
                    ).map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                  {result.items.map((row) => {
                    const stage =
                      "status" in row && row.status === "active"
                        ? getCurrentStage(row)
                        : null;
                    return (
                      <button
                        key={row._id}
                        className="record"
                        onClick={() => setItem(row)}
                      >
                        {"username" in row ? (
                          <>
                            <span>
                              <b>{row.displayName || row.username}</b>
                              <small>{row.username}</small>
                            </span>
                            <span>{row.email || "—"}</span>
                            <span>{date(row.createdAt)}</span>
                            <span>{roles[row.role]}</span>
                          </>
                        ) : (
                          <>
                            <span>
                              <b>{row.commodityDescription}</b>
                              <small>
                                {row.requestUnit}{" "}
                                {row.withdrawal &&
                                  " · در انتظار بررسی " +
                                    (row.withdrawal.kind === "delete"
                                      ? "حذف"
                                      : "لغو")}
                                {row.deletedAt && " · حذف‌شده"}
                              </small>
                            </span>
                            <span>{row.confirmations?.requester}</span>
                            <span>{date(row.createdAt)}</span>
                            <span>
                              {stage ? (
                                <>
                                  {STAGE_COPY[stage].role}
                                  <small>{row.confirmations?.[stage]}</small>
                                </>
                              ) : (
                                "—"
                              )}
                            </span>
                            <span>
                              <em className={row.status}>
                                <i />
                                {statuses[row.status]}
                              </em>
                            </span>
                          </>
                        )}
                        <span className="more">جزئیات ‹</span>
                      </button>
                    );
                  })}
                </div>
              )}
              <div className="line footer">
                <span>{number(result.total)} مورد</span>
                <button
                  className="outlineBtn"
                  disabled={page === 1}
                  onClick={() => update({ page: page - 1 })}
                >
                  قبلی
                </button>
                {number(page)} از {number(pages)}
                <button
                  className="outlineBtn"
                  disabled={page >= pages}
                  onClick={() => update({ page: page + 1 })}
                >
                  بعدی
                </button>
              </div>
            </>
          )
        )}
      </section>
      {item && result && (
        <Details
          row={item}
          root={result.canDelegate}
          close={() => setItem(undefined)}
          saved={(message) => update(filters, message)}
        />
      )}
    </div>
  );
}
