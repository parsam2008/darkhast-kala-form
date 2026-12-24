"use client";

const endorsers = [
  { id: "requester", title: "درخواست‌کننده" },
  { id: "verifier", title: "تأییدکننده" },
  { id: "approver", title: "تصویب‌کننده" },
  { id: "deliverer", title: "تحویل‌دهنده" },
  { id: "recipient", title: "تحویل‌گیرنده" },
];

import { useEffect, useRef, useState } from "react";
import FieldError from "./FieldError";

function UserPicker({ name, users, initialValue, open, onOpenChange, error, onChange }: { name: string; users: string[]; initialValue: string; open: boolean; onOpenChange: (open: boolean) => void; error?: string; onChange: () => void }) {
  const [value, setValue] = useState(initialValue);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const filtered = users.filter((username) => username.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  const visibleUsers = filtered.slice(0, 100);
  useEffect(() => {
    if (!open) return;
    searchRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onOpenChange(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [open, onOpenChange]);
  return <div className="relative">
    <input aria-label={name} name={name} value={value} readOnly tabIndex={-1} className="pointer-events-none absolute h-px w-px opacity-0" />
    <button type="button" aria-describedby={error ? `error-${name}` : undefined} aria-haspopup="dialog" aria-expanded={open} onClick={() => { onOpenChange(true); setQuery(""); }} className={"flex h-12 w-full items-center justify-between gap-3 rounded-xl border bg-white px-3.5 text-start transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-100 " + (error ? "border-rose-400" : open ? "border-[#BF0016] shadow-sm" : "border-slate-200 hover:border-slate-300")}>
      <span className="flex min-w-0 items-center gap-2.5">{value ? <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-xs font-bold text-[#BF0016]">{value.slice(0, 1).toUpperCase()}</span> : <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">⌕</span>}<span className={"truncate text-sm " + (value ? "font-semibold text-slate-800" : "text-slate-400")}>{value || "انتخاب حساب کاربری"}</span></span><span className="text-xs font-semibold text-[#BF0016]">انتخاب</span>
    </button>
    {open && <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/55 p-3 backdrop-blur-[3px] sm:p-6" onMouseDown={(event) => { if (event.target === event.currentTarget) onOpenChange(false); }}>
      <section role="dialog" aria-modal="true" aria-labelledby={`${name}-dialog-title`} className="flex max-h-[min(88vh,48rem)] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-white/70 bg-white shadow-[0_32px_100px_-24px_rgba(15,23,42,.65)]">
        <header className="relative overflow-hidden bg-gradient-to-br from-[#300812] via-[#8E000F] to-[#BF0016] px-5 py-5 text-white sm:px-7">
          <div aria-hidden="true" className="pointer-events-none absolute -left-12 -top-20 h-48 w-48 rounded-full border border-white/10" />
          <div className="relative flex items-start justify-between gap-4">
            <div><p className="text-xs font-semibold text-rose-200">فهرست حساب‌های کاربری</p><h3 id={`${name}-dialog-title`} className="mt-1 text-xl font-extrabold">انتخاب کاربر</h3><p className="mt-1 text-xs leading-6 text-rose-100/80">نام کاربری موردنظر را جست‌وجو و انتخاب کنید.</p></div>
            <button type="button" onClick={() => onOpenChange(false)} aria-label="بستن پنجره انتخاب" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-2xl leading-none transition hover:bg-white/20">×</button>
          </div>
        </header>
        <div className="border-b border-slate-100 bg-slate-50/80 p-4 sm:p-5">
          <label htmlFor={`${name}-search`} className="mb-2 block text-xs font-bold text-slate-700">جست‌وجوی نام کاربری</label>
          <div className="relative">
            <input ref={searchRef} id={`${name}-search`} type="search" dir="auto" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="نام کاربر را بنویسید..." className="h-12 w-full rounded-xl border border-slate-200 bg-white ps-11 pe-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#BF0016] focus:ring-4 focus:ring-rose-100" />
            <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 start-4 flex items-center text-lg text-slate-400">⌕</span>
          </div>
          <p aria-live="polite" className="mt-2 text-[11px] text-slate-500">{filtered.length.toLocaleString("fa-IR")} حساب پیدا شد{filtered.length > 100 ? "؛ برای دیدن بقیه جست‌وجو را دقیق‌تر کنید" : ""}</p>
        </div>
        <ul role="listbox" aria-label="نتایج کاربران" className="min-h-32 flex-1 space-y-1 overflow-y-auto p-3 sm:p-4">
          {visibleUsers.map((username) => <li key={username}><button type="button" role="option" aria-selected={value === username} onClick={() => { setValue(username); onChange(); onOpenChange(false); setQuery(""); }} className={"flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-start text-sm transition " + (value === username ? "border-rose-200 bg-rose-50 font-bold text-[#9f0012]" : "border-transparent text-slate-700 hover:border-slate-200 hover:bg-slate-50")}><span className="flex min-w-0 items-center gap-3"><span className={"flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold " + (value === username ? "bg-[#BF0016] text-white" : "bg-slate-100 text-slate-600")}>{Array.from(username)[0]?.toUpperCase()}</span><span className="truncate">{username}</span></span><span className={"flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs " + (value === username ? "bg-[#BF0016] text-white" : "border border-slate-200 text-transparent")}>✓</span></button></li>)}
          {!visibleUsers.length && <li className="flex min-h-40 flex-col items-center justify-center px-6 text-center"><span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-2xl text-slate-400">⌕</span><p className="mt-3 text-sm font-bold text-slate-700">کاربری پیدا نشد</p><p className="mt-1 text-xs leading-5 text-slate-500">املای نام را بررسی کنید یا عبارت دیگری جست‌وجو کنید.</p></li>}
        </ul>
        <footer className="flex items-center justify-between gap-3 border-t border-slate-100 bg-white px-4 py-3 sm:px-5"><p className="min-w-0 truncate text-xs text-slate-500">{value ? <>انتخاب فعلی: <strong className="text-slate-800">{value}</strong></> : "یک حساب را برای ادامه انتخاب کنید."}</p><button type="button" onClick={() => onOpenChange(false)} className="shrink-0 rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-50">انصراف</button></footer>
      </section>
    </div>}
  </div>;
}

const Confirmations = ({ initialValues = {}, requester, errors = {}, onFieldChange = () => {} }: { initialValues?: Record<string, string>; requester: string; errors?: Record<string, string>; onFieldChange?: (field: string) => void }) => {
  const [users, setUsers] = useState<string[]>([]);
  const [loadError, setLoadError] = useState("");
  const [openPicker, setOpenPicker] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/users", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "دریافت کاربران ناموفق بود.");
        if (active) setUsers(data.users ?? []);
      })
      .catch((error) => { if (active) setLoadError(error.message || "دریافت کاربران ناموفق بود."); });
    return () => { active = false; };
  }, []);

  return (
    <>
      <h2 className="mb-5 text-lg font-bold text-slate-800">
        تأیید و امضا
      </h2>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {endorsers.map((endorser) => (
          <div
            className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
            key={endorser.id}
          >
            <label
              htmlFor={`confirmation_${endorser.id}`}
              className="mb-3 block text-sm font-semibold text-slate-700"
            >
              {endorser.title}
            </label>
            {endorser.id === "requester" ? <input
              id={`confirmation_${endorser.id}`}
              type="text"
              name={`confirmation_${endorser.id}`}
              value={requester}
              readOnly
              placeholder="نام کاربری شما"
              aria-invalid={Boolean(errors[`confirmations.${endorser.id}`])}
              aria-describedby={errors[`confirmations.${endorser.id}`] ? `error-confirmation_${endorser.id}` : undefined}
              className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-[#BF0016] focus:shadow-[0_0_0_4px_rgba(191,0,22,0.08)]"
            /> : <UserPicker name={"confirmation_" + endorser.id} users={users} initialValue={initialValues[endorser.id] ?? ""} open={openPicker === endorser.id} onOpenChange={(nextOpen) => setOpenPicker(nextOpen ? endorser.id : null)} error={errors[`confirmations.${endorser.id}`]} onChange={() => onFieldChange(`confirmations.${endorser.id}`)} />}
            <FieldError id={`error-confirmation_${endorser.id}`} message={errors[`confirmations.${endorser.id}`]} />
          </div>
        ))}
      </div>
      {loadError && <p role="alert" className="mt-3 text-sm text-red-700">{loadError}</p>}
    </>
  );
};

export default Confirmations;
