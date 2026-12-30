"use client";

import Image from "next/image";
import Link from "next/link";
import logo from "../public/HeaderDaricLogo.png";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuthSession } from "./auth/AuthProvider";

export default function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { user, status, error, signOut, loggingOut, logoutError } = useAuthSession();
  const authLoading = status === "checking";
  const authError = logoutError || error;
  const userInitial = user ? (Array.from(user.username)[0]?.toUpperCase() ?? "؟") : "";
  const returnTo = pathname === "/auth" ? "/" : pathname;
  const signInHref = `/auth?returnTo=${encodeURIComponent(returnTo)}`;

  const expireEditSession = () => {
    if (pathname !== "/") return;
    window.dispatchEvent(new Event("discard-request-draft"));
    const url = new URL(window.location.href);
    if (!url.searchParams.has("edit")) return;
    url.searchParams.delete("edit");
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
    window.dispatchEvent(new Event("discard-request-edit"));
  };
  const closeMenu = () => setOpen(false);
  const handleMyRequestsClick = () => {
    closeMenu();
    expireEditSession();
    window.dispatchEvent(new Event("show-requests-list"));
  };

  const lastScrollY = useRef<number | null>(null);
  const scrolledRef = useRef(scrolled);
  const ticking = useRef(false);
  useEffect(() => { scrolledRef.current = scrolled; }, [scrolled]);
  const onScroll = useCallback(() => {
    const y = window.scrollY;
    const previous = lastScrollY.current;
    lastScrollY.current = y;
    const next = previous === null || y > previous ? y > 40 : y >= 10;
    if (next !== scrolledRef.current) setScrolled(next);
  }, []);
  useEffect(() => {
    const onScrollThrottled = () => {
      if (ticking.current) return;
      ticking.current = true;
      window.requestAnimationFrame(() => { onScroll(); ticking.current = false; });
    };
    onScrollThrottled();
    window.addEventListener("scroll", onScrollThrottled, { passive: true });
    return () => window.removeEventListener("scroll", onScrollThrottled);
  }, [onScroll]);

  const handleLogout = () => {
    closeMenu();
    void signOut();
  };

  const requestsActive = pathname === "/Show-Requests";
  const panelActive = pathname === "/panel";

  return (
    <header className="sticky top-0 z-50">
      <div className={`relative flex items-center justify-between gap-3 bg-[linear-gradient(110deg,#c40020_0%,#a90018_48%,#8d0018_100%)] px-4 text-white shadow-[0_8px_24px_-14px_rgba(87,0,15,.8)] transition-all duration-300 sm:px-7 lg:px-10 ${scrolled ? "min-h-[76px]" : "min-h-[92px]"}`}>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-20 -top-32 h-64 w-64 rounded-full bg-rose-300/15 blur-3xl" />
          <div className="absolute inset-y-0 right-0 w-1/3 bg-gradient-to-l from-white/[0.06] to-transparent" />
        </div>

        <Link href="/" onClick={expireEditSession} aria-label="صفحه اصلی" className="relative z-10 shrink-0 rounded-[18px] bg-white p-1.5 shadow-md shadow-black/10">
          <Image src={logo} alt="شرکت سیستم‌های نوین داده‌پردازی دریک" loading="eager" unoptimized width={452} height={110} className={`block w-auto rounded-[13px] transition-[height] duration-300 ${scrolled ? "h-10" : "h-12"}`} />
        </Link>

        <div className="relative z-10 hidden items-center gap-2 lg:flex">
          <nav aria-label="منوی اصلی" className="flex items-center gap-2">
            <Link href="/" onClick={expireEditSession} aria-current={pathname === "/" ? "page" : undefined} className={`inline-flex h-12 items-center justify-center rounded-full border px-5 text-sm font-bold transition ${pathname === "/" ? "border-white/30 bg-white text-[#a90018] shadow-sm" : "border-white/35 bg-white/10 text-white hover:bg-white/20"}`}>
              ثبت درخواست
            </Link>
            <Link href="/Show-Requests" onClick={handleMyRequestsClick} aria-current={requestsActive ? "page" : undefined} className={`inline-flex h-12 items-center justify-center gap-2 rounded-full border px-5 text-sm font-bold transition ${requestsActive ? "border-white/30 bg-white text-[#a90018] shadow-sm" : "border-white/35 bg-white/10 text-white hover:bg-white/20"}`}>
              درخواست‌های من
            </Link>
          </nav>
          {authLoading ? <span role="status" className="h-10 w-28 animate-pulse rounded-full bg-white/10" /> : user ? (
            <>
              {user.isAdmin && <Link href="/admin" onClick={closeMenu} aria-current={pathname === "/admin" ? "page" : undefined} className="rounded-full border border-white/35 px-4 py-3 text-sm font-bold hover:bg-white/20 aria-[current=page]:bg-white aria-[current=page]:text-[#a90018]">مدیریت</Link>}
              <Link href="/panel" onClick={() => { closeMenu(); expireEditSession(); }} aria-current={panelActive ? "page" : undefined} className={`flex h-12 items-center gap-2 rounded-full border px-3 text-sm font-bold transition ${panelActive ? "border-white bg-white text-[#971126]" : "border-white/30 bg-white/10 text-white hover:bg-white/20"}`}>
                <span className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-black ${panelActive ? "bg-[#971126] text-white" : "bg-white text-[#971126]"}`}>{userInitial}</span>
                <span className="max-w-28 truncate">{user.username}</span>
              </Link>
              <button type="button" onClick={handleLogout} disabled={loggingOut} className="inline-flex h-12 min-w-20 items-center justify-center rounded-full border border-white/35 bg-white/10 px-4 text-sm font-bold transition hover:bg-white/20 disabled:opacity-50">
                {loggingOut ? "در حال خروج…" : "خروج"}
              </button>
            </>
          ) : (
            <Link href={signInHref} onClick={expireEditSession} className="group flex h-12 items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 text-sm font-bold text-white transition hover:bg-white/20">
              <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm7 9a7 7 0 0 0-14 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
              ورود سازمانی
            </Link>
          )}
        </div>

        <button type="button" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "بستن منو" : "باز کردن منو"} onClick={() => setOpen(value => !value)} className="relative z-10 ms-auto flex h-11 w-11 shrink-0 flex-col items-center justify-center gap-[5px] rounded-xl border border-white/30 bg-white/10 transition hover:bg-white/20 lg:hidden">
          <i className={`h-0.5 w-5 rounded bg-white transition ${open ? "translate-y-[7px] rotate-45" : ""}`} />
          <i className={`h-0.5 w-5 rounded bg-white transition ${open ? "opacity-0" : ""}`} />
          <i className={`h-0.5 w-5 rounded bg-white transition ${open ? "-translate-y-[7px] -rotate-45" : ""}`} />
        </button>

        {open && <div id="mobile-menu" className="absolute inset-x-3 top-[calc(100%+8px)] z-20 rounded-[22px] border border-white/15 bg-[#970019] p-3 text-white shadow-2xl shadow-black/25 lg:hidden">
          <nav aria-label="منوی اصلی موبایل" className="grid gap-1">
            <Link href="/" onClick={() => { closeMenu(); expireEditSession(); }} aria-current={pathname === "/" ? "page" : undefined} className={`rounded-xl px-4 py-3 text-sm font-bold ${pathname === "/" ? "bg-white text-[#971126]" : "text-white/80 hover:bg-white/[0.07]"}`}>ثبت درخواست</Link>
            <Link href="/Show-Requests" onClick={handleMyRequestsClick} aria-current={requestsActive ? "page" : undefined} className={`rounded-xl px-4 py-3 text-sm font-bold ${requestsActive ? "bg-white text-[#971126]" : "text-white/80 hover:bg-white/[0.07]"}`}>درخواست‌های من</Link>
          </nav>
          <div className="mt-2 border-t border-white/10 pt-2">
            {authLoading ? <p role="status" className="px-4 py-3 text-sm text-white/60">در حال بررسی حساب…</p> : user ? <div className="grid gap-1">
              {user.isAdmin && <Link href="/admin" onClick={closeMenu} aria-current={pathname === "/admin" ? "page" : undefined} className="rounded-full border border-white/35 px-4 py-3 text-sm font-bold hover:bg-white/20 aria-[current=page]:bg-white aria-[current=page]:text-[#a90018]">مدیریت</Link>}
              <Link href="/panel" onClick={() => { closeMenu(); expireEditSession(); }} className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold hover:bg-white/[0.07]"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-100 text-xs font-black text-[#971126]">{userInitial}</span><span className="truncate">پنل کاربری · {user.username}</span></Link>
              <button type="button" onClick={handleLogout} disabled={loggingOut} className="rounded-xl px-4 py-3 text-start text-sm font-semibold text-rose-200 hover:bg-white/[0.07] disabled:opacity-50">{loggingOut ? "در حال خروج…" : "خروج از حساب"}</button>
            </div> : <Link href={signInHref} onClick={() => { closeMenu(); expireEditSession(); }} className="flex items-center justify-center rounded-xl bg-gradient-to-l from-[#d81732] to-[#a70b22] px-4 py-3 text-sm font-bold">ورود سازمانی</Link>}
          </div>
        </div>}

        {authError && <span role="alert" className="absolute right-4 top-[calc(100%+10px)] z-30 max-w-[calc(100vw-2rem)] rounded-xl border border-red-200/20 bg-[#8e000f] px-4 py-2.5 text-xs text-white shadow-xl">{authError}</span>}
      </div>
    </header>
  );
}
