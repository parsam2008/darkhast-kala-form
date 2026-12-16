"use client";

import Image from "next/image";
import Link from "next/link";
import logo from "../public/HeaderDaricLogo.png";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuthSession } from "./auth/AuthProvider";
const links = [
  { label: "خانه", href: "/" },
  { label: "خدمات", href: "/FormServices" },
  { label: "محصولات", href: "/Products" },
  { label: "درباره ما", href: "/About" },
  { label: "تماس با ما", href: "/Contact" },
];

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [actionError, setActionError] = useState("");
  const {
    user,
    status: authStatus,
    error: sessionError,
    setSignedOut,
  } = useAuthSession();
  const authLoading = authStatus === "checking";
  const authError = actionError || sessionError;
  const returnTo = pathname === "/auth" ? "/" : pathname;
  const signInHref = `/auth?returnTo=${encodeURIComponent(returnTo)}`;

  // Hysteresis + direction tracking keeps the header from flip-flopping into a
  // grow/shrink loop when scrollY hovers near the threshold. The sticky header
  // changes size in document flow (padding + logo height), so a single threshold
  // makes it toggle every frame near the boundary.
  const SCROLL_DOWN_THRESHOLD = 40;
  const SCROLL_UP_THRESHOLD = 10;
  const lastScrollY = useRef<number | null>(null);
  const scrolledRef = useRef(scrolled);
  const ticking = useRef(false);

  useEffect(() => {
    scrolledRef.current = scrolled;
  }, [scrolled]);

  const onScroll = useCallback(() => {
    const y = window.scrollY;
    const prev = lastScrollY.current;
    lastScrollY.current = y;

    let next: boolean;
    if (prev === null) {
      next = y > SCROLL_DOWN_THRESHOLD;
    } else if (y > prev) {
      // Scrolling down: shrink only once past the lower threshold.
      next = y > SCROLL_DOWN_THRESHOLD;
    } else if (y < prev) {
      // Scrolling up: restore (large header) once back near the top.
      // Keep small while still in the hysteresis zone (>= 10px).
      next = y >= SCROLL_UP_THRESHOLD;
    } else {
      next = scrolledRef.current;
    }

    if (next !== scrolledRef.current) {
      setScrolled(next);
    }
  }, []);

  useEffect(() => {
    const onScrollThrottled = () => {
      if (ticking.current) return;
      ticking.current = true;
      window.requestAnimationFrame(() => {
        onScroll();
        ticking.current = false;
      });
    };
    onScrollThrottled();
    window.addEventListener("scroll", onScrollThrottled, { passive: true });
    return () => window.removeEventListener("scroll", onScrollThrottled);
  }, [onScroll]);

  const handleLogout = async () => {
    setLoggingOut(true);
    setActionError("");
    try {
      const response = await fetch("/api/auth", { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "خروج از حساب ناموفق بود.");
      }
      setSignedOut();
      setOpen(false);
      router.push("/");
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "خروج از حساب ناموفق بود.",
      );
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header
      className="sticky top-0 z-50 text-white shadow-[0_10px_30px_-12px_rgba(92,0,10,.55)]
        bg-[radial-gradient(600px_220px_at_85%_-40%,rgba(255,255,255,.28),transparent_70%),radial-gradient(500px_200px_at_10%_140%,rgba(255,90,90,.45),transparent_70%),linear-gradient(120deg,#BF0016,#8E000F)]"
    >
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" />

      <div
        className={`mx-auto flex max-w-7xl items-center gap-3 px-4 transition-[padding] duration-300 ease-in-out motion-reduce:transition-none sm:gap-4 sm:px-6 ${
          scrolled ? "py-2" : "py-[18px]"
        }`}
      >
        <Link
          href="/"
          aria-label="صفحه اصلی"
          className="flex rounded-2xl bg-white p-1 shadow-[0_6px_18px_-6px_rgba(0,0,0,.45)]"
        >
          <Image
            src={logo}
            alt="شرکت سیستم‌های نوین داده‌پردازی دریک"
            loading="eager"
            unoptimized
            width={452}
            height={110}
            className={`block w-auto rounded-[10px] transition-[height] duration-300 ease-in-out motion-reduce:transition-none ${
              scrolled ? "h-10" : "h-14"
            }`}
          />
        </Link>

        <nav
          aria-label="منوی اصلی"
          className={`${open ? "flex" : "hidden"} absolute inset-x-3 top-full mt-2 flex-col rounded-3xl
            bg-gradient-to-br from-[#8E000F] to-[#5C000A] p-2.5
            xl:static xl:mt-0 xl:flex xl:flex-row xl:gap-1 xl:rounded-full xl:border xl:border-white/20
            xl:bg-white/10 xl:bg-none xl:p-[5px] xl:backdrop-blur-md ms-auto`}
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              aria-current={pathname === link.href ? "page" : undefined}
              className={`rounded-2xl px-4 py-3.5 text-sm font-medium transition-colors xl:rounded-full xl:py-2 ${
                pathname === link.href
                  ? "bg-white text-[#BF0016]"
                  : "hover:bg-white/20"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/Show-Requests"
            onClick={() => setOpen(false)}
            aria-current={pathname === "/Show-Requests" ? "page" : undefined}
            className="rounded-2xl px-4 py-3.5 text-sm font-bold text-white transition-colors hover:bg-white/20 xl:hidden"
          >
            درخواست‌های من
          </Link>
          {authLoading ? (
            <span role="status" className="px-4 py-3 text-sm text-rose-100">
              در حال بررسی حساب...
            </span>
          ) : user ? (
            <div className="flex items-center justify-between gap-3 px-4 py-3 xl:hidden">
              <span className="max-w-40 truncate text-sm font-medium">
                {user.username}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm font-bold text-white transition hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-wait disabled:opacity-60"
              >
                {loggingOut ? "در حال خروج..." : "خروج"}
              </button>
            </div>
          ) : (
            <Link
              href={signInHref}
              onClick={() => setOpen(false)}
              className="rounded-2xl bg-white px-4 py-3.5 text-sm font-bold text-[#BF0016] xl:hidden"
            >
              ورود یا ثبت‌نام
            </Link>
          )}
        </nav>

        <Link
          href="/Show-Requests"
          aria-current={pathname === "/Show-Requests" ? "page" : undefined}
          className="hidden items-center gap-2 rounded-full bg-white px-6 py-3 text-[15px] font-bold text-[#BF0016]
            shadow-[0_8px_20px_-8px_rgba(0,0,0,.5)] xl:flex
            focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          درخواست‌های من
        </Link>

        {authLoading ? (
          <span
            aria-label="در حال بررسی حساب"
            className="ms-auto hidden h-10 w-24 animate-pulse rounded-full bg-white/15 xl:block xl:ms-0"
          />
        ) : user ? (
          <div className="ms-auto hidden items-center gap-2 xl:flex xl:ms-0">
            <span className="hidden max-w-32 truncate text-sm font-medium text-white sm:block">
              {user.username}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="rounded-full border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-wait disabled:opacity-60"
            >
              {loggingOut ? "در حال خروج..." : "خروج"}
            </button>
          </div>
        ) : (
          <Link
            href={signInHref}
            aria-label="ورود یا ثبت‌نام"
            title="ورود یا ثبت‌نام"
            className="hidden items-center gap-2 rounded-full bg-white px-6 py-3 text-[15px] font-bold text-[#BF0016]
            shadow-[0_8px_20px_-8px_rgba(0,0,0,.5)] xl:flex
            focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-[18px] w-[18px]"
              aria-hidden="true"
            >
              <path
                d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm7 9a7 7 0 0 0-14 0"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
            <span className="hidden sm:inline">ورود / ثبت‌نام</span>
          </Link>
        )}

        {authError && (
          <span
            role="alert"
            className="absolute right-4 top-full mt-2 max-w-[calc(100vw-2rem)] rounded-lg bg-red-700 px-3 py-2 text-xs text-white shadow-lg"
          >
            {authError}
          </span>
        )}

        <button
          type="button"
          aria-expanded={open}
          aria-label={open ? "بستن منو" : "باز کردن منو"}
          onClick={() => setOpen((isOpen) => !isOpen)}
          className="flex h-11 w-11 flex-col items-center justify-center gap-[5px] rounded-xl
            border border-white/20 bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white xl:hidden"
        >
          <i
            className={`h-0.5 w-5 rounded bg-white ${
              open ? "translate-y-[7px] rotate-45" : ""
            } transition-transform duration-300 ease-in-out motion-reduce:transition-none`}
          />
          <i
            className={`h-0.5 w-5 rounded bg-white ${
              open ? "opacity-0" : ""
            } transition-opacity duration-200 ease-in-out motion-reduce:transition-none`}
          />
          <i
            className={`h-0.5 w-5 rounded bg-white ${
              open ? "-translate-y-[7px] -rotate-45" : ""
            } transition-transform duration-300 ease-in-out motion-reduce:transition-none`}
          />
        </button>
      </div>
    </header>
  );
}
