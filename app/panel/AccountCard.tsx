"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuthSession } from "../auth/AuthProvider";
import type { PanelUser } from "./types";
import { formatFullDate } from "./panelFormatting";
import PanelIcon from "./PanelIcon";

type AccountCardProps = {
  user: PanelUser;
};

const QUICK_LINKS = [
  { href: "/", label: "ثبت درخواست جدید", icon: "plus" as const },
  {
    href: "/Show-Requests",
    label: "مدیریت درخواست‌ها",
    icon: "list" as const,
  },
];

const AccountCard = ({ user }: AccountCardProps) => {
  const router = useRouter();
  const { setSignedOut } = useAuthSession();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const initial = Array.from(user.username)[0]?.toUpperCase() ?? "؟";

  const handleLogout = async () => {
    setIsLoggingOut(true);
    setLogoutError("");
    try {
      const response = await fetch("/api/auth", { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "خروج از حساب ناموفق بود.");
      }
      setSignedOut();
      router.push("/");
      router.refresh();
    } catch (error) {
      setLogoutError(
        error instanceof Error ? error.message : "خروج از حساب ناموفق بود.",
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <aside className="flex h-full flex-col overflow-hidden rounded-[26px] border border-slate-200 bg-white shadow-[0_16px_40px_-32px_rgba(15,23,42,0.7)]">
      <div className="h-1.5 bg-gradient-to-l from-[#300812] via-[#8E000F] to-[#BF0016]" />
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="text-[11px] font-bold text-[#BF0016]">حساب کاربری</p>
        <h2 className="mt-1 text-lg font-bold text-slate-900">
          اطلاعات حساب
        </h2>

        <div className="mt-5 flex items-center gap-3.5 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#8E000F] to-[#BF0016] text-lg font-black text-white shadow-[0_10px_20px_-12px_rgba(142,0,15,0.9)]">
            {initial}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-900">
              {user.username}
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-500">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              حساب فعال
            </p>
          </div>
        </div>

        <dl className="mt-4 space-y-2.5 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-xs text-slate-500">نام کاربری</dt>
            <dd className="min-w-0 truncate font-semibold text-slate-800">
              {user.username}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-xs text-slate-500">تاریخ عضویت</dt>
            <dd className="font-semibold text-slate-800">
              {formatFullDate(user.joinedAt)}
            </dd>
          </div>
        </dl>

        <nav aria-label="دسترسی سریع" className="mt-5 space-y-1.5">
          {QUICK_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0016]"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                <PanelIcon name={link.icon} className="h-4 w-4" />
              </span>
              <span className="flex-1">{link.label}</span>
              <PanelIcon name="arrowLeft" className="h-3.5 w-3.5 text-slate-300" />
            </Link>
          ))}
        </nav>

        {logoutError && (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-red-100 bg-red-50 px-3.5 py-2.5 text-xs leading-6 text-red-700"
          >
            {logoutError}
          </p>
        )}

        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="mt-auto flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-bold text-red-700 transition-colors hover:bg-red-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:cursor-wait disabled:opacity-60"
        >
          <PanelIcon name="exit" className="h-4 w-4" />
          {isLoggingOut ? "در حال خروج..." : "خروج از حساب"}
        </button>
      </div>
    </aside>
  );
};

export default AccountCard;
