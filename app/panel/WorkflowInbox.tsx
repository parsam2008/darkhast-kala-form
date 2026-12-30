"use client";

import { useEffect, useRef, useState } from "react";
import { STAGE_COPY, WORKFLOW_STAGES } from "../lib/workflow";
import type { PanelWorkflowRequest, WorkflowPayload } from "./workflowTypes";
import { formatFullDate, getRequestCode } from "./panelFormatting";
import { formatPriceWithCurrency } from "../lib/price-currency";

export default function WorkflowInbox() {
  const [data, setData] = useState<WorkflowPayload>({ inbox: [], done: [] });
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState("");
  const [loading, setLoading] = useState(true);
  const [detailsRequest, setDetailsRequest] = useState<PanelWorkflowRequest | null>(null);
  const [rejectRequest, setRejectRequest] = useState<PanelWorkflowRequest | null>(null);
  const [completeRequest, setCompleteRequest] = useState<PanelWorkflowRequest | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const load = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/workflow", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "دریافت گردش کار ناموفق بود.");
      setData(result); setError("");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "دریافت گردش کار ناموفق بود."); }
    finally { setLoading(false); }
  };
  useEffect(() => {
    let active = true;
    fetch("/api/workflow", { cache: "no-store" }).then(async (response) => {
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "دریافت گردش کار ناموفق بود.");
      if (active) setData(result);
    }).catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "دریافت گردش کار ناموفق بود."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  useEffect(() => () => { if (noticeTimer.current) clearTimeout(noticeTimer.current); }, []);
  const decide = async (request: PanelWorkflowRequest, action: "approve" | "reject" | "acceptWithdrawal" | "denyWithdrawal", reason = "") => {
    setBusy(request._id); setNotice("");
    try {
      const response = await fetch("/api/workflow?id=" + encodeURIComponent(request._id), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, reason, withdrawalId:request.withdrawal?._id }) });
      const result = await response.json();
      if (response.status===409) {setCompleteRequest(null);setRejectRequest(null);await load();}
      if (!response.ok) throw new Error(result.message || "ثبت تصمیم ناموفق بود.");
      setNotice(result.message);
      if (noticeTimer.current) clearTimeout(noticeTimer.current);
      noticeTimer.current = setTimeout(() => setNotice(""), 4000);
      await load();
      return true;
    } catch (cause) { setError(cause instanceof Error ? cause.message : "ثبت تصمیم ناموفق بود."); return false; }
    finally { setBusy(""); }
  };
  const renderCard = (request: PanelWorkflowRequest, actionable: boolean) => <article key={request._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex flex-wrap justify-between gap-3"><div><p className="text-xs font-bold text-[#BF0016]">درخواست {getRequestCode(request._id)}</p><h3 className="mt-2 text-lg font-bold text-slate-900">{request.commodityDescription}</h3><p className="mt-3 inline-flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-sky-950"><span className="font-medium">درخواست‌کننده:</span><strong className="font-extrabold">{request.owner?.username || "نامشخص"}</strong></p><p className="mt-2 text-xs font-medium text-slate-600">{request.quantity} {request.requestUnit}</p></div><span className={"inline-flex items-center gap-1.5 border-r-2 px-2 py-1 text-xs font-semibold " + (actionable ? "border-amber-400 text-amber-800" : request.status === "rejected" ? "border-red-400 text-red-700" : "border-slate-300 text-slate-600")}>{request.workflow?.stage && STAGE_COPY[request.workflow.stage as keyof typeof STAGE_COPY]?.role || (request.status === "completed" ? "تکمیل‌شده" : request.status === "rejected" ? "ردشده" : "لغوشده")}</span></div>
    <dl className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-4">
      {[["واحد درخواست", request.requestUnit], ["تعداد", String(request.quantity)], ["حدود قیمت", formatPriceWithCurrency(request.priceRange, request.priceCurrency)], ["کاربرد", request.commodityUsage], ["تاریخ موردنیاز", formatFullDate(request.requestDate)]].map(([label, value]) => <div key={label} className="min-w-0 rounded-xl bg-slate-50 px-3 py-2"><dt className="text-[11px] text-slate-500">{label}</dt><dd className="mt-1 break-words text-sm font-semibold text-slate-800">{value || "—"}</dd></div>)}
      {request.productLink && <div className="rounded-xl border border-slate-200 bg-white px-3 py-2"><dt className="text-[11px] text-slate-500">لینک محصول</dt><dd className="mt-1"><a href={request.productLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-rose-50 hover:text-[#8E000F]">مشاهده محصول <span aria-hidden="true">↗</span></a></dd></div>}
      {request.emallsProductLink && <div className="rounded-xl border border-slate-200 bg-white px-3 py-2"><dt className="text-[11px] text-slate-500">لینک محصول ایمالز</dt><dd className="mt-1"><a href={request.emallsProductLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-rose-50 hover:text-[#8E000F]">مشاهده در ایمالز <span aria-hidden="true">↗</span></a></dd></div>}
      {request.additionalDetails && <div className="col-span-2 min-w-0 rounded-xl bg-slate-50 px-3 py-2 lg:col-span-4"><dt className="text-[11px] text-slate-500">توضیحات تکمیلی</dt><div className="mt-1 flex min-w-0 items-center gap-2"><p className="min-w-0 flex-1 truncate text-sm leading-6 text-slate-800">{request.additionalDetails}</p><button type="button" onClick={() => setDetailsRequest(request)} className="shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-rose-200 hover:bg-rose-50 hover:text-[#8E000F]">مشاهده کامل <span aria-hidden="true">⌄</span></button></div></div>}
    </dl>
    <ol className="mt-5 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">{WORKFLOW_STAGES.map((stage, index) => {
      const entry = request.workflow?.history?.find((item) => item.stage === stage);
      const active = request.workflow?.stage === stage;
      return <li key={stage} className={"rounded-xl border p-3 " + (entry?.decision === "approved" ? "border-emerald-200 bg-emerald-50" : entry?.decision === "rejected" ? "border-red-200 bg-red-50" : active ? "border-amber-300 bg-amber-50" : "border-slate-200 bg-slate-50")}><p className="text-sm font-bold text-slate-800">{index + 1}. {STAGE_COPY[stage].role}</p><p className="mt-1 text-xs leading-5 text-slate-600">{entry ? (entry.decision === "approved" ? "تأیید" : "رد") + " توسط " + (entry.actor === data.currentUsername ? "شما" : entry.actor) : "مسئول: " + (request.confirmations?.[stage] || "—")}</p>{entry && <p className="mt-1 text-[11px] text-slate-500">{formatFullDate(entry.at)}</p>}</li>;
    })}</ol>
    <div className={"mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 " + (actionable ? "" : "text-xs")}><p className="text-xs text-slate-500">ثبت درخواست: {formatFullDate(request.createdAt)}</p>{actionable && request.withdrawal && <section className="w-full rounded-2xl border border-amber-200 bg-amber-50 p-4">
<h4 className="font-bold text-amber-950">تقاضای {request.withdrawal.kind==="delete"?"حذف":"لغو"} از طرف {request.confirmations.requester}</h4>
<p className="my-3 whitespace-pre-wrap break-words text-sm leading-7">{request.withdrawal.reason}</p>
<p className="mb-3 text-xs leading-6 text-amber-900">گردش درخواست متوقف است. رد این تقاضا، درخواست اصلی را در همین مرحله نگه می‌دارد.</p>
<div className="flex flex-wrap gap-2">
<button disabled={!!busy} className="rounded-xl bg-red-700 px-4 py-2 text-sm font-bold text-white" onClick={()=>{if(window.confirm(request.withdrawal?.kind==="delete"?"درخواست حذف شود؟":"درخواست لغو شود؟"))void decide(request,"acceptWithdrawal")}}>تأیید {request.withdrawal.kind==="delete"?"حذف":"لغو"}</button>
<button disabled={!!busy} className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold" onClick={()=>void decide(request,"denyWithdrawal")}>رد تقاضا و ادامه گردش</button>
</div></section>}
{actionable && !request.withdrawal && <div className="flex flex-wrap gap-2"><button disabled={busy === request._id} onClick={() => { setRejectRequest(request); setRejectReason(""); }} className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-bold text-red-700 transition-colors hover:border-red-700 hover:bg-red-700 hover:text-white disabled:opacity-50">رد درخواست</button>{request.workflow?.stage === "recipient" ? <button disabled={busy === request._id} onClick={() => setCompleteRequest(request)} className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50">بررسی انجام درخواست</button> : <button disabled={busy === request._id} onClick={() => void decide(request, "approve")} className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50">{busy === request._id ? "در حال ثبت..." : "تأیید و ارسال به مرحله بعد"}</button>}</div>}</div>
  </article>;
  return <section className="space-y-6"><header className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-sm font-bold text-[#BF0016]">گردش تأیید</p><h2 className="mt-1 text-2xl font-bold text-slate-900">صندوق ورودی مراحل</h2><p className="mt-2 text-sm text-slate-500">هر درخواست پس از تأیید به مسئول مرحله بعد می‌رسد.</p></div><button onClick={() => void load()} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold">به‌روزرسانی</button></header>
    {notice && <p role="status" className={`rounded-xl border p-3 text-sm ${notice.includes("رد شد") ? "border-red-200 bg-red-50 text-red-800" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>{notice}</p>}{error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    {loading ? <p className="rounded-xl bg-white p-6 text-center text-slate-500">در حال بارگذاری...</p> : <><div><h3 className="mb-3 font-bold">نیازمند اقدام شما · {data.inbox.length}</h3>{data.inbox.length ? <div className="space-y-4">{data.inbox.map((item) => renderCard(item, true))}</div> : <p className="rounded-xl border border-dashed p-6 text-center text-sm text-slate-500">درخواستی در انتظار اقدام شما نیست.</p>}</div><div><h3 className="mb-3 font-bold">اقدام‌های اخیر شما</h3>{data.done.length ? <div className="space-y-4">{data.done.map((item) => renderCard(item, false))}</div> : <p className="rounded-xl border border-dashed p-6 text-center text-sm text-slate-500">هنوز اقدامی ثبت نشده است.</p>}</div></>}
    {detailsRequest && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/55 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setDetailsRequest(null); }}><section role="dialog" aria-modal="true" aria-labelledby="workflow-details-title" className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold text-[#BF0016]">درخواست {getRequestCode(detailsRequest._id)}</p><h2 id="workflow-details-title" className="mt-2 text-xl font-bold text-slate-900">توضیحات تکمیلی</h2></div><button type="button" onClick={() => setDetailsRequest(null)} aria-label="بستن" className="rounded-full bg-slate-100 px-3 py-1 text-lg text-slate-600 hover:bg-slate-200">×</button></div><p className="mt-5 whitespace-pre-wrap break-words text-sm leading-8 text-slate-700">{detailsRequest.additionalDetails}</p></section></div>}
    {completeRequest && <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/55 p-4"><section role="dialog" aria-modal="true" aria-labelledby="complete-title" className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl"><p className="text-xs font-bold text-emerald-700">درخواست {getRequestCode(completeRequest._id)}</p><h2 id="complete-title" className="mt-2 text-xl font-bold text-slate-900">آیا درخواست انجام شده است؟</h2><p className="mt-2 text-sm leading-7 text-slate-600">اگر کالا یا خدمت به درخواست‌کننده تحویل شده، گزینهٔ تکمیل را بزنید. اگر هنوز انجام نشده، درخواست در همین مرحله باقی می‌ماند.</p><div className="mt-5 flex flex-wrap justify-end gap-2"><button type="button" onClick={() => setCompleteRequest(null)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700">خیر، هنوز انجام نشده</button><button type="button" disabled={busy === completeRequest._id} onClick={() => { void decide(completeRequest, "approve").then((saved) => { if (saved) setCompleteRequest(null); }); }} className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50">{busy === completeRequest._id ? "در حال تکمیل..." : "بله، تکمیل درخواست"}</button></div></section></div>}
    {rejectRequest && <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/55 p-4"><section role="dialog" aria-modal="true" aria-labelledby="reject-title" className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl"><p className="text-xs font-bold text-red-700">درخواست {getRequestCode(rejectRequest._id)}</p><h2 id="reject-title" className="mt-2 text-xl font-bold text-slate-900">دلیل رد درخواست</h2><p className="mt-2 text-sm text-slate-500">این توضیح برای درخواست‌کننده در صفحه پیگیری نمایش داده می‌شود.</p><textarea autoFocus value={rejectReason} onChange={(event) => setRejectReason(event.target.value)} rows={4} maxLength={1000} className="mt-4 w-full rounded-xl border border-slate-200 p-3 text-sm leading-7 outline-none focus:border-red-400" placeholder="دلیل رد را بنویسید..."/><div className="mt-4 flex justify-end gap-2"><button type="button" onClick={() => setRejectRequest(null)} className="rounded-xl border px-4 py-2 text-sm font-semibold">انصراف</button><button type="button" disabled={!rejectReason.trim() || busy === rejectRequest._id} onClick={() => { void decide(rejectRequest, "reject", rejectReason).then(() => setRejectRequest(null)); }} className="rounded-xl bg-red-700 px-4 py-2 text-sm font-bold text-white disabled:opacity-50">ثبت رد درخواست</button></div></section></div>}
  </section>;
}
