"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import FieldError from "./FieldError";
import { formatPriceRange } from "./lib/price-currency";
import type { PriceCurrency } from "./lib/price-currency";

type CommodityDetailsInitialValues = {
  commodityDescription?: string;
  quantity?: number | string;
  priceRange?: string;
  priceCurrency?: PriceCurrency;
  commodityUsage?: string;
  productLink?: string;
  emallsProductLink?: string;
};

const commodityColumns = [
  { name: "commodityDescription", label: "شرح کالا / خدمات", type: "text" },
  { name: "quantity", label: "تعداد", type: "number" },
  { name: "priceRange", label: "حدود قیمت", type: "text" },
  { name: "commodityUsage", label: "کاربرد", type: "text" },
];

const emallsFieldLabels: Record<string, string> = {
  title: "نام کالا",
  name: "نام کالا",
  productname: "نام کالا",
  product_name: "نام کالا",
  image: "تصویر",
  imageurl: "تصویر کالا",
  image_url: "تصویر کالا",
  price: "قیمت",
  currentprice: "قیمت فعلی",
  current_price: "قیمت فعلی",
  url: "لینک کالا",
  producturl: "صفحه کالا",
  product_url: "صفحه کالا",
  shop: "فروشگاه",
  shopname: "نام فروشگاه",
  shop_name: "نام فروشگاه",
};

const emallsLabel = (key: string) => emallsFieldLabels[key.toLowerCase()] ?? key.replace(/([a-z])([A-Z])/g, "$1 $2").replaceAll("_", " ");

function findProductUrl(value: unknown): string | null {
  if (typeof value === "string") {
    const candidate = value.trim();
    if (/^https?:\/\//i.test(candidate)) return candidate;
    if (/^(\/|www\.|emalls\.ir\/)/i.test(candidate)) {
      return new URL(candidate.replace(/^www\./i, "https://www."), "https://emalls.ir/").toString();
    }
    return null;
  }
  if (typeof value !== "object" || value === null) return null;
  if (Array.isArray(value)) {
    for (const item of value) {
      const nestedUrl = findProductUrl(item);
      if (nestedUrl) return nestedUrl;
    }
    return null;
  }
  const entries = Object.entries(value as Record<string, unknown>);
  const priorities = [
    "product_url", "producturl", "product_link", "productlink", "product_page_url", "productpageurl",
    "item_url", "itemurl", "detail_url", "details_url", "page_url", "pageurl", "pdp_url", "pdpurl",
    "web_url", "weburl", "emalls_url", "emallsurl", "canonical_url", "permalink", "href", "link", "url", "uri", "absolute_url",
  ];
  const linkEntry = entries
    .filter(([key, item]) => !/image|photo|picture|thumbnail|icon|logo/i.test(key) && typeof item === "string")
    .sort(([a], [b]) => priorities.indexOf(a.toLowerCase()) - priorities.indexOf(b.toLowerCase()))
    .find(([key, item]) => priorities.includes(key.toLowerCase()) && /^(https?:\/\/|\/|www\.|emalls\.ir\/)/i.test(item as string));

  if (linkEntry) {
    const url = linkEntry[1] as string;
    return findProductUrl(url);
  }

  for (const [key, item] of entries) {
    if (/image|photo|picture|thumbnail|icon|logo/i.test(key)) continue;
    const nestedUrl = findProductUrl(item);
    if (nestedUrl) return nestedUrl;
  }
  return null;
}

const isProductResult = (value: unknown) => {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const entries = Object.entries(value as Record<string, unknown>);
  const hasProductField = entries.some(([key, item]) =>
    typeof item !== "object" && /product|item|sku|price|image|picture|thumbnail|url|href|link|کالا|قیمت/i.test(key),
  );
  const hasTitle = entries.some(([key, item]) =>
    typeof item === "string" && /^(title|name|product_name|productname|product_title|producttitle|کالا|عنوان|نام|نام_کالا|عنوان_کالا)$/i.test(key),
  );
  return hasProductField && hasTitle;
};

function EmallsResultValue({ value, field = "", onChooseLink, selectable = false }: { value: unknown; field?: string; onChooseLink?: (url: string) => void; selectable?: boolean }) {
  const [visibleItems, setVisibleItems] = useState(20);
  if (value === null || value === undefined || value === "") {
    return <span className="text-slate-400">—</span>;
  }

  if (typeof value === "string") {
    const trimmed = value.trim();
    if ((trimmed.startsWith("[") || trimmed.startsWith("{")) && trimmed.length < 1_000_000) {
      try {
        const parsed = JSON.parse(trimmed);
        if (typeof parsed === "object" && parsed !== null) {
          return <EmallsResultValue value={parsed} field={field} onChooseLink={onChooseLink} selectable={selectable} />;
        }
      } catch {
        // Keep ordinary service text visible when it is not valid JSON.
      }
    }
    const resolvedUrl = findProductUrl(value);
    const isImage = /image|photo|picture|thumbnail/i.test(field) || /\.(avif|gif|jpe?g|png|webp)(\?|$)/i.test(value);
    if (resolvedUrl && isImage) {
      return (
        <a href={resolvedUrl} target="_blank" rel="noreferrer" className="inline-flex overflow-hidden rounded-xl border border-slate-200 bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={resolvedUrl} alt={emallsLabel(field)} className="h-28 w-28 object-contain" />
        </a>
      );
    }
    if (resolvedUrl) {
      return <a href={resolvedUrl} target="_blank" rel="noreferrer" dir="ltr" className="break-all font-semibold text-[#B90018] underline decoration-rose-200 underline-offset-4">باز کردن لینک</a>;
    }
    return <span className="break-words">{value}</span>;
  }

  if (typeof value === "number") return <span>{value.toLocaleString("fa-IR")}</span>;
  if (typeof value === "boolean") return <span>{value ? "بله" : "خیر"}</span>;

  if (Array.isArray(value)) {
    if (!value.length) return <span className="text-slate-400">موردی پیدا نشد</span>;
    const objects = value.some((item) => item !== null && typeof item === "object");
    return objects ? (
      <>
        <div className="grid gap-3 sm:grid-cols-2">
          {value.slice(0, visibleItems).map((item, index) => (
            <div key={index} className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
              <EmallsResultValue value={item} field={field} onChooseLink={onChooseLink} selectable={item !== null && typeof item === "object" && !Array.isArray(item)} />
            </div>
          ))}
        </div>
        {visibleItems < value.length && <button type="button" onClick={() => setVisibleItems((count) => count + 20)} className="mt-3 min-h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-bold text-slate-700 hover:bg-slate-100">نمایش {Math.min(20, value.length - visibleItems)} نتیجهٔ دیگر ({value.length - visibleItems} باقی‌مانده)</button>}
      </>
    ) : (
      <>
        <div className="flex flex-wrap gap-2">
          {value.slice(0, visibleItems).map((item, index) => <span key={index} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs">{String(item)}</span>)}
        </div>
        {visibleItems < value.length && <button type="button" onClick={() => setVisibleItems((count) => count + 20)} className="mt-3 min-h-11 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-bold text-slate-700 hover:bg-slate-100">نمایش موارد بیشتر ({value.length - visibleItems} باقی‌مانده)</button>}
      </>
    );
  }

  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>);
    const titleEntry = entries.find(([key, item]) => /^(title|name|product_name|productname|product_title|producttitle|نام|نام_کالا|عنوان|عنوان_کالا|کالا)$/i.test(key) && typeof item === "string");
    return (
      <div className="min-w-0 space-y-3">
        {titleEntry && <h3 className="text-sm font-extrabold leading-6 text-slate-900">{String(titleEntry[1])}</h3>}
        <dl className="min-w-0 space-y-2">
          {entries.filter(([key]) => key !== titleEntry?.[0]).map(([key, item]) => (
            <div key={key} className="grid min-w-0 grid-cols-1 items-start gap-1 border-t border-slate-100 pt-2 text-sm sm:grid-cols-[minmax(5rem,auto)_minmax(0,1fr)] sm:gap-3">
              <dt className="min-w-0 text-xs font-semibold text-slate-500 sm:text-sm">{emallsLabel(key)}</dt>
              <dd className="min-w-0 break-words text-slate-800"><EmallsResultValue value={item} field={key} onChooseLink={onChooseLink} /></dd>
            </div>
          ))}
        </dl>
        {onChooseLink && (selectable || isProductResult(value)) && findProductUrl(value) && (
          <button type="button" onClick={() => onChooseLink(findProductUrl(value)!)} aria-label={`انتخاب ${titleEntry ? String(titleEntry[1]) : "این محصول"}`} className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#B90018] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#920013] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B90018]">
            <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true"><path d="M8 12h8m-3-3 3 3-3 3M5 5h14v14H5z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>
            انتخاب محصول
          </button>
        )}
      </div>
    );
  }

  return <span>{String(value)}</span>;
}

const CommodityDetails = ({ initialValues = {}, errors = {}, onFieldChange = () => {} }: { initialValues?: CommodityDetailsInitialValues; errors?: Record<string, string>; onFieldChange?: (field: string) => void }) => {
  const [commodityDescription, setCommodityDescription] = useState(initialValues.commodityDescription ?? "");
  const [productLink, setProductLink] = useState(initialValues.productLink ?? "");
  const [emallsProductLink, setEmallsProductLink] = useState(initialValues.emallsProductLink ?? "");
  const [productLinkSelectedFromEmalls, setProductLinkSelectedFromEmalls] = useState(false);
  const [productLinkCopied, setProductLinkCopied] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isSearchingImage, setIsSearchingImage] = useState(false);
  const [imageSearchTiming, setImageSearchTiming] = useState("");
  const [imageSearchError, setImageSearchError] = useState("");
  const [imageSearchResults, setImageSearchResults] = useState<unknown>(null);
  const [isImageResultsOpen, setIsImageResultsOpen] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const productLinkInputRef = useRef<HTMLInputElement>(null);
  const imagePreviewRef = useRef("");
  const [imagePreview, setImagePreview] = useState("");
  useEffect(() => () => {
    if (imagePreviewRef.current) URL.revokeObjectURL(imagePreviewRef.current);
  }, []);
  useEffect(() => {
    if (!isImageResultsOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsImageResultsOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isImageResultsOpen]);

  const replaceImage = (file: File | null) => {
    if (imagePreviewRef.current) URL.revokeObjectURL(imagePreviewRef.current);
    const previewUrl = file ? URL.createObjectURL(file) : "";
    imagePreviewRef.current = previewUrl;
    setImagePreview(previewUrl);
    setImageFile(file);
  };

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0] ?? null;
    setImageSearchError("");
    if (!file) {
      replaceImage(null);
      return;
    }
    const extension = file.name.split(".").pop()?.toLowerCase();
    const allowedTypes: Record<string, string[]> = {
      jpg: ["image/jpeg"],
      jpeg: ["image/jpeg"],
      png: ["image/png"],
      webp: ["image/webp"],
      avif: ["image/avif"],
    };
    if (!extension || !allowedTypes[extension] || !allowedTypes[extension].includes(file.type)) {
      replaceImage(null);
      setImageSearchError("فایل انتخاب‌شده مجاز نیست. فقط عکس‌های JPG، JPEG، PNG، WebP و AVIF پذیرفته می‌شوند؛ پسوند فایل باید با نوع واقعی آن هم‌خوان باشد.");
      event.currentTarget.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      replaceImage(null);
      setImageSearchError("حجم عکس باید حداکثر ۵ مگابایت باشد.");
      event.currentTarget.value = "";
      return;
    }
    replaceImage(file);
    setImageSearchError("");
    void handleImageSearch(file);
  };

  const handleImageSearch = async (fileToSearch = imageFile) => {
    if (!fileToSearch || isSearchingImage) return;
    const searchStartedAt = performance.now();
    setImageSearchError("");
    setImageSearchTiming("");
    setIsSearchingImage(true);
    setIsImageResultsOpen(false);
    try {
      const body = new FormData();
      body.append("image", fileToSearch);
      const response = await fetch("/api/emalls-image-search", { method: "POST", body });
      const result = await response.json();
      if (!response.ok || result?.ok === false) {
        throw new Error(result?.message || result?.error || "جست‌وجوی تصویری ایمالز ناموفق بود.");
      }
      const totalSeconds = (performance.now() - searchStartedAt) / 1000;
      const emallsWait = response.headers.get("Server-Timing")?.match(/emalls;dur=([\d.]+)/)?.[1];
      setImageSearchTiming(
        emallsWait
          ? `زمان دریافت از ایمالز: ${(Number(emallsWait) / 1000).toFixed(1)} ثانیه؛ کل جست‌وجو: ${totalSeconds.toFixed(1)} ثانیه`
          : `کل جست‌وجو: ${totalSeconds.toFixed(1)} ثانیه`,
      );
      setImageSearchResults(result);
      setIsImageResultsOpen(true);
    } catch (error) {
      setImageSearchError(error instanceof Error ? error.message : "جست‌وجوی تصویری ایمالز ناموفق بود.");
    } finally {
      setIsSearchingImage(false);
    }
  };

  const chooseEmallsProduct = async (url: string) => {
    setEmallsProductLink(url);
    setProductLinkSelectedFromEmalls(true);
    setProductLinkCopied(false);
    try {
      await navigator.clipboard.writeText(url);
      setProductLinkCopied(true);
    } catch {
      setProductLinkCopied(false);
    }
    setIsImageResultsOpen(false);
    window.setTimeout(() => {
      productLinkInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      productLinkInputRef.current?.focus({ preventScroll: true });
    }, 0);
  };

  return (
    <section>
      <h2 className="mb-5 text-lg font-bold text-slate-800">
        جزئیات کالا / خدمات درخواستی
      </h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {commodityColumns.map((column) => (
          <div className="flex flex-col gap-2" key={column.name}>
            <label
              htmlFor={column.name}
              className="text-sm font-semibold text-slate-700"
            >
              {column.label}
            </label>
            {column.name === "priceRange" ? (
              <div className="flex min-w-0 gap-2">
                <input
                  id={column.name}
                  type={column.type}
                  name={column.name}
                  defaultValue={initialValues.priceRange}
                  placeholder={column.label}
                  dir="ltr"
                  inputMode="numeric"
                  aria-invalid={Boolean(errors[column.name])}
                  aria-describedby={errors[column.name] ? `error-${column.name}` : undefined}
                  onInput={(event) => {
                    const target = event.target as HTMLInputElement;
                    target.value = formatPriceRange(target.value);
                    onFieldChange(column.name);
                  }}
                  className={`price-range-amount h-12 min-w-0 flex-1 rounded-xl border bg-slate-50 px-3 text-left text-sm font-medium tabular-nums outline-none transition placeholder:text-right placeholder:font-normal focus:bg-white focus:shadow-[0_0_0_4px_rgba(191,0,22,0.08)] ${errors[column.name] ? "border-rose-400 focus:border-rose-500" : "border-slate-200 focus:border-[#BF0016]"}`}
                />
                <label htmlFor="priceCurrency" className="sr-only">
                  واحد پول حدود قیمت
                </label>
                <div className="relative w-28 shrink-0">
                  <select
                    id="priceCurrency"
                    name="priceCurrency"
                    defaultValue={initialValues.priceCurrency ?? "IRT"}
                    onChange={() => onFieldChange("priceCurrency")}
                    aria-invalid={Boolean(errors.priceCurrency)}
                    aria-describedby={errors.priceCurrency ? "error-priceCurrency" : undefined}
                    className={`h-12 w-full appearance-none rounded-xl border bg-gradient-to-br from-white to-slate-50 py-2 pl-8 pr-2 text-xs font-bold text-slate-700 shadow-sm outline-none transition hover:border-slate-300 focus:border-[#BF0016] focus:shadow-[0_0_0_4px_rgba(191,0,22,0.08)] ${errors.priceCurrency ? "border-rose-400" : "border-slate-200"}`}
                  >
                    <option value="IRT">تومان · IRT</option>
                    <option value="IRR">ریال · IRR</option>
                    <option value="USD">دلار · USD</option>
                    <option value="EUR">یورو · EUR</option>
                  </select>
                  <svg
                    viewBox="0 0 20 20"
                    fill="none"
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#BF0016]"
                  >
                    <path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>
            ) : (
              <input
                id={column.name}
                type={column.type}
                name={column.name}
                defaultValue={column.name === "commodityDescription" ? undefined : initialValues[column.name as keyof CommodityDetailsInitialValues]}
                value={column.name === "commodityDescription" ? commodityDescription : undefined}
                onChange={column.name === "commodityDescription" ? (event) => setCommodityDescription(event.target.value) : undefined}
                placeholder={column.label}
                aria-invalid={Boolean(errors[column.name])}
                aria-describedby={errors[column.name] ? `error-${column.name}` : undefined}
                onInput={() => onFieldChange(column.name)}
                min={column.name === "quantity" ? 1 : undefined}
                step={column.name === "quantity" ? 1 : undefined}
                inputMode={column.name === "quantity" ? "numeric" : undefined}
                onKeyDown={column.name === "quantity" ? (event) => {
                  if (["e", "E", "+", "-", ".", ","].includes(event.key)) event.preventDefault();
                } : undefined}
                className={`h-12 w-full rounded-xl border bg-slate-50 px-4 text-sm outline-none transition focus:bg-white focus:shadow-[0_0_0_4px_rgba(191,0,22,0.08)] ${errors[column.name] ? "border-rose-400 focus:border-rose-500" : "border-slate-200 focus:border-[#BF0016]"}`}
              />
            )}
            {column.name === "priceRange" && (
              <FieldError id="error-priceCurrency" message={errors.priceCurrency} />
            )}
            <FieldError id={`error-${column.name}`} message={errors[column.name]} />
          </div>
        ))}
      </div>

      <div className="mt-5 rounded-2xl border border-slate-200 bg-gradient-to-l from-white to-rose-50/60 p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            {imagePreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imagePreview} alt="پیش‌نمایش عکس کالا" className="h-16 w-16 shrink-0 rounded-xl border border-slate-200 bg-white object-cover" />
            ) : (
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-rose-100 bg-rose-50 text-[#BF0016]">
                <svg viewBox="0 0 24 24" fill="none" className="h-7 w-7" aria-hidden="true"><path d="M4 7a2 2 0 0 1 2-2h2l1.2-1.5h5.6L16 5h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/><circle cx="12" cy="12" r="3.5" stroke="currentColor" strokeWidth="1.6"/></svg>
              </span>
            )}
            <div className="min-w-0">
            <p className="text-sm font-bold text-slate-800">جستجوی کالا با عکس در ایمالز <span className="font-normal text-slate-500">(اختیاری)</span></p>
              <p className="mt-1 text-xs leading-6 text-slate-500">
                {imageFile ? imageFile.name : "عکس کالا را انتخاب کنید تا محصول‌های مشابه را در ایمالز پیدا کنید."}
              </p>
            </div>
          </div>
          <div className="flex w-full min-w-0 flex-col gap-2 sm:w-auto sm:flex-row">
            <input ref={imageInputRef} type="file" accept=".jpg,.jpeg,.png,.webp,.avif,image/jpeg,image/png,image/webp,image/avif" onChange={handleImageChange} className="sr-only" />
            <input ref={cameraInputRef} type="file" accept=".jpg,.jpeg,.png,.webp,.avif,image/jpeg,image/png,image/webp,image/avif" capture="environment" onChange={handleImageChange} className="sr-only" />
            <button type="button" onClick={() => cameraInputRef.current?.click()} disabled={isSearchingImage} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 text-sm font-bold text-[#9f0012] transition hover:bg-rose-100 disabled:opacity-60 sm:hidden">
              <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true"><path d="M4 7a2 2 0 0 1 2-2h2l1.2-1.5h5.6L16 5h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/><circle cx="12" cy="12" r="3.5" stroke="currentColor" strokeWidth="1.7"/></svg>
              عکس گرفتن با دوربین
            </button>
            <button type="button" onClick={() => imageInputRef.current?.click()} disabled={isSearchingImage} className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 disabled:opacity-60 sm:w-auto">
              انتخاب عکس از گالری
            </button>
            {imageFile && <div className="flex w-full gap-2 sm:w-auto">
              <button type="button" onClick={() => { replaceImage(null); setImageSearchError(""); setEmallsProductLink(""); setProductLinkSelectedFromEmalls(false); setProductLinkCopied(false); setImageSearchResults(null); setIsImageResultsOpen(false); if (imageInputRef.current) imageInputRef.current.value = ""; if (cameraInputRef.current) cameraInputRef.current.value = ""; }} disabled={isSearchingImage} className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl px-3 text-sm font-semibold text-slate-500 transition hover:bg-slate-100 disabled:opacity-60 sm:flex-none">حذف</button>
              <button type="button" onClick={() => void handleImageSearch()} disabled={isSearchingImage} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#BF0016] px-5 text-sm font-bold text-white shadow-sm transition hover:bg-[#8E000F] disabled:cursor-wait disabled:opacity-70 sm:flex-none">
              {isSearchingImage ? "در حال جست‌وجو…" : "جست‌وجوی دوباره در ایمالز"}
              </button>
            </div>}
          </div>
        </div>
        {imageSearchError && <p role="alert" className="mt-3 rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-xs leading-6 text-red-700">{imageSearchError}</p>}
        <p className="mt-2 text-[11px] leading-5 text-slate-400">عکس برای جست‌وجوی تصویری به ایمالز ارسال می‌شود و نتیجه همین‌جا نمایش داده خواهد شد.</p>
        {imageSearchTiming && <p role="status" className="mt-1 text-[11px] text-slate-400">{imageSearchTiming}</p>}
        <div className="mt-4 border-t border-slate-200 pt-4">
          <label htmlFor="emallsProductLink" className="mb-2 block text-sm font-semibold text-slate-700">
            لینک محصول انتخاب‌شده <span className="font-normal text-slate-500">(اختیاری)</span>
          </label>
          <input
            ref={productLinkInputRef}
            id="emallsProductLink"
            name="emallsProductLink"
            value={emallsProductLink}
            onChange={(event) => {
              setEmallsProductLink(event.target.value);
              setProductLinkSelectedFromEmalls(false);
              setProductLinkCopied(false);
            }}
            type="url"
            inputMode="url"
            dir="ltr"
            placeholder="بعد از انتخاب محصول، لینک اینجا قرار می‌گیرد"
            className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-left text-sm outline-none transition placeholder:text-slate-400 focus:border-[#BF0016] focus:shadow-[0_0_0_4px_rgba(191,0,22,0.08)]"
          />
          <p className="mt-1.5 text-xs leading-5 text-slate-500">
            {productLinkSelectedFromEmalls
              ? productLinkCopied
                ? "لینک محصول کپی شد و در این کادر قرار گرفت؛ همراه درخواست ثبت می‌شود."
                : "لینک محصول در این کادر قرار گرفت؛ همراه درخواست ثبت می‌شود."
              : "لینک محصول دلخواهتان را اینجا وارد کنید یا از نتایج ایمالز انتخاب کنید."}
          </p>
        </div>
      </div>

      {isImageResultsOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:p-6" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsImageResultsOpen(false); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="emalls-results-title" className="flex h-full max-h-full min-w-0 w-full max-w-4xl flex-col overflow-hidden bg-[#f7f8fb] shadow-2xl sm:h-auto sm:max-h-[92vh] sm:rounded-3xl sm:border sm:border-white/60">
            <header className="flex shrink-0 items-center justify-between gap-4 bg-gradient-to-l from-[#8f0014] via-[#bd0018] to-[#e3263b] px-4 py-3.5 text-white sm:px-7 sm:py-4">
              <div>
                <p className="text-xs font-semibold text-white/75">جست‌وجوی تصویری</p>
                <h2 id="emalls-results-title" className="mt-1 text-lg font-extrabold">نتایج ایمالز</h2>
              </div>
              <button type="button" onClick={() => setIsImageResultsOpen(false)} aria-label="بستن نتایج" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-xl transition hover:bg-white/25">×</button>
            </header>
            <div className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto p-3 sm:p-6">
              {imagePreview && <div className="mb-4 flex min-w-0 items-center gap-3 rounded-2xl border border-rose-100 bg-white p-3 sm:mb-5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imagePreview} alt="عکس جست‌وجوشده" className="h-14 w-14 rounded-xl object-cover" />
                <div><p className="text-xs text-slate-500">عکس جست‌وجوشده</p><p className="mt-1 max-w-[60vw] truncate text-sm font-bold text-slate-800">{imageFile?.name}</p></div>
              </div>}
              <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 sm:p-5">
                {imageSearchResults === null || imageSearchResults === undefined
                  ? <p className="py-8 text-center text-sm text-slate-500">ایمالز پاسخی برنگرداند. دوباره جست‌وجو کنید.</p>
                  : <EmallsResultValue value={imageSearchResults} onChooseLink={chooseEmallsProduct} />}
              </div>
            </div>
            <footer className="shrink-0 border-t border-slate-200 bg-white px-3 py-3 sm:flex sm:justify-end sm:px-6">
              <button type="button" onClick={() => setIsImageResultsOpen(false)} className="min-h-11 w-full rounded-xl bg-[#B90018] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#920013] sm:w-auto">بستن نتایج</button>
            </footer>
          </section>
        </div>
      )}

      {commodityDescription.trim() && (
        <div className="mt-4 rounded-2xl border border-rose-100 bg-rose-50/70 p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <div>
              <p className="text-sm font-semibold leading-6 text-slate-800">
                بررسی «{commodityDescription.trim()}» در فروشگاه‌های ایرانی
              </p>
              <p className="mt-1 text-xs leading-6 text-slate-600">
                برای دقیق‌تر شدن درخواست، کالا را در فروشگاه‌ها بررسی کنید و لینک صفحهٔ محصول دلخواهتان را در کادر زیر قرار دهید.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const query = encodeURIComponent(commodityDescription.trim());
                window.open(`https://www.digikala.com/search/?q=${query}`, "_blank", "noopener,noreferrer");
                window.open(`https://torob.com/search/?query=${query}`, "_blank", "noopener,noreferrer");
              }}
              className="inline-flex min-h-11 w-full shrink-0 items-center justify-center rounded-xl bg-[#BF0016] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#8E000F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0016] sm:w-auto"
            >
              جست‌وجو در دیجی‌کالا
            </button>
          </div>
          <div className="mt-4">
            <label htmlFor="productLink" className="mb-2 block text-sm font-semibold text-slate-700">
              لینک محصول دیجی‌کالا <span className="font-normal text-slate-500">(اختیاری)</span>
            </label>
            <input
              id="productLink"
              name="productLink"
              value={productLink}
              onChange={(event) => setProductLink(event.target.value)}
              type="url"
              inputMode="url"
              dir="ltr"
              placeholder="https://www.digikala.com/product/..."
              className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-left text-sm outline-none transition placeholder:text-slate-400 focus:border-[#BF0016] focus:shadow-[0_0_0_4px_rgba(191,0,22,0.08)]"
            />
            <p className="mt-1.5 text-xs leading-5 text-slate-500">لینک محصول دیجی‌کالا را اینجا وارد کنید تا همراه درخواست ثبت شود.</p>
          </div>
        </div>
      )}
    </section>
  );
};

export default CommodityDetails;
