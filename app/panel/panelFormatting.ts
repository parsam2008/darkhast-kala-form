import type { PanelStatus } from "./types";

const persianNumberFormatter = new Intl.NumberFormat("fa-IR");

export const formatCount = (value: number) =>
  persianNumberFormatter.format(Number.isFinite(value) ? value : 0);

const persianDateFormatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

const persianMonthFormatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  month: "long",
  timeZone: "UTC",
});

export const formatFullDate = (value?: string | null) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : persianDateFormatter.format(date);
};

export const formatMonthLabel = (monthStart: string) => {
  const date = new Date(monthStart);
  return Number.isNaN(date.getTime())
    ? "—"
    : persianMonthFormatter.format(date);
};

export const formatRelativeDate = (value?: string | null) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  const diffMs = Date.now() - date.getTime();
  const hours = Math.floor(diffMs / (60 * 60 * 1000));
  if (hours < 1) return "چند لحظه پیش";
  if (hours < 24) return `${formatCount(hours)} ساعت پیش`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${formatCount(days)} روز پیش`;
  return formatFullDate(value);
};

export const getRequestCode = (id: string) => id.slice(-8).toUpperCase();

export const getGreeting = (date = new Date()) => {
  const hour = date.getHours();
  if (hour < 5) return "شب بخیر";
  if (hour < 12) return "صبح بخیر";
  if (hour < 17) return "وقت بخیر";
  if (hour < 20) return "عصر بخیر";
  return "شب بخیر";
};

type StatusMeta = {
  label: string;
  dot: string;
  chip: string;
  color: string;
};

export const STATUS_META: Record<PanelStatus, StatusMeta> = {
  active: {
    label: "در جریان",
    dot: "bg-amber-400",
    chip: "bg-amber-50 text-amber-800 ring-1 ring-amber-200/80",
    color: "#f59e0b",
  },
  completed: {
    label: "تکمیل‌شده",
    dot: "bg-emerald-500",
    chip: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80",
    color: "#10b981",
  },
  cancelled: {
    label: "لغوشده",
    dot: "bg-slate-400",
    chip: "bg-slate-100 text-slate-600 ring-1 ring-slate-200",
    color: "#94a3b8",
  },
};
