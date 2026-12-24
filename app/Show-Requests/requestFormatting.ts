import type { RequestFields, RequestView } from "./types";

const persianDateFormatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: "UTC",
});

export const persianNumberFormatter = new Intl.NumberFormat("fa-IR");

export const formatCount = (value: number) => persianNumberFormatter.format(value);

export const formatRequestDate = (value?: string | null) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : persianDateFormatter.format(date);
};

export const getRequestCode = (id: string) => id.slice(-8).toUpperCase();

export const getDetailsPreview = (value: string) => {
  const characters = Array.from(value.trim());
  return `${characters.slice(0, 48).join("")}${characters.length > 48 ? "…" : ""}`;
};

export type HeroStat = {
  label: string;
  value: string;
  hint?: string;
};

const totalQuantity = (requests: RequestFields[]) =>
  requests.reduce((sum, request) => sum + (Number(request.quantity) || 0), 0);

/**
 * Stats displayed in the header row. For the history view the numbers describe
 * the archived requests (completed vs cancelled); for the active view they
 * describe what is still on the user's desk.
 */
export const getViewStats = (requests: RequestFields[], view: RequestView): HeroStat[] => {
  if (view === "history") {
    const completed = requests.filter((request) => request.status === "completed").length;
    const cancelled = requests.length - completed;
    return [
      { label: "کل سوابق", value: formatCount(requests.length), hint: "درخواست بایگانی‌شده" },
      { label: "تکمیل‌شده", value: formatCount(completed), hint: "تحویل‌شده به درخواست‌کننده" },
      { label: "لغوشده", value: formatCount(cancelled), hint: "به‌دست خود شما لغو شده" },
    ];
  }

  const latestCreatedAt = requests
    .map((request) => request.createdAt)
    .filter((value): value is string => Boolean(value))
    .sort()
    .at(-1);

  return [
    { label: "درخواست‌های جاری", value: formatCount(requests.length), hint: "در حال پیگیری" },
    { label: "مجموع تعداد", value: formatCount(totalQuantity(requests)), hint: "کالا / خدمات درخواستی" },
    {
      label: "آخرین ثبت",
      value: formatRequestDate(latestCreatedAt),
      hint: "تاریخ جدیدترین درخواست",
    },
  ];
};
